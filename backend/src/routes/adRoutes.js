const express = require('express');
const { randomUUID } = require('crypto');
const db = require('../config/db');

const router = express.Router();

function developerShare() {
  return Math.max(0, Number(process.env.DEVELOPER_SHARE || 0.7));
}

function impressionFee() {
  return Math.max(0, Number(process.env.IMPRESSION_FEE || 0.002));
}

function normalizeCountry(country) {
  return (country || 'GLOBAL').toString().trim().toUpperCase();
}

function isValidCountry(country) {
  return /^[A-Z]{2,10}$/.test(country);
}

async function pauseExhaustedCampaigns(client = db) {
  await client.query(
    `UPDATE campaigns
     SET status = 'paused'
     WHERE status = 'active' AND spent >= budget`
  );
}

async function findEligibleCampaign(client, country) {
  const { rows } = await client.query(
    `WITH eligible AS (
       SELECT c.id, c.advertiser_id, c.name, c.cpc_bid, c.target_country, c.banner_image_url, c.click_url, c.status, c.spent, c.budget,
              a.headline, a.description
       FROM campaigns c
       LEFT JOIN ads a ON a.campaign_id = c.id
       WHERE c.status = 'active'
         AND c.spent < c.budget
         AND (c.target_country = $1 OR c.target_country = 'GLOBAL')
     ), top_bid AS (
       SELECT MAX(cpc_bid) AS max_cpc_bid FROM eligible
     )
     SELECT *
     FROM eligible
     WHERE cpc_bid = (SELECT max_cpc_bid FROM top_bid)
     ORDER BY RANDOM()
     LIMIT 1`,
    [country]
  );

  return rows[0] || null;
}

async function validateTrackingContext(client, { campaignId, appId, adUnitId, country }) {
  const appResult = await client.query(
    `SELECT a.id, a.status, a.developer_id, au.id AS ad_unit_id
     FROM apps a
     INNER JOIN ad_units au ON au.app_id = a.id
     WHERE a.id = $1 AND au.id = $2`,
    [appId, adUnitId]
  );

  if (!appResult.rows.length) {
    return { status: 404, message: 'App or ad unit not found.' };
  }

  if (appResult.rows[0].status !== 'approved') {
    return { status: 403, message: 'This app is not approved for serving ads yet.' };
  }

  const campaignResult = await client.query(
    `SELECT id, cpc_bid, status, spent, budget, target_country
     FROM campaigns
     WHERE id = $1`,
    [campaignId]
  );

  if (!campaignResult.rows.length) {
    return { status: 404, message: 'Campaign not found.' };
  }

  const campaign = campaignResult.rows[0];
  if (campaign.status !== 'active') {
    return { status: 409, message: 'Campaign is not active.' };
  }

  if (Number(campaign.spent) >= Number(campaign.budget)) {
    await pauseExhaustedCampaigns(client);
    return { status: 409, message: 'Campaign budget has been exhausted.' };
  }

  if (!(campaign.target_country === country || campaign.target_country === 'GLOBAL')) {
    return { status: 409, message: 'Campaign country does not match this request.' };
  }

  return {
    app: appResult.rows[0],
    campaign,
  };
}

async function chargeCampaignBudget(client, campaignId, amount) {
  const { rows } = await client.query(
    `UPDATE campaigns
     SET spent = spent + $1,
         status = CASE WHEN spent + $1 >= budget THEN 'paused' ELSE status END
     WHERE id = $2
       AND status = 'active'
       AND spent + $1 <= budget
     RETURNING id, spent, budget, status`,
    [amount, campaignId]
  );

  if (!rows.length) {
    await pauseExhaustedCampaigns(client);
    return null;
  }

  return rows[0];
}

