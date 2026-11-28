const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(v) {
  if (!v?.trim()) return 'Email is required';
  if (!EMAIL.test(v.trim())) return 'Enter a valid email address';
  return '';
}

export function validatePassword(v) {
  if (!v) return 'Password is required';
  if (v.length < 8) return 'Password must be at least 8 characters';
  if (v.length > 72) return 'Password must be at most 72 characters';
  if (!/[A-Za-z]/.test(v)) return 'Password must include a letter';
  if (!/[0-9]/.test(v)) return 'Password must include a number';
  return '';
}

export function validateFullName(v) {
  const t = v?.trim() || '';
  if (!t) return 'Full name is required';
  if (t.length < 2) return 'Full name must be at least 2 characters';
  return '';
}

export function validateLogin({ email, password }) {
  const errors = {};
  const e = validateEmail(email);
  if (e) errors.email = e;
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ fullName, email, password, confirmPassword }) {
  const errors = {};
  const n = validateFullName(fullName);
  if (n) errors.fullName = n;
  const e = validateEmail(email);
  if (e) errors.email = e;
  const p = validatePassword(password);
  if (p) errors.password = p;
  if (!errors.password && password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateNewUser(values) {
  const errors = validateRegister({ ...values, confirmPassword: values.password });
  if (!values.role) errors.role = 'Choose a role';
  return errors;
}
