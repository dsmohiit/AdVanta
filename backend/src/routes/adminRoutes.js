const express = require('express');
const db = require('../config/db');

const router = express.Router();

router.get('/overview', async (_req, res) => {
  try {
    const [usersResult, appsResult, campaignsResult, revenueResult, topAppsResult] = await Promise.all([
      db.query(`SELECT role, COUNT(*)::int AS total FROM users GROUP BY role`),
      db.query(`SELECT status, COUNT(*)::int AS total FROM apps GROUP BY status`),
      db.query(`SELECT status, COUNT(*)::int AS total FROM campaigns GROUP BY status`),
      db.query(`SELECT COALESCE(ROUND(SUM(spent - (spent * $1))::numeric, 2), 0) AS platform_revenue FROM campaigns`, [Number(process.env.DEVELOPER_SHARE || 0.7)]),
      db.query(`
        SELECT
          a.name,
          COALESCE(i.impressions, 0) AS impressions,
          COALESCE(c.clicks, 0) AS clicks,
          COALESCE(r.revenue, 0) AS revenue
        FROM apps a
        LEFT JOIN (
          SELECT app_id, COUNT(*)::int AS impressions
          FROM impressions
          GROUP BY app_id
        ) i ON i.app_id = a.id
        LEFT JOIN (
          SELECT app_id, COUNT(*)::int AS clicks
          FROM clicks
          GROUP BY app_id
        ) c ON c.app_id = a.id
        LEFT JOIN (
          SELECT app_id, ROUND(SUM(amount)::numeric, 2) AS revenue
          FROM revenues
          GROUP BY app_id
        ) r ON r.app_id = a.id
        ORDER BY revenue DESC, impressions DESC
        LIMIT 5
      `),
    ]);

    return res.json({
      users: usersResult.rows,
      apps: appsResult.rows,
      campaigns: campaignsResult.rows,
      platformRevenue: Number(revenueResult.rows[0].platform_revenue),
      topApps: topAppsResult.rows.map((row) => ({
        ...row,
        impressions: Number(row.impressions),
        clicks: Number(row.clicks),
        revenue: Number(row.revenue),
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load admin overview.' });
  }
});

router.get('/developers', async (_req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT u.id, u.name, u.email, u.company_name, u.created_at,
              COALESCE(app_counts.total_apps, 0) AS total_apps,
              COALESCE(revenue_totals.revenue, 0) AS revenue
       FROM users u
       LEFT JOIN (
         SELECT developer_id, COUNT(*)::int AS total_apps
         FROM apps
         GROUP BY developer_id
       ) app_counts ON app_counts.developer_id = u.id
       LEFT JOIN (
         SELECT developer_id, ROUND(SUM(amount)::numeric, 2) AS revenue
         FROM revenues
         GROUP BY developer_id
       ) revenue_totals ON revenue_totals.developer_id = u.id
       WHERE u.role = 'developer'
       ORDER BY u.created_at DESC`
    );

    return res.json({
      developers: rows.map((row) => ({
        ...row,
        total_apps: Number(row.total_apps),
        revenue: Number(row.revenue),
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load developers.' });
  }
});

router.get('/advertisers', async (_req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT u.id, u.name, u.email, u.company_name, u.created_at,
              COUNT(DISTINCT c.id) AS total_campaigns,
              COALESCE(ROUND(SUM(c.spent)::numeric, 2), 0) AS spend
       FROM users u
       LEFT JOIN campaigns c ON c.advertiser_id = u.id
       WHERE u.role = 'advertiser'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );

    return res.json({
      advertisers: rows.map((row) => ({
        ...row,
        total_campaigns: Number(row.total_campaigns),
        spend: Number(row.spend),
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load advertisers.' });
  }
});

router.get('/apps', async (_req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT a.id, a.name, a.bundle_id, a.platform, a.status, a.sdk_key, a.created_at,
              u.name AS developer_name, u.email AS developer_email
       FROM apps a
       INNER JOIN users u ON u.id = a.developer_id
       ORDER BY a.created_at DESC`
    );

    return res.json({ apps: rows });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load apps.' });
  }
});

router.patch('/apps/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Invalid app status.' });
  }

  try {
    const { rows } = await db.query(
      `UPDATE apps
       SET status = $1
       WHERE id = $2
       RETURNING id, status`,
      [status, req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'App not found.' });
    }

    return res.json({ message: 'App updated successfully.', app: rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update app status.' });
  }
});

router.get('/campaigns', async (_req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.id, c.name, c.status, c.target_country, c.budget, c.cpc_bid, c.spent, c.created_at,
              u.name AS advertiser_name, u.email AS advertiser_email
       FROM campaigns c
       INNER JOIN users u ON u.id = c.advertiser_id
       ORDER BY c.created_at DESC`
    );

    return res.json({
      campaigns: rows.map((row) => ({
        ...row,
        budget: Number(row.budget),
        cpc_bid: Number(row.cpc_bid),
        spent: Number(row.spent),
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load campaigns.' });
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
       WHERE id = $2
       RETURNING id, status`,
      [status, req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Campaign not found.' });
    }

    return res.json({ message: 'Campaign updated successfully.', campaign: rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update campaign status.' });
  }
});

module.exports = router;

