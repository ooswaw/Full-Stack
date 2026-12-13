import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import CandleArt from '../components/CandleArt';
import Field from '../components/Field';
import { ErrorState } from '../components/States';
import { formatPrice } from '../siteConfig';
import { useAuth } from '../state/AuthContext';
import { useProducts } from '../state/ProductsContext';
import { useToast } from '../state/ToastContext';

const EMPTY = { name: '', desc: '', price: '', tag: '', img: '' };

export default function Admin() {
  const { isLoggedIn, customer } = useAuth();
  const { items, status, error, refresh, createProduct, updateProduct, deleteProduct } = useProducts();
  const { notify } = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | product id
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  if (!isLoggedIn) return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  if (customer?.role !== 'admin') return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const openNew = () => {
    setForm(EMPTY);
    setErrors({});
    setFormError('');
    setEditing('new');
  };
  const openEdit = (p) => {
    setForm({ name: p.name, desc: p.desc, price: String(p.price), tag: p.tag || '', img: p.img || '' });
    setErrors({});
    setFormError('');
    setEditing(p.id);
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const price = Number(form.price);
    if (form.name.trim().length < 2) next.name = 'Name needs at least 2 characters.';
    if (form.desc.trim().length < 3) next.desc = 'Description needs at least 3 characters.';
    if (form.price === '' || Number.isNaN(price) || price < 0) next.price = 'Enter a price of 0 or more.';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    const dto = { name: form.name.trim(), desc: form.desc.trim(), price, tag: form.tag.trim().toLowerCase(), img: form.img.trim() };
    if (editing === 'new') {
      // empty optional fields are omitted on create so the API stores null
      if (!dto.tag) delete dto.tag;
      if (!dto.img) delete dto.img;
    }

    setBusy(true);
    try {
      if (editing === 'new') {
        await createProduct(dto);
        notify(`${dto.name} added to the shop`);
      } else {
        await updateProduct(editing, dto);
        notify(`${dto.name} updated`);
      }
      setEditing(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async (p) => {
    try {
      await deleteProduct(p.id);
      notify(`${p.name} removed from the shop`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container page">
      <header className="page__head page__head--row">
        <div>
          <h1>Manage products</h1>
          <p className="lead">Add, edit or remove candles. Changes go straight to the shop database.</p>
        </div>
        {editing === null && <button type="button" className="btn" onClick={openNew}>Add a candle</button>}
      </header>

      {editing !== null && (
        <form className="admin-form form" onSubmit={submit} noValidate>
          <h2>{editing === 'new' ? 'New candle' : 'Edit candle'}</h2>
          {formError && <p className="alert" role="alert">{formError}</p>}
          <div className="admin-form__grid">
            <Field label="Name" value={form.name} onChange={set('name')} error={errors.name} />
            <Field label="Price" type="number" min="0" step="any" inputMode="decimal" value={form.price} onChange={set('price')} error={errors.price} />
            <Field label="Scent tag" value={form.tag} onChange={set('tag')} hint="For example vanilla, floral or woody." list="tag-options" />
            <Field label="Image URL" type="url" value={form.img} onChange={set('img')} hint="Optional. A candle illustration shows if it's empty." />
          </div>
          <datalist id="tag-options">
            {[...new Set(items.map((p) => p.tag).filter(Boolean))].map((t) => <option key={t} value={t} />)}
          </datalist>
          <Field label="Description" multiline rows={3} value={form.desc} onChange={set('desc')} error={errors.desc} />
          <div className="form__actions">
            <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving' : editing === 'new' ? 'Add candle' : 'Save changes'}</button>
            <button type="button" className="btn btn--outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      {status === 'error' ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th scope="col">Candle</th><th scope="col">Scent</th><th scope="col" className="num">Price</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {status !== 'ready' && <tr><td colSpan={4} className="muted">Loading candles</td></tr>}
              {status === 'ready' && items.length === 0 && <tr><td colSpan={4} className="muted">No candles yet. Add the first one.</td></tr>}
              {items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table__name">
                      <span className="table__thumb"><CandleArt tag={p.tag} /></span>
                      <div>
                        <Link to={`/candles/${p.id}`}>{p.name}</Link>
                        <p className="muted clamp-1">{p.desc}</p>
                      </div>
                    </div>
                  </td>
                  <td>{p.tag ? <span className="chip">{p.tag}</span> : <span className="muted">None</span>}</td>
                  <td className="num">{formatPrice(p.price)}</td>
                  <td className="table__actions">
                    {deleting === p.id ? (
                      <>
                        <button type="button" className="btn btn--small btn--danger" onClick={() => confirmDelete(p)}>Confirm delete</button>
                        <button type="button" className="btn btn--small btn--outline" onClick={() => setDeleting(null)}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="btn btn--small btn--outline" onClick={() => openEdit(p)}>Edit</button>
                        <button type="button" className="btn btn--small btn--outline" onClick={() => setDeleting(p.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
