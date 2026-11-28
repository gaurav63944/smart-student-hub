import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import PasswordField from '../../components/ui/PasswordField';
import { useAuth } from '../../context/AuthContext';
import { homeFor } from '../../utils/roles';
import { validateLogin } from '../../utils/validators';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setServerError('');
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const user = await login({ email: values.email.trim(), password: values.password });
      const from = location.state?.from;
      navigate(from && from.startsWith(homeFor(user.role)) ? from : homeFor(user.role), { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-xl border border-ink-100 bg-white p-6">
        <h1 className="text-2xl font-bold">Log in</h1>
        {serverError && <p role="alert" className="mt-4 rounded-lg bg-bad-100 px-3 py-2 text-sm text-bad-600">{serverError}</p>}
        <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
          <TextField id="email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
          <PasswordField id="password" label="Password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
          <Button type="submit" loading={loading} className="w-full">Log in</Button>
        </form>
        <p className="mt-5 text-sm text-ink-500">
          New here? <Link to="/register" className="font-semibold text-ink-700 underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
