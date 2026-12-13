import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { useAuth } from '../state/AuthContext';
import { useToast } from '../state/ToastContext';

export default function Login() {
  const { login, isLoggedIn } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/account';
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isLoggedIn) return <Navigate to={from} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Passwords have at least 8 characters.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const customer = await login(form.email, form.password);
      notify(`Welcome back, ${customer.name.split(' ')[0]}`);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page page--narrow">
      <header className="page__head">
        <h1>Log in</h1>
        <p className="lead">Welcome back. Log in to check out faster and manage your details.</p>
      </header>
      <form onSubmit={submit} noValidate className="form">
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Field label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="current-password" />
        <button type="submit" className="btn btn--block" disabled={busy}>{busy ? 'Logging in' : 'Log in'}</button>
      </form>
      <p className="muted form__alt">
        New here? <Link to="/register" className="text-link">Create an account</Link>
      </p>
    </div>
  );
}
