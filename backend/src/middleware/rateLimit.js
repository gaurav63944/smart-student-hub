const rateLimit = require('express-rate-limit');

function authLimiter({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({ success: false, message: 'Too many attempts. Please wait a few minutes and try again.' }),
  });
}

module.exports = { authLimiter };
