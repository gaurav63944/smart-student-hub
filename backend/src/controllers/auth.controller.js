const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

exports.register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerStudent(req.body);
  res.status(201).json({ success: true, token, user });
});

exports.login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body.email, req.body.password);
  res.json({ success: true, token, user });
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  res.json({ success: true, message: 'Logged out' });
});

exports.me = (req, res) => res.json({ success: true, user: req.user });
