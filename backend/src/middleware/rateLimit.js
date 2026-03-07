const WINDOW_MS = 60 * 1000;

function createRateLimiter({ windowMs = WINDOW_MS, max = 60, key = 'global' }) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const identifier = `${key}:${req.ip || 'unknown'}`;
    const now = Date.now();
    const current = hits.get(identifier);

    if (!current || current.expiresAt <= now) {
      hits.set(identifier, { count: 1, expiresAt: now + windowMs });
      return next();
    }

    current.count += 1;
    hits.set(identifier, current);

    if (current.count > max) {
      return res.status(429).json({ message: 'Too many requests. Please try again shortly.' });
    }

    return next();
  };
}

module.exports = {
  createRateLimiter,
};

