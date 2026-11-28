require('dotenv').config();

function loadEnv() {
  const missing = ['MONGODB_URI'].filter((k) => !process.env[k]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGODB_URI,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  };
}

// Read at call time so tests and runtime changes are respected.
function authConfig() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET must be set to a random string of at least 16 characters');
  }
  if (process.env.NODE_ENV === 'production' && secret === 'change-me') {
    throw new Error('JWT_SECRET must not be the example value in production');
  }
  return { secret, expiresIn: process.env.JWT_EXPIRES_IN || '1d' };
}

module.exports = { loadEnv, authConfig };
