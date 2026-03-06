const express = require('express');
const multer = require('multer');
const path = require('path');
const { randomUUID } = require('crypto');
const db = require('../config/db');
const { getPublicApiUrl } = require('../utils/publicUrl');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });

router.get('/overview', async (req, res) => {
  try {
    const advertiserId = req.user.id;
    const summaryQuery = `
      SELECT
        COUNT(*)::int AS total_campaigns,
        COALESCE(ROUND(SUM(spent)::numeric, 2), 0) AS spend,
        COALESCE(ROUND(AVG(cpc_bid)::numeric, 2), 0) AS avg_cpc
      FROM campaigns
      WHERE advertiser_id = $1
    `;

    const performanceQuery = `
      SELECT
        c.name,
        c.status,
        c.target_country,
        ROUND(c.spent::numeric, 2) AS spent,
        ROUND(c.budget::numeric, 2) AS budget,
        ROUND(c.cpc_bid::numeric, 2) AS cpc_bid,
        COALESCE(i.impressions, 0) AS impressions,
        COALESCE(cl.clicks, 0) AS clicks
      FROM campaigns c
      LEFT JOIN (
        SELECT campaign_id, COUNT(*)::int AS impressions
        FROM impressions
        GROUP BY campaign_id
      ) i ON i.campaign_id = c.id
      LEFT JOIN (
        SELECT campaign_id, COUNT(*)::int AS clicks
        FROM clicks
        GROUP BY campaign_id
      ) cl ON cl.campaign_id = c.id
      WHERE c.advertiser_id = $1
      ORDER BY c.created_at DESC
    `;

    const trendQuery = `
      SELECT TO_CHAR(created_at::date, 'Mon DD') AS label, COUNT(*)::int AS campaigns
      FROM campaigns
      WHERE advertiser_id = $1 AND created_at >= NOW() - INTERVAL '7 days'
      GROUP BY created_at::date
      ORDER BY created_at::date
    `;

    const [{ rows: summaryRows }, { rows: performanceRows }, { rows: trendRows }] = await Promise.all([
      db.query(summaryQuery, [advertiserId]),
      db.query(performanceQuery, [advertiserId]),
      db.query(trendQuery, [advertiserId]),
    ]);

    const totals = performanceRows.reduce(
      (acc, row) => {
        acc.impressions += Number(row.impressions);
        acc.clicks += Number(row.clicks);
        return acc;
      },
      { impressions: 0, clicks: 0 }
    );

    return res.json({
      summary: {
        totalCampaigns: Number(summaryRows[0].total_campaigns),
        spend: Number(summaryRows[0].spend),
        avgCpc: Number(summaryRows[0].avg_cpc),
        impressions: totals.impressions,
        clicks: totals.clicks,
      },
      performance: performanceRows.map((row) => ({
        ...row,
        impressions: Number(row.impressions),
        clicks: Number(row.clicks),
        spent: Number(row.spent),
        budget: Number(row.budget),
        cpcBid: Number(row.cpc_bid),
        ctr: Number(row.impressions) > 0 ? Number(((row.clicks / row.impressions) * 100).toFixed(2)) : 0,
      })),
      trend: trendRows,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load advertiser overview.' });
  }
});

router.get('/campaigns', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT
          c.id,
          c.name,
          c.budget,
          c.cpc_bid,
          c.target_country,
          c.banner_image_url,
          c.click_url,
          c.status,
          c.spent,
          c.created_at,
          a.headline,
          a.description,
          COALESCE(i.impressions, 0) AS impressions,
          COALESCE(cl.clicks, 0) AS clicks
       FROM campaigns c
       LEFT JOIN ads a ON a.campaign_id = c.id
       LEFT JOIN (
         SELECT campaign_id, COUNT(*)::int AS impressions
         FROM impressions
         GROUP BY campaign_id
       ) i ON i.campaign_id = c.id
       LEFT JOIN (
         SELECT campaign_id, COUNT(*)::int AS clicks
         FROM clicks
         GROUP BY campaign_id
       ) cl ON cl.campaign_id = c.id
       WHERE c.advertiser_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );

    return res.json({
      campaigns: rows.map((row) => ({
        id: row.id,
        name: row.name,
        budget: Number(row.budget),
        cpcBid: Number(row.cpc_bid),
        targetCountry: row.target_country,
        bannerImageUrl: row.banner_image_url,
        clickUrl: row.click_url,
        status: row.status,
        spent: Number(row.spent),
        createdAt: row.created_at,
        headline: row.headline,
        description: row.description,
        impressions: Number(row.impressions),
        clicks: Number(row.clicks),
        ctr: Number(row.impressions) > 0 ? Number(((row.clicks / row.impressions) * 100).toFixed(2)) : 0,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load campaigns.' });
  }
});

router.post('/campaigns', upload.single('bannerImage'), async (req, res) => {
  const { name, budget, cpcBid, targetCountry, clickUrl, headline, description } = req.body;

  if (!name || !budget || !cpcBid || !targetCountry || !clickUrl || !headline) {
    return res.status(400).json({ message: 'Please complete all campaign fields.' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a banner image.' });
  }

  try {
    const campaignId = randomUUID();
    const adId = randomUUID();
    const bannerImageUrl = `${getPublicApiUrl()}/uploads/${req.file.filename}`;

    await db.query(
      `INSERT INTO campaigns (id, advertiser_id, name, budget, cpc_bid, target_country, banner_image_url, click_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active')`,
      [campaignId, req.user.id, name, Number(budget), Number(cpcBid), targetCountry.toUpperCase(), bannerImageUrl, clickUrl]
    );

    await db.query(
      `INSERT INTO ads (id, campaign_id, headline, description)
       VALUES ($1, $2, $3, $4)` ,
      [adId, campaignId, headline, description || '']
    );

    return res.status(201).json({
      message: 'Campaign created successfully.',
      campaign: {
        id: campaignId,
        name,
        budget: Number(budget),
        cpcBid: Number(cpcBid),
        targetCountry: targetCountry.toUpperCase(),
        bannerImageUrl,
        clickUrl,
        status: 'active',
        headline,
        description: description || '',
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create campaign.' });
  }
});

router.patch('/campaigns/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!['active', 'paused', 'draft'].includes(status)) {
    return res.status(400).json({ message: 'Invalid campaign status.' });
  }

  try {
    const { rows } = await db.query(
      `UPDATE campaigns
       SET status = $1
       WHERE id = $2 AND advertiser_id = $3
       RETURNING id, status`,
      [status, req.params.id, req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Campaign not found.' });
    }

    return res.json({ message: 'Campaign updated successfully.', campaign: rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update campaign.' });
  }
});

module.exports = router;