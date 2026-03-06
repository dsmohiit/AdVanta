const express = require('express');
const { randomUUID } = require('crypto');
const db = require('../config/db');

const router = express.Router();

router.get('/overview', async (req, res) => {
  try {
    const developerId = req.user.id;

    const summaryQuery = `
      WITH app_ids AS (
        SELECT id FROM apps WHERE developer_id = $1
      )
      SELECT
        (SELECT COUNT(*)::int FROM apps WHERE developer_id = $1) AS total_apps,
        (SELECT COUNT(*)::int FROM ad_units au INNER JOIN apps a ON a.id = au.app_id WHERE a.developer_id = $1) AS total_ad_units,
        (SELECT COUNT(*)::int FROM impressions WHERE app_id IN (SELECT id FROM app_ids)) AS impressions,
        (SELECT COUNT(*)::int FROM clicks WHERE app_id IN (SELECT id FROM app_ids)) AS clicks,
        COALESCE((SELECT ROUND(SUM(amount)::numeric, 2) FROM revenues WHERE developer_id = $1), 0) AS revenue
    `;

    const revenueTrendQuery = `
      SELECT TO_CHAR(recorded_at::date, 'Mon DD') AS label, ROUND(SUM(amount)::numeric, 2) AS revenue
      FROM revenues
      WHERE developer_id = $1 AND recorded_at >= NOW() - INTERVAL '7 days'
      GROUP BY recorded_at::date
      ORDER BY recorded_at::date
    `;

    const topAppsQuery = `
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
      WHERE a.developer_id = $1
      ORDER BY revenue DESC, impressions DESC
      LIMIT 5
    `;

    const [{ rows: summaryRows }, { rows: revenueTrend }, { rows: topApps }] = await Promise.all([
      db.query(summaryQuery, [developerId]),
      db.query(revenueTrendQuery, [developerId]),
      db.query(topAppsQuery, [developerId]),
    ]);

    const summary = summaryRows[0];
    const ctr = Number(summary.impressions) > 0
      ? ((Number(summary.clicks) / Number(summary.impressions)) * 100).toFixed(2)
      : '0.00';

    return res.json({
      summary: {
        totalApps: Number(summary.total_apps),
        totalAdUnits: Number(summary.total_ad_units),
        impressions: Number(summary.impressions),
        clicks: Number(summary.clicks),
        ctr: Number(ctr),
        revenue: Number(summary.revenue),
      },
      charts: {
        revenueTrend,
        topApps: topApps.map((item) => ({
          ...item,
          impressions: Number(item.impressions),
          clicks: Number(item.clicks),
          revenue: Number(item.revenue),
        })),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load developer overview.' });
  }
});

router.get('/apps', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT a.id, a.name, a.bundle_id, a.platform, a.status, a.sdk_key, a.created_at,
              au.id AS ad_unit_id, au.name AS ad_unit_name, au.format, au.placement, au.ad_unit_key,
              COALESCE(i.impressions, 0) AS impressions,
              COALESCE(c.clicks, 0) AS clicks,
              COALESCE(r.revenue, 0) AS revenue
       FROM apps a
       LEFT JOIN ad_units au ON au.app_id = a.id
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
       WHERE a.developer_id = $1
       GROUP BY a.id, au.id, i.impressions, c.clicks, r.revenue
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );

    const appMap = new Map();
    for (const row of rows) {
      if (!appMap.has(row.id)) {
        appMap.set(row.id, {
          id: row.id,
          name: row.name,
          bundleId: row.bundle_id,
          platform: row.platform,
          status: row.status,
          sdkKey: row.sdk_key,
          createdAt: row.created_at,
          metrics: {
            impressions: Number(row.impressions),
            clicks: Number(row.clicks),
            ctr: Number(row.impressions) > 0 ? Number(((row.clicks / row.impressions) * 100).toFixed(2)) : 0,
            revenue: Number(row.revenue),
          },
          adUnits: [],
        });
      }

      if (row.ad_unit_id) {
        appMap.get(row.id).adUnits.push({
          id: row.ad_unit_id,
          name: row.ad_unit_name,
          format: row.format,
          placement: row.placement,
          adUnitKey: row.ad_unit_key,
        });
      }
    }

    return res.json({ apps: Array.from(appMap.values()) });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load apps.' });
  }
});

router.post('/apps', async (req, res) => {
  const { name, bundleId, platform, adUnitName, placement } = req.body;
  if (!name || !bundleId || !platform || !adUnitName || !placement) {
    return res.status(400).json({ message: 'Please complete all app fields.' });
  }

  try {
    const appId = randomUUID();
    const adUnitId = randomUUID();
    const sdkKey = `sdk_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`;
    const adUnitKey = `adunit_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`;

    await db.query(
      `INSERT INTO apps (id, developer_id, name, bundle_id, platform, status, sdk_key)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6)`,
      [appId, req.user.id, name, bundleId, platform, sdkKey]
    );

    await db.query(
      `INSERT INTO ad_units (id, app_id, name, format, placement, ad_unit_key)
       VALUES ($1, $2, $3, 'banner', $4, $5)`,
      [adUnitId, appId, adUnitName, placement, adUnitKey]
    );

    return res.status(201).json({
      message: 'App registered successfully. It is waiting for admin approval.',
      app: {
        id: appId,
        name,
        bundleId,
        platform,
        status: 'pending',
        sdkKey,
        adUnits: [{ id: adUnitId, name: adUnitName, placement, format: 'banner', adUnitKey }],
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to register app.' });
  }
});

router.post('/ad-units', async (req, res) => {
  const { appId, name, placement } = req.body;
  if (!appId || !name || !placement) {
    return res.status(400).json({ message: 'App, ad unit name, and placement are required.' });
  }

  try {
    const appResult = await db.query('SELECT id FROM apps WHERE id = $1 AND developer_id = $2', [appId, req.user.id]);
    if (!appResult.rows.length) {
      return res.status(404).json({ message: 'App not found.' });
    }

    const adUnitId = randomUUID();
    const adUnitKey = `adunit_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`;
    await db.query(
      `INSERT INTO ad_units (id, app_id, name, format, placement, ad_unit_key)
       VALUES ($1, $2, $3, 'banner', $4, $5)`,
      [adUnitId, appId, name, placement, adUnitKey]
    );

    return res.status(201).json({
      message: 'Ad unit created successfully.',
      adUnit: { id: adUnitId, appId, name, placement, format: 'banner', adUnitKey },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create ad unit.' });
  }
});

module.exports = router;

