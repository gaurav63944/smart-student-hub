const router = require('express').Router();
const { dbState } = require('../config/db');

router.get('/', (req, res) => {
  const database = dbState();
  const ok = database === 'connected';
  res.status(ok ? 200 : 503).json({
    success: ok,
    status: ok ? 'ok' : 'degraded',
    service: 'smart-student-hub-api',
    database,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
