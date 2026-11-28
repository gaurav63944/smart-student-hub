const { z } = require('zod');
const ApiError = require('../utils/ApiError');

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/[0-9]/, 'Password must include a number');

const email = z.string({ required_error: 'Email is required' }).trim().toLowerCase().email('Enter a valid email address').max(254);
const optionalText = (max) => z.string().trim().max(max).optional().transform((v) => v || '');

// Public registration: .strict() rejects unknown keys, so a "role" field is refused outright.
const registerSchema = z
  .object({
    fullName: z.string({ required_error: 'Full name is required' }).trim().min(2, 'Full name must be at least 2 characters').max(100),
    email,
    password,
    institutionId: optionalText(50),
    department: optionalText(100),
    idNumber: optionalText(50),
  })
  .strict();

const loginSchema = z
  .object({ email, password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required').max(200) })
  .strict();

const adminCreateUserSchema = z
  .object({
    fullName: registerSchema.shape.fullName,
    email,
    password,
    role: z.enum(['student', 'faculty', 'admin', 'management']),
    institutionId: optionalText(50),
    department: optionalText(100),
    idNumber: optionalText(50),
  })
  .strict();

const statusSchema = z.object({ status: z.enum(['active', 'pending', 'suspended']) }).strict();

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message }));
      return next(ApiError.badRequest(details[0].message, details));
    }
    req.body = result.data;
    next();
  };
}

module.exports = { registerSchema, loginSchema, adminCreateUserSchema, statusSchema, validate };
