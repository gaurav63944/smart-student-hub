const test = require('node:test');
const assert = require('node:assert');
const { startServer, makeUser, loginAs, User, jwt } = require('./helpers');

test('phase 2: authentication and roles', async (t) => {
  const { call, stop } = await startServer();
  await User.deleteMany({});
  await User.syncIndexes();
  t.after(stop);

  const reg = (over = {}) => ({ fullName: 'Asha Verma', email: 'asha@college.edu', password: 'Sup3rSecret', ...over });

  await t.test('register creates a student, returns token, never leaks the hash', async () => {
    const r = await call('POST', '/auth/register', { body: reg() });
    assert.strictEqual(r.status, 201);
    assert.ok(r.body.token);
    assert.strictEqual(r.body.user.role, 'student');
    assert.strictEqual(r.body.user.passwordHash, undefined);
    assert.strictEqual(r.body.user.tokenVersion, undefined);
    const stored = await User.findOne({ email: 'asha@college.edu' }).select('+passwordHash');
    assert.ok(stored.passwordHash.startsWith('$2'), 'bcrypt hash stored');
    assert.notStrictEqual(stored.passwordHash, 'Sup3rSecret');
  });

  await t.test('public registration cannot choose a role or status', async () => {
    for (const extra of [{ role: 'admin' }, { role: 'faculty' }, { status: 'active' }, { isAdmin: true }]) {
      const r = await call('POST', '/auth/register', { body: reg({ email: `x${Math.random()}@a.edu`, ...extra }) });
      assert.strictEqual(r.status, 400, JSON.stringify(extra));
    }
  });

  await t.test('duplicate email (case-insensitive) is rejected with 409', async () => {
    const r = await call('POST', '/auth/register', { body: reg({ email: 'ASHA@college.edu' }) });
    assert.strictEqual(r.status, 409);
  });

  await t.test('validation: weak password, bad email, short name', async () => {
    const weak = await call('POST', '/auth/register', { body: reg({ email: 'a1@a.edu', password: 'short1' }) });
    assert.strictEqual(weak.status, 400);
    const noNum = await call('POST', '/auth/register', { body: reg({ email: 'a2@a.edu', password: 'onlyletters' }) });
    assert.strictEqual(noNum.status, 400);
    const badEmail = await call('POST', '/auth/register', { body: reg({ email: 'nope' }) });
    assert.strictEqual(badEmail.status, 400);
    const name = await call('POST', '/auth/register', { body: reg({ email: 'a3@a.edu', fullName: 'A' }) });
    assert.strictEqual(name.status, 400);
    assert.ok(Array.isArray(name.body.details));
  });

  await t.test('duplicate ID number within one institution is rejected, allowed across institutions', async () => {
    const a = await call('POST', '/auth/register', { body: reg({ email: 'i1@a.edu', institutionId: 'INST1', idNumber: 'R100' }) });
    assert.strictEqual(a.status, 201);
    const b = await call('POST', '/auth/register', { body: reg({ email: 'i2@a.edu', institutionId: 'INST1', idNumber: 'R100' }) });
    assert.strictEqual(b.status, 409);
    const c = await call('POST', '/auth/register', { body: reg({ email: 'i3@a.edu', institutionId: 'INST2', idNumber: 'R100' }) });
    assert.strictEqual(c.status, 201);
  });

  await t.test('login: success, wrong password and unknown email give the same 401', async () => {
    const ok = await call('POST', '/auth/login', { body: { email: 'asha@college.edu', password: 'Sup3rSecret' } });
    assert.strictEqual(ok.status, 200);
    assert.ok(ok.body.token);
    const bad = await call('POST', '/auth/login', { body: { email: 'asha@college.edu', password: 'wrongpass1' } });
    const none = await call('POST', '/auth/login', { body: { email: 'ghost@college.edu', password: 'wrongpass1' } });
    assert.strictEqual(bad.status, 401);
    assert.strictEqual(none.status, 401);
    assert.strictEqual(bad.body.message, none.body.message);
  });

  await t.test('login rejects NoSQL-injection style payloads', async () => {
    const r = await call('POST', '/auth/login', { body: { email: { $gt: '' }, password: { $gt: '' } } });
    assert.strictEqual(r.status, 400);
  });

  await t.test('GET /auth/me: valid token ok; missing, malformed, expired tokens are 401', async () => {
    const token = await loginAs(call, 'asha@college.edu', 'Sup3rSecret');
    const me = await call('GET', '/auth/me', { token });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.body.user.email, 'asha@college.edu');
    assert.strictEqual((await call('GET', '/auth/me')).status, 401);
    assert.strictEqual((await call('GET', '/auth/me', { token: 'garbage' })).status, 401);
    const u = await User.findOne({ email: 'asha@college.edu' });
    const expired = jwt.sign({ sub: String(u._id), tv: 0 }, process.env.JWT_SECRET, { expiresIn: -10 });
    const r = await call('GET', '/auth/me', { token: expired });
    assert.strictEqual(r.status, 401);
    assert.match(r.body.message, /expired/i);
    const wrongKey = jwt.sign({ sub: String(u._id), tv: 0 }, 'some-other-secret-1234567890');
    assert.strictEqual((await call('GET', '/auth/me', { token: wrongKey })).status, 401);
    const none = jwt.sign({ sub: String(u._id), tv: 0 }, '', { algorithm: 'none' });
    assert.strictEqual((await call('GET', '/auth/me', { token: none })).status, 401);
  });

  await t.test('logout invalidates the token server-side; a fresh login works', async () => {
    const token = await loginAs(call, 'asha@college.edu', 'Sup3rSecret');
    const out = await call('POST', '/auth/logout', { token });
    assert.strictEqual(out.status, 200);
    assert.strictEqual((await call('GET', '/auth/me', { token })).status, 401);
    const again = await loginAs(call, 'asha@college.edu', 'Sup3rSecret');
    assert.strictEqual((await call('GET', '/auth/me', { token: again })).status, 200);
  });

  await t.test('suspended accounts cannot log in and existing tokens stop working', async () => {
    const { email } = await makeUser({ status: 'active' });
    const token = await loginAs(call, email);
    await User.updateOne({ email }, { status: 'suspended' });
    assert.strictEqual((await call('GET', '/auth/me', { token })).status, 403);
    assert.strictEqual((await call('POST', '/auth/login', { body: { email, password: 'Passw0rdOK' } })).status, 403);
  });

  await t.test('pending accounts cannot log in', async () => {
    const { email } = await makeUser({ status: 'pending' });
    assert.strictEqual((await call('POST', '/auth/login', { body: { email, password: 'Passw0rdOK' } })).status, 403);
  });

  await t.test('admin routes: 401 without token, 403 for non-admin roles, 200 for admin', async () => {
    assert.strictEqual((await call('GET', '/admin/users')).status, 401);
    for (const role of ['student', 'faculty', 'management']) {
      const { email } = await makeUser({ role });
      const token = await loginAs(call, email);
      assert.strictEqual((await call('GET', '/admin/users', { token })).status, 403, role);
      const create = await call('POST', '/admin/users', { token, body: { fullName: 'Evil', email: 'evil@a.edu', password: 'Passw0rd1', role: 'admin' } });
      assert.strictEqual(create.status, 403, role);
    }
    const { email } = await makeUser({ role: 'admin' });
    const token = await loginAs(call, email);
    const list = await call('GET', '/admin/users', { token });
    assert.strictEqual(list.status, 200);
    assert.ok(list.body.total >= 1);
    assert.ok(list.body.users.every((u) => u.passwordHash === undefined));
  });

  await t.test('admin can create faculty, filter users, and suspend them (which kills their session)', async () => {
    const { email } = await makeUser({ role: 'admin' });
    const admin = await loginAs(call, email);
    const created = await call('POST', '/admin/users', { token: admin, body: { fullName: 'Dr Rao', email: 'rao@college.edu', password: 'Faculty123', role: 'faculty', department: 'CSE' } });
    assert.strictEqual(created.status, 201);
    assert.strictEqual(created.body.user.role, 'faculty');
    const fac = await loginAs(call, 'rao@college.edu', 'Faculty123');
    assert.strictEqual((await call('GET', '/auth/me', { token: fac })).status, 200);
    const filtered = await call('GET', '/admin/users?role=faculty&q=rao', { token: admin });
    assert.strictEqual(filtered.body.users.length, 1);
    const sus = await call('PATCH', `/admin/users/${created.body.user.id}/status`, { token: admin, body: { status: 'suspended' } });
    assert.strictEqual(sus.status, 200);
    assert.strictEqual((await call('GET', '/auth/me', { token: fac })).status, 401, 'old session is dead');
    assert.strictEqual((await call('POST', '/auth/login', { body: { email: 'rao@college.edu', password: 'Faculty123' } })).status, 403, 'cannot log back in');
    const bad = await call('PATCH', `/admin/users/${created.body.user.id}/status`, { token: admin, body: { status: 'god' } });
    assert.strictEqual(bad.status, 400);
    const missing = await call('PATCH', '/admin/users/64b000000000000000000000/status', { token: admin, body: { status: 'active' } });
    assert.strictEqual(missing.status, 404);
  });

  await t.test('an admin cannot suspend themselves', async () => {
    const { email, user } = await makeUser({ role: 'admin' });
    const token = await loginAs(call, email);
    const r = await call('PATCH', `/admin/users/${user._id}/status`, { token, body: { status: 'suspended' } });
    assert.strictEqual(r.status, 400);
  });
});

test('phase 2: auth endpoints are rate limited', async (t) => {
  const { call, stop } = await startServer({ authRateLimit: { windowMs: 60000, max: 3 } });
  t.after(stop);
  const codes = [];
  for (let i = 0; i < 5; i++) codes.push((await call('POST', '/auth/login', { body: { email: 'a@a.edu', password: 'whatever1' } })).status);
  assert.deepStrictEqual(codes.slice(0, 3), [401, 401, 401]);
  assert.strictEqual(codes[3], 429);
  assert.strictEqual(codes[4], 429);
});
