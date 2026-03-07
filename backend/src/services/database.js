const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const db = require('../config/db');
const { hashPassword } = require('../utils/password');

const developerShare = Number(process.env.DEVELOPER_SHARE || 0.7);
const impressionFee = Number(process.env.IMPRESSION_FEE || 0.002);

async function ensureDatabase() {
  const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  await db.query(schemaSql);
}

async function seedDatabase() {
  const { rows } = await db.query('SELECT COUNT(*)::int AS count FROM users');
  if (rows[0].count > 0) {
    return;
  }

  const adminId = randomUUID();
  const developerId = randomUUID();
  const advertiserId = randomUUID();
  const approvedAppId = randomUUID();
  const pendingAppId = randomUUID();
  const approvedAdUnitId = randomUUID();
  const pendingAdUnitId = randomUUID();
  const campaignOneId = randomUUID();
  const campaignTwoId = randomUUID();
  const adOneId = randomUUID();
  const adTwoId = randomUUID();

  await db.query(
    `INSERT INTO users (id, name, email, password_hash, role, company_name)
     VALUES
       ($1, 'Admin User', 'admin@bidfluxmedia.com', $2, 'admin', 'BidFlux Media HQ'),
       ($3, 'Maya Developer', 'developer@bidfluxmedia.com', $4, 'developer', 'Maya Apps Studio'),
       ($5, 'Ethan Advertiser', 'advertiser@bidfluxmedia.com', $6, 'advertiser', 'BrightLeaf Media')`,
    [
      adminId,
      hashPassword('Admin@123'),
      developerId,
      hashPassword('Developer@123'),
      advertiserId,
      hashPassword('Advertiser@123'),
    ]
  );

  await db.query(
    `INSERT INTO apps (id, developer_id, name, bundle_id, platform, status, sdk_key)
     VALUES
       ($1, $2, 'FocusFlow', 'com.maya.focusflow', 'Android', 'approved', 'sdk_focusflow_primary'),
       ($3, $2, 'HabitBloom', 'com.maya.habitbloom', 'iOS', 'pending', 'sdk_habitbloom_primary')`,
    [approvedAppId, developerId, pendingAppId]
  );

  await db.query(
    `INSERT INTO ad_units (id, app_id, name, format, placement, ad_unit_key)
     VALUES
       ($1, $2, 'Home Banner', 'banner', 'Bottom dock', 'adunit_focusflow_home_banner'),
       ($3, $4, 'Onboarding Banner', 'banner', 'Welcome screen', 'adunit_habitbloom_onboarding')`,
    [approvedAdUnitId, approvedAppId, pendingAdUnitId, pendingAppId]
  );

  await db.query(
    `INSERT INTO campaigns (id, advertiser_id, name, budget, cpc_bid, target_country, banner_image_url, click_url, status, spent)
     VALUES
       ($1, $2, 'Spring Productivity Push', 1200, 1.75, 'IN', 'https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80', 'https://example.com/spring-productivity', 'active', 248.22),
       ($3, $2, 'Global Wellness Banner', 900, 1.25, 'GLOBAL', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80', 'https://example.com/global-wellness', 'paused', 112.48)`,
    [campaignOneId, advertiserId, campaignTwoId]
  );

  await db.query(
    `INSERT INTO ads (id, campaign_id, headline, description)
     VALUES
       ($1, $2, 'Focus more. Finish faster.', 'A premium productivity suite for remote teams.'),
       ($3, $4, 'Feel better every day.', 'A wellness plan built for busy professionals.')`,
    [adOneId, campaignOneId, adTwoId, campaignTwoId]
  );

  const revenueRows = [];
  for (let dayOffset = 6; dayOffset >= 0; dayOffset -= 1) {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - dayOffset);
    const impressions = 120 + dayOffset * 13;
    const clicks = 18 + dayOffset * 2;

    for (let i = 0; i < impressions; i += 1) {
      const amount = impressionFee * developerShare;
      revenueRows.push({
        id: randomUUID(),
        source: 'impression',
        amount,
        timestamp: new Date(baseDate.getTime() + i * 60000),
      });
    }

    for (let i = 0; i < clicks; i += 1) {
      const amount = 1.75 * developerShare;
      revenueRows.push({
        id: randomUUID(),
        source: 'click',
        amount,
        timestamp: new Date(baseDate.getTime() + i * 900000),
      });
    }
  }

  for (const row of revenueRows) {
    if (row.source === 'impression') {
      await db.query(
        `INSERT INTO impressions (id, campaign_id, app_id, ad_unit_id, country, revenue_amount, created_at)
         VALUES ($1, $2, $3, $4, 'IN', $5, $6)`,
        [row.id, campaignOneId, approvedAppId, approvedAdUnitId, row.amount, row.timestamp]
      );
    } else {
      await db.query(
        `INSERT INTO clicks (id, campaign_id, app_id, ad_unit_id, country, revenue_amount, created_at)
         VALUES ($1, $2, $3, $4, 'IN', $5, $6)`,
        [row.id, campaignOneId, approvedAppId, approvedAdUnitId, row.amount, row.timestamp]
      );
    }

    await db.query(
      `INSERT INTO revenues (id, developer_id, app_id, campaign_id, source, amount, recorded_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [row.id, developerId, approvedAppId, campaignOneId, row.source, row.amount, row.timestamp]
    );
  }
}

module.exports = {
  ensureDatabase,
  seedDatabase,
};

