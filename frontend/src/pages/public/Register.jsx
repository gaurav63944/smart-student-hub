import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import PasswordField from '../../components/ui/PasswordField';
import { useAuth } from '../../context/AuthContext';
import { homeFor } from '../../utils/roles';
import { validateRegister } from '../../utils/validators';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirmPassword: '', institutionId: '', department: '', idNumber: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = values;
      const user = await register({ ...payload, fullName: payload.fullName.trim(), email: payload.email.trim() });
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      // Show field-level messages from the server when present (e.g. duplicate email)
      if (err.status === 409) setErrors({ email: 'An account with this email already exists' });
      else if (err.details?.length) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      else setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-xl border border-ink-100 bg-white p-6">
        <h1 className="text-2xl font-bold">Create your student account</h1>
        <p className="mt-1 text-sm text-ink-500">Faculty and administrator accounts are created by your institution.</p>
        {serverError && <p role="alert" className="mt-4 rounded-lg bg-bad-100 px-3 py-2 text-sm text-bad-600">{serverError}</p>}
        <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
          <TextField id="fullName" label="Full name" autoComplete="name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
          <TextField id="email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="institutionId" label="Institution code" value={values.institutionId} onChange={set('institutionId')} error={errors.institutionId} hint="Optional" />
            <TextField id="idNumber" label="Enrolment number" value={values.idNumber} onChange={set('idNumber')} error={errors.idNumber} hint="Optional" />
          </div>
          <TextField id="department" label="Department" value={values.department} onChange={set('department')} error={errors.department} hint="Optional" />
          <PasswordField id="password" label="Password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} />
          <PasswordField id="confirmPassword" label="Confirm password" autoComplete="new-password" value={values.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} />
          <p className="text-xs text-ink-500">Use at least 8 characters with a letter and a number.</p>
          <Button type="submit" loading={loading} className="w-full">Create account</Button>
        </form>
        <p className="mt-5 text-sm text-ink-500">
          Already registered? <Link to="/login" className="font-semibold text-ink-700 underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
