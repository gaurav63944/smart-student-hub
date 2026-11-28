// Creates the first administrator. Usage:
//   ADMIN_EMAIL=you@college.edu ADMIN_PASSWORD='StrongPass123' ADMIN_NAME='Admin' npm run seed:admin
require('dotenv').config();
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');
const authService = require('../src/services/auth.service');

(async () => {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Administrator' } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD');
    process.exit(1);
  }
  if (ADMIN_PASSWORD.length < 8 || !/[A-Za-z]/.test(ADMIN_PASSWORD) || !/\d/.test(ADMIN_PASSWORD)) {
    console.error('ADMIN_PASSWORD needs 8+ characters with a letter and a number');
    process.exit(1);
  }
  await connectDB(MONGODB_URI);
  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) console.log('User already exists:', existing.email, `(${existing.role})`);
  else {
    const u = await authService.createUser({ fullName: ADMIN_NAME, email: ADMIN_EMAIL.toLowerCase(), password: ADMIN_PASSWORD }, { role: 'admin' });
    console.log('Admin created:', u.email);
  }
  await disconnectDB();
})().catch((e) => { console.error(e.message); process.exit(1); });
