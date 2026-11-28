const jwt = require('jsonwebtoken');
const { authConfig } = require('../config/env');

function signToken(user) {
  const { secret, expiresIn } = authConfig();
  return jwt.sign({ sub: String(user._id), tv: user.tokenVersion ?? 0 }, secret, { expiresIn, algorithm: 'HS256' });
}

function verifyToken(token) {
  const { secret } = authConfig();
  return jwt.verify(token, secret, { algorithms: ['HS256'] });
}

module.exports = { signToken, verifyToken };
