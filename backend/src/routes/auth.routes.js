const express = require('express');
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');
const { validate, registerSchema, loginSchema } = require('../validators/auth.validators');

module.exports = function authRoutes(limiter) {
  const router = express.Router();
  router.post('/register', limiter, validate(registerSchema), ctrl.register);
  router.post('/login', limiter, validate(loginSchema), ctrl.login);
  router.post('/logout', authenticate, ctrl.logout);
  router.get('/me', authenticate, ctrl.me);
  return router;
};
