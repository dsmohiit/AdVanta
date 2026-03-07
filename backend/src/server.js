const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./routes/authRoutes');
const developerRoutes = require('./routes/developerRoutes');
const advertiserRoutes = require('./routes/advertiserRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adRoutes = require('./routes/adRoutes');
const { authenticate, authorize } = require('./middleware/auth');
const { ensureDatabase, seedDatabase } = require('./services/database');
const { requestLogger, getMonitoringSnapshot } = require('./middleware/monitoring');
const { envFlag, envList } = require('./utils/env');
const { isCloudinaryConfigured } = require('./services/media');
const { createRateLimiter } = require('./middleware/rateLimit');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const uploadsPath = path.join(__dirname, '..', 'uploads');
const startupRetries = Number(process.env.STARTUP_RETRIES || 15);
const startupDelayMs = Number(process.env.STARTUP_DELAY_MS || 3000);
const isProduction = envFlag('STRICT_PRODUCTION_MODE', false) || process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
const allowedOrigins = new Set([
  ...envList('APP_URLS'),
  process.env.APP_URL,
  process.env.NEXT_PUBLIC_APP_URL,
].filter(Boolean));

if (!isProduction) {
  ['http://localhost:3000', 'http://127.0.0.1:3000'].forEach((origin) => allowedOrigins.add(origin));
}

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS.'));
    },
  })
);
app.use(requestLogger);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsPath));

const authRateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, key: 'auth' });
const apiRateLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 240, key: 'api' });

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'BidFlux Media API' });
});

app.get('/health/details', (_req, res) => {
  const snapshot = getMonitoringSnapshot();
  res.json({
    status: 'ok',
    service: 'BidFlux Media API',
    environment: isProduction ? 'production' : 'development',
    publicSignupEnabled: !envFlag('DISABLE_PUBLIC_SIGNUP', false),
    cloudinaryEnabled: isCloudinaryConfigured(),
    allowedOrigins: Array.from(allowedOrigins),
    uptimeSeconds: snapshot.uptimeSeconds,
    startedAt: snapshot.startedAt,
    memory: snapshot.memory,
  });
});

app.get('/sdk/bidflux-sdk.js', (_req, res) => {
  res.type('application/javascript').send(`
(function () {
  async function requestAd(options) {
    const { containerId, adUnitId, country, apiUrl } = options;
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error('Container not found.');
    }

    const response = await fetch(apiUrl + '/api/serve-ad?adUnitId=' + encodeURIComponent(adUnitId) + '&country=' + encodeURIComponent(country || 'GLOBAL'));
    const payload = await response.json();
    if (!response.ok || !payload.ad) {
      container.innerHTML = '<div style="padding:12px;background:#eef2ff;border-radius:16px;font-family:sans-serif;color:#334155;">No ad available right now.</div>';
      return;
    }

    const ad = payload.ad;
    await fetch(apiUrl + '/api/tracking/impression', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campaignId: ad.campaignId, appId: ad.appId, adUnitId: ad.adUnitId, country: ad.country })
    });

    container.innerHTML = '';
    const card = document.createElement('a');
    card.href = ad.clickUrl;
    card.target = '_blank';
    card.rel = 'noreferrer';
    card.style.display = 'block';
    card.style.maxWidth = '360px';
    card.style.borderRadius = '18px';
    card.style.overflow = 'hidden';
    card.style.boxShadow = '0 12px 32px rgba(15, 23, 42, 0.12)';
    card.style.background = '#ffffff';

    const image = document.createElement('img');
    image.src = ad.imageUrl;
    image.alt = ad.headline || 'Ad banner';
    image.style.width = '100%';
    image.style.height = '180px';
    image.style.objectFit = 'cover';

    const copy = document.createElement('div');
    copy.style.padding = '14px';
    copy.innerHTML = '<strong style="display:block;margin-bottom:6px;font-family:sans-serif;color:#0f172a;">' + (ad.headline || 'Sponsored') + '</strong>' +
      '<span style="font-family:sans-serif;color:#475569;font-size:14px;">' + (ad.description || 'Tap to learn more') + '</span>';

    card.addEventListener('click', function () {
      fetch(apiUrl + '/api/tracking/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId: ad.campaignId, appId: ad.appId, adUnitId: ad.adUnitId, country: ad.country })
      });
    });

    card.appendChild(image);
    card.appendChild(copy);
    container.appendChild(card);
  }

  window.BidFluxSDK = { requestAd: requestAd };
})();
  `);
});

app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/developer', authenticate, authorize('developer'), developerRoutes);
app.use('/api/advertiser', authenticate, authorize('advertiser'), advertiserRoutes);
app.use('/api/admin', authenticate, authorize('admin'), adminRoutes);
app.use('/api', apiRateLimiter, adRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, _next) => {
  console.error(JSON.stringify({
    type: 'error',
    requestId: req.requestId || null,
    path: req.originalUrl,
    method: req.method,
    message: error.message,
    stack: isProduction ? undefined : error.stack,
  }));
  res.status(500).json({ message: 'Something went wrong on the server.', requestId: req.requestId || null });
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function bootstrapDatabase() {
  for (let attempt = 1; attempt <= startupRetries; attempt += 1) {
    try {
      await ensureDatabase();
      if (envFlag('AUTO_SEED', false)) {
        await seedDatabase();
      }
      return;
    } catch (error) {
      if (attempt === startupRetries) {
        throw error;
      }

      console.log(
        `Database not ready yet (attempt ${attempt}/${startupRetries}). Retrying in ${startupDelayMs}ms...`
      );
      await sleep(startupDelayMs);
    }
  }
}

async function start() {
  await bootstrapDatabase();

  app.listen(port, () => {
    console.log(`BidFlux Media API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});