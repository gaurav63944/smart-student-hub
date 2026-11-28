const mongoose = require('mongoose');

const ROLES = ['student', 'faculty', 'admin', 'management'];
const STATUSES = ['active', 'pending', 'suspended'];

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true, default: 'student', index: true },
    profileImage: { type: String, default: '' },
    institutionId: { type: String, trim: true, default: '', index: true },
    department: { type: String, trim: true, default: '', maxlength: 100 },
    // Student enrolment number or faculty employee ID, depending on role
    idNumber: { type: String, trim: true, default: undefined, maxlength: 50 },
    status: { type: String, enum: STATUSES, default: 'active', index: true },
    // Bumped on logout / password change; tokens carrying an older value are rejected.
    tokenVersion: { type: Number, default: 0, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// One ID number per institution (only enforced when an ID is present)
userSchema.index(
  { institutionId: 1, idNumber: 1 },
  { unique: true, partialFilterExpression: { idNumber: { $type: 'string' } } }
);

userSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    delete ret.tokenVersion;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
module.exports.STATUSES = STATUSES;
