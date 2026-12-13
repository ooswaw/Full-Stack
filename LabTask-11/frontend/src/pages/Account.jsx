import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { useAuth } from '../state/AuthContext';
import { useToast } from '../state/ToastContext';

export default function Account() {
  const { customer, isLoggedIn, updateProfile, deleteAccount, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!isLoggedIn) return <Navigate to="/login" state={{ from: '/account' }} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name (at least 2 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      notify('Your details are saved');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    try {
      await deleteAccount();
      notify('Your account has been deleted');
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err.message);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="container page page--narrow">
      <header className="page__head">
        <h1>Hello, {customer.name.split(' ')[0]}</h1>
        <p className="lead">Update the details we use for your orders.</p>
      </header>

      <form onSubmit={save} noValidate className="form">
        {formError && <p className="alert" role="alert">{formError}</p>}
        <Field label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Field label="Phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        <Field label="Delivery address" multiline rows={3} value={form.address} onChange={set('address')} autoComplete="street-address" />
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving' : 'Save changes'}</button>
      </form>

      <div className="account-links">
        {customer.role === 'admin' && <Link to="/admin" className="text-link">Manage products</Link>}
        <button type="button" className="text-link" onClick={() => { logout(); navigate('/'); }}>Log out</button>
      </div>

      <section className="danger">
        <h2>Delete account</h2>
        <p className="muted">This removes your account permanently. It can't be undone.</p>
        {confirmDelete ? (
          <div className="danger__confirm">
            <button type="button" className="btn btn--danger" onClick={remove}>Yes, delete my account</button>
            <button type="button" className="btn btn--outline" onClick={() => setConfirmDelete(false)}>Keep my account</button>
          </div>
        ) : (
          <button type="button" className="btn btn--outline" onClick={() => setConfirmDelete(true)}>Delete account</button>
        )}
      </section>
    </div>
  );
}
