const MAX_REQUEST_LOGS = 100;
const requestLogs = [];
const startedAt = new Date();

function trackRequest(log) {
  requestLogs.unshift(log);
  if (requestLogs.length > MAX_REQUEST_LOGS) {
    requestLogs.length = MAX_REQUEST_LOGS;
  }
}

function requestLogger(req, res, next) {
  const started = Date.now();
  const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Date.now() - started;
    const log = {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      timestamp: new Date().toISOString(),
      ip: req.ip,
      userAgent: req.get('user-agent') || 'unknown',
    };

    trackRequest(log);
    console.log(JSON.stringify({ type: 'request', ...log }));
  });

  next();
}

function getMonitoringSnapshot() {
  const memory = process.memoryUsage();
  return {
    startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    memory: {
      rssMb: Math.round(memory.rss / 1024 / 1024),
      heapTotalMb: Math.round(memory.heapTotal / 1024 / 1024),
      heapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
    },
    recentRequests: requestLogs,
  };
}

module.exports = {
  requestLogger,
  getMonitoringSnapshot,
};