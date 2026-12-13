import { useState } from 'react';
import Field from '../components/Field';
import { SITE } from '../siteConfig';
import { useAuth } from '../state/AuthContext';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const { customer } = useAuth();
  const [form, setForm] = useState({ name: customer?.name || '', email: customer?.email || '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name.';
    if (!EMAIL.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) next.message = 'Write at least a sentence so we can help.';
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  };

  return (
    <div className="container page">
      <header className="page__head">
        <h1>Contact us</h1>
        <p className="lead">Questions about a scent, an order or a gift? Send us a message.</p>
      </header>

      <div className="contact">
        {sent ? (
          <div className="state state--ok" role="status">
            <h3>Message sent</h3>
            <p>Thanks, {form.name.split(' ')[0]}. We'll reply to {form.email} as soon as we can.</p>
            <button type="button" className="btn btn--outline" onClick={() => { setSent(false); setForm((f) => ({ ...f, message: '' })); }}>
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="form">
            <Field label="Your name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
            <Field label="Message" multiline rows={6} value={form.message} onChange={set('message')} error={errors.message} />
            <button type="submit" className="btn">Send message</button>
          </form>
        )}

        <aside className="info">
          <h2>Visit or write</h2>
          <dl>
            <dt>Email</dt><dd>{SITE.email}</dd>
            <dt>Phone</dt><dd>{SITE.phone}</dd>
            <dt>Address</dt><dd>{SITE.address}</dd>
            <dt>Opening hours</dt><dd>{SITE.hours}</dd>
          </dl>
        </aside>
      </div>
    </div>
  );
}
