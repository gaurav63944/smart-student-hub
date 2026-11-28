process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-0123456789abcdef';
const jwt = require('jsonwebtoken');
const createApp = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const authService = require('../src/services/auth.service');

const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ssh_test';

async function startServer(opts = {}) {
  await connectDB(URI);
  const app = createApp({ frontendUrl: 'http://localhost:5173', nodeEnv: 'test', authRateLimit: { max: 10000 }, ...opts });
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, { token, body, headers } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = null;
    try { json = await res.json(); } catch { /* empty */ }
    return { status: res.status, body: json };
  };
  const stop = async () => { await new Promise((r) => server.close(r)); await disconnectDB(); };
  return { call, stop, base };
}

async function makeUser(over = {}) {
  const data = { fullName: 'Test User', email: `u${Date.now()}${Math.random().toString(36).slice(2, 6)}@x.edu`, password: 'Passw0rdOK', ...over };
  const { role = 'student', status = 'active', ...rest } = data;
  const user = await authService.createUser(rest, { role, status });
  return { user, password: rest.password, email: rest.email };
}

async function loginAs(call, email, password = 'Passw0rdOK') {
  const r = await call('POST', '/auth/login', { body: { email, password } });
  return r.body.token;
}

module.exports = { startServer, makeUser, loginAs, User, jwt };
