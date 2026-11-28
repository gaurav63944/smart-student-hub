const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

exports.createUser = asyncHandler(async (req, res) => {
  const { role, ...rest } = req.body;
  const user = await authService.createUser(rest, { role, status: 'active' });
  res.status(201).json({ success: true, user });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = {};
  if (['student', 'faculty', 'admin', 'management'].includes(req.query.role)) filter.role = req.query.role;
  if (['active', 'pending', 'suspended'].includes(req.query.status)) filter.status = req.query.status;
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    const safe = req.query.q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ fullName: new RegExp(safe, 'i') }, { email: new RegExp(safe, 'i') }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, users, page, limit, total });
});

exports.setStatus = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw ApiError.badRequest('You cannot change your own account status');
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, ...(req.body.status === 'suspended' ? { $inc: { tokenVersion: 1 } } : {}) },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, user });
});
