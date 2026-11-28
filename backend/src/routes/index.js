const express = require('express');
const { authLimiter } = require('../middleware/rateLimit');

module.exports = function buildRoutes(options = {}) {
  const router = express.Router();
  router.use('/health', require('./health.routes'));
  router.use('/auth', require('./auth.routes')(authLimiter(options.authRateLimit)));
  router.use('/admin', require('./admin.routes'));
  return router;
};
