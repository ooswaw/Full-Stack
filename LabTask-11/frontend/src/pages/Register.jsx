import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { useAuth } from '../state/AuthContext';
import { useToast } from '../state/ToastContext';

export default function Register() {
  const { register, isLoggedIn } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isLoggedIn) return <Navigate to="/account" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    // Optional fields are left out when empty so the API stores them as null.
    const dto = { name: form.name.trim(), email: form.email.trim(), password: form.password };
    if (form.phone.trim()) dto.phone = form.phone.trim();
    if (form.address.trim()) dto.address = form.address.trim();

    setBusy(true);
    try {
      const customer = await register(dto);
      notify(`Account created. Welcome, ${customer.name.split(' ')[0]}`);
      navigate('/account', { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page page--narrow">
      <header className="page__head">
        <h1>Create an account</h1>
        <p className="lead">Save your delivery details so checkout takes seconds.</p>
      </header>
      <form onSubmit={submit} noValidate className="form">
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Field label="Password" type="password" value={form.password} onChange={set('password')} error={errors.password} hint="At least 8 characters." autoComplete="new-password" />
        <Field label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        <Field label="Delivery address (optional)" multiline rows={3} value={form.address} onChange={set('address')} autoComplete="street-address" />
        <button type="submit" className="btn btn--block" disabled={busy}>{busy ? 'Creating account' : 'Create account'}</button>
      </form>
      <p className="muted form__alt">
        Already registered? <Link to="/login" className="text-link">Log in</Link>
      </p>
    </div>
  );
}
