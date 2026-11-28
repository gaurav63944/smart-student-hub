const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');

const BCRYPT_ROUNDS = process.env.NODE_ENV === 'test' ? 4 : 12;
// Used to equalise timing when the email does not exist
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

async function createUser(data, { role = 'student', status = 'active' } = {}) {
  const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
  const doc = {
    fullName: data.fullName,
    email: data.email,
    passwordHash,
    role,
    status,
    institutionId: data.institutionId || '',
    department: data.department || '',
  };
  if (data.idNumber) doc.idNumber = data.idNumber;
  return User.create(doc);
}

async function registerStudent(data) {
  // Role and status are fixed server-side; clients cannot choose them.
  const user = await createUser(data, { role: 'student', status: 'active' });
  return { user, token: signToken(user) };
}

async function login(email, password) {
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) throw ApiError.unauthorized('Invalid email or password');
  if (user.status === 'suspended') throw ApiError.forbidden('This account has been suspended. Contact your administrator.');
  if (user.status === 'pending') throw ApiError.forbidden('This account is awaiting approval.');
  user.lastLoginAt = new Date();
  await user.save();
  return { user, token: signToken(user) };
}

async function logout(userId) {
  // Invalidate every token issued so far for this user
  await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
}

module.exports = { createUser, registerStudent, login, logout };