router.get('/serve-ad', async (req, res) => {
  const { adUnitId } = req.query;
  const country = normalizeCountry(req.query.country);

  if (!adUnitId) {
    return res.status(400).json({ message: 'adUnitId is required.' });
  }

  if (!isValidCountry(country)) {
    return res.status(400).json({ message: 'country must be a valid ISO code or GLOBAL.' });
  }

  try {
    await pauseExhaustedCampaigns();

    const adUnitResult = await db.query(
      `SELECT au.id, au.ad_unit_key, au.name, a.id AS app_id, a.status AS app_status
       FROM ad_units au
       INNER JOIN apps a ON a.id = au.app_id
       WHERE au.ad_unit_key = $1`,
      [adUnitId]
    );

    if (!adUnitResult.rows.length) {
      return res.status(404).json({ message: 'Ad unit not found.' });
    }

    const adUnit = adUnitResult.rows[0];
    if (adUnit.app_status !== 'approved') {
      return res.status(403).json({ message: 'This app is not approved for serving ads yet.' });
    }

    const campaign = await findEligibleCampaign(db, country);

    if (!campaign) {
      return res.status(404).json({ message: 'No matching campaign is available right now.' });
    }

    return res.json({
      ad: {
        campaignId: campaign.id,
        advertiserId: campaign.advertiser_id,
        adUnitId: adUnit.id,
        adUnitKey: adUnit.ad_unit_key,
        appId: adUnit.app_id,
        imageUrl: campaign.banner_image_url,
        clickUrl: campaign.click_url,
        headline: campaign.headline,
        description: campaign.description,
        cpcBid: Number(campaign.cpc_bid),
        country,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to serve ad right now.' });
  }
});

router.post('/tracking/impression', async (req, res) => {
  const { campaignId, appId, adUnitId } = req.body;
  const country = normalizeCountry(req.body.country);

  if (!campaignId || !appId || !adUnitId) {
    return res.status(400).json({ message: 'campaignId, appId, and adUnitId are required.' });
  }

  if (!isValidCountry(country)) {
    return res.status(400).json({ message: 'country must be a valid ISO code or GLOBAL.' });
  }

  const campaignCharge = impressionFee();
  const developerAmount = Number((campaignCharge * developerShare()).toFixed(4));

  if (!Number.isFinite(campaignCharge) || campaignCharge < 0 || !Number.isFinite(developerAmount) || developerAmount < 0) {
    return res.status(400).json({ message: 'Invalid impression metric configuration.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const context = await validateTrackingContext(client, { campaignId, appId, adUnitId, country });
    if (context.status) {
      await client.query('ROLLBACK');
      return res.status(context.status).json({ message: context.message });
    }

    const chargedCampaign = await chargeCampaignBudget(client, campaignId, campaignCharge);
    if (!chargedCampaign) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Campaign budget has been exhausted.' });
    }

    const impressionId = randomUUID();
    await client.query(
      `INSERT INTO impressions (id, campaign_id, app_id, ad_unit_id, country, revenue_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [impressionId, campaignId, appId, adUnitId, country, developerAmount]
    );

    await client.query(
      `INSERT INTO revenues (id, developer_id, app_id, campaign_id, source, amount)
       VALUES ($1, $2, $3, $4, 'impression', $5)`,
      [impressionId, context.app.developer_id, appId, campaignId, developerAmount]
    );

    await client.query('COMMIT');
    return res.status(201).json({
      message: chargedCampaign.status === 'paused' ? 'Impression tracked. Campaign budget is now exhausted and has been paused.' : 'Impression tracked.',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Unable to track impression.' });
  } finally {
    client.release();
  }
});

router.post('/tracking/click', async (req, res) => {
  const { campaignId, appId, adUnitId } = req.body;
  const country = normalizeCountry(req.body.country);

  if (!campaignId || !appId || !adUnitId) {
    return res.status(400).json({ message: 'campaignId, appId, and adUnitId are required.' });
  }

  if (!isValidCountry(country)) {
    return res.status(400).json({ message: 'country must be a valid ISO code or GLOBAL.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const context = await validateTrackingContext(client, { campaignId, appId, adUnitId, country });
    if (context.status) {
      await client.query('ROLLBACK');
      return res.status(context.status).json({ message: context.message });
    }

    const cpcBid = Number(context.campaign.cpc_bid);
    const developerAmount = Number((cpcBid * developerShare()).toFixed(4));

    if (!Number.isFinite(cpcBid) || cpcBid < 0 || !Number.isFinite(developerAmount) || developerAmount < 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Invalid click metric configuration.' });
    }

    const chargedCampaign = await chargeCampaignBudget(client, campaignId, cpcBid);
    if (!chargedCampaign) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Campaign budget has been exhausted.' });
    }

    const clickId = randomUUID();
    await client.query(
      `INSERT INTO clicks (id, campaign_id, app_id, ad_unit_id, country, revenue_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [clickId, campaignId, appId, adUnitId, country, developerAmount]
    );

    await client.query(
      `INSERT INTO revenues (id, developer_id, app_id, campaign_id, source, amount)
       VALUES ($1, $2, $3, $4, 'click', $5)`,
      [clickId, context.app.developer_id, appId, campaignId, developerAmount]
    );

    await client.query('COMMIT');
    return res.status(201).json({
      message: chargedCampaign.status === 'paused' ? 'Click tracked. Campaign budget is now exhausted and has been paused.' : 'Click tracked.',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Unable to track click.' });
  } finally {
    client.release();
  }
});

module.exports = router;

