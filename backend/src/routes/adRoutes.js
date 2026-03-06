const express = require('express');
const { randomUUID } = require('crypto');
const db = require('../config/db');

const router = express.Router();

function developerShare() {
  return Number(process.env.DEVELOPER_SHARE || 0.7);
}

function impressionFee() {
  return Number(process.env.IMPRESSION_FEE || 0.002);
}

router.get('/serve-ad', async (req, res) => {
  const { adUnitId, country = 'GLOBAL' } = req.query;

  if (!adUnitId) {
    return res.status(400).json({ message: 'adUnitId is required.' });
  }

  try {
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

    const campaignResult = await db.query(
      `SELECT c.id, c.advertiser_id, c.name, c.cpc_bid, c.target_country, c.banner_image_url, c.click_url, c.status, c.spent, c.budget,
              a.headline, a.description
       FROM campaigns c
       LEFT JOIN ads a ON a.campaign_id = c.id
       WHERE c.status = 'active'
         AND c.spent < c.budget
         AND (c.target_country = $1 OR c.target_country = 'GLOBAL')
       ORDER BY c.cpc_bid DESC, c.created_at DESC
       LIMIT 1`,
      [country.toUpperCase()]
    );

    if (!campaignResult.rows.length) {
      return res.status(404).json({ message: 'No matching campaign is available right now.' });
    }

    const campaign = campaignResult.rows[0];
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
        country: country.toUpperCase(),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to serve ad right now.' });
  }
});

router.post('/tracking/impression', async (req, res) => {
  const { campaignId, appId, adUnitId, country = 'GLOBAL' } = req.body;
  if (!campaignId || !appId || !adUnitId) {
    return res.status(400).json({ message: 'campaignId, appId, and adUnitId are required.' });
  }

  try {
    const developerResult = await db.query('SELECT developer_id FROM apps WHERE id = $1', [appId]);
    if (!developerResult.rows.length) {
      return res.status(404).json({ message: 'App not found.' });
    }

    const amount = Number((impressionFee() * developerShare()).toFixed(4));
    const impressionId = randomUUID();

    await db.query(
      `INSERT INTO impressions (id, campaign_id, app_id, ad_unit_id, country, revenue_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [impressionId, campaignId, appId, adUnitId, country.toUpperCase(), amount]
    );

    await db.query(
      `INSERT INTO revenues (id, developer_id, app_id, campaign_id, source, amount)
       VALUES ($1, $2, $3, $4, 'impression', $5)`,
      [impressionId, developerResult.rows[0].developer_id, appId, campaignId, amount]
    );

    await db.query(
      `UPDATE campaigns
       SET spent = spent + $1
       WHERE id = $2`,
      [impressionFee(), campaignId]
    );

    return res.status(201).json({ message: 'Impression tracked.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to track impression.' });
  }
});

router.post('/tracking/click', async (req, res) => {
  const { campaignId, appId, adUnitId, country = 'GLOBAL' } = req.body;
  if (!campaignId || !appId || !adUnitId) {
    return res.status(400).json({ message: 'campaignId, appId, and adUnitId are required.' });
  }

  try {
    const campaignResult = await db.query('SELECT id, cpc_bid FROM campaigns WHERE id = $1', [campaignId]);
    const developerResult = await db.query('SELECT developer_id FROM apps WHERE id = $1', [appId]);

    if (!campaignResult.rows.length || !developerResult.rows.length) {
      return res.status(404).json({ message: 'Campaign or app not found.' });
    }

    const clickId = randomUUID();
    const cpcBid = Number(campaignResult.rows[0].cpc_bid);
    const developerAmount = Number((cpcBid * developerShare()).toFixed(4));

    await db.query(
      `INSERT INTO clicks (id, campaign_id, app_id, ad_unit_id, country, revenue_amount)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [clickId, campaignId, appId, adUnitId, country.toUpperCase(), developerAmount]
    );

    await db.query(
      `INSERT INTO revenues (id, developer_id, app_id, campaign_id, source, amount)
       VALUES ($1, $2, $3, $4, 'click', $5)`,
      [clickId, developerResult.rows[0].developer_id, appId, campaignId, developerAmount]
    );

    await db.query(
      `UPDATE campaigns
       SET spent = spent + $1
       WHERE id = $2`,
      [cpcBid, campaignId]
    );

    return res.status(201).json({ message: 'Click tracked.' });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to track click.' });
  }
});

module.exports = router;

