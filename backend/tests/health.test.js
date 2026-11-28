const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const createApp = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');

const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ssh_test';

function request(server, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    http.get({ port, path, headers }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data ? JSON.parse(data) : null }));
    }).on('error', reject);
  });
}

test('phase 1: health, 404, CORS, and DB', async (t) => {
  await connectDB(URI);
  const app = createApp({ frontendUrl: 'http://localhost:5173', nodeEnv: 'test' });
  const server = app.listen(0);
  t.after(async () => { server.close(); await disconnectDB(); });

  await t.test('GET /api/health reports connected database', async () => {
    const r = await request(server, '/api/health');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.database, 'connected');
  });

  await t.test('unknown route returns JSON 404 via central handler', async () => {
    const r = await request(server, '/api/nope');
    assert.strictEqual(r.status, 404);
    assert.strictEqual(r.body.success, false);
  });

  await t.test('CORS allows configured frontend origin only', async () => {
    const ok = await request(server, '/api/health', { Origin: 'http://localhost:5173' });
    assert.strictEqual(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
    const bad = await request(server, '/api/health', { Origin: 'http://evil.example' });
    assert.strictEqual(bad.headers['access-control-allow-origin'], undefined);
  });
});
