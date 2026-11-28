const router = require('express').Router();
const ctrl = require('../controllers/adminUsers.controller');
const { authenticate, authorize } = require('../middleware/auth');
const { validate, adminCreateUserSchema, statusSchema } = require('../validators/auth.validators');

router.use(authenticate, authorize('admin'));
router.get('/users', ctrl.listUsers);
router.post('/users', validate(adminCreateUserSchema), ctrl.createUser);
router.patch('/users/:id/status', validate(statusSchema), ctrl.setStatus);

module.exports = router;
