import { useCallback, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import { getCustomerOrders, updateCustomer, updateOrderStatus } from '../api/scentApi';
import { useApiData } from '../hooks/useApiData';
import { hasErrors, validateProfile } from '../utils/formValidation';
import { money, shortDate } from '../utils/format';
import FormField from '../components/FormField';
import LoadState from '../components/LoadState';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import AccessibilityPanel from '../components/AccessibilityPanel';

export default function Profile() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="narrow">
        <div className="card">
          <span className="kicker">Your little corner</span>
          <h1>Keep your scent stories close</h1>
          <p className="muted">Sign in or make an account to see your Scent Stories profile and orders.</p>
          <div className="form-actions">
            <Link className="btn btn-outline" to="/register">Create an account</Link>
            <Link className="btn btn-primary" to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    );
  }
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;

  // key: re-create the page if a different account signs in
  return <CustomerProfile key={user.id} />;
}

function CustomerProfile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, email: user.email });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toCancel, setToCancel] = useState(null);

  const loadOrders = useCallback(() => getCustomerOrders(user.id), [user.id]);
  const { data: orders, loading, error, reload } = useApiData(loadOrders, []);

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function startEditing() {
    setForm({ firstName: user.firstName, lastName: user.lastName, email: user.email });
    setErrors({});
    setEditing(true);
  }

  // PUT /api/customers/{id}
  async function handleSave(event) {
    event.preventDefault();
    const found = validateProfile(form);
    setErrors(found);
    if (hasErrors(found)) return;

    setSaving(true);
    try {
      const saved = await updateCustomer(user.id, form);
      updateUser(saved);
      setEditing(false);
      toast.success('Your profile was updated.');
    } catch (saveError) {
      setErrors(saveError.fieldErrors || {});
      toast.error(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  // PUT /api/orders/{id}/status  { status: 'CANCELLED' }
  async function cancelOrder() {
    try {
      await updateOrderStatus(toCancel.id, 'CANCELLED');
      toast.success(`Order #${toCancel.id} was cancelled.`);
      setToCancel(null);
      reload();
    } catch (cancelError) {
      toast.error(cancelError.message);
      setToCancel(null);
    }
  }

  return (
    <div className="narrow">
      <div className="page-head">
        <span className="kicker">Your account</span>
        <h1>Profile &amp; orders</h1>
        <p>Your details, your display settings and every order you have placed.</p>
      </div>

      <section className="card profile-card" aria-label="Your details">
        <div className="avatar avatar-lg" aria-hidden="true">{initials}</div>
        {editing ? (
          <form onSubmit={handleSave} noValidate>
            <div className="grid-2">
              <FormField label="First name" htmlFor="p-first" error={errors.firstName}>
                <input id="p-first" name="firstName" value={form.firstName} onChange={handleChange} autoComplete="given-name" />
              </FormField>
              <FormField label="Last name" htmlFor="p-last" error={errors.lastName}>
                <input id="p-last" name="lastName" value={form.lastName} onChange={handleChange} autoComplete="family-name" />
              </FormField>
            </div>
            <FormField label="Email" htmlFor="p-email" error={errors.email}>
              <input id="p-email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
            </FormField>
            <div className="form-actions">
              <button className="btn btn-light" type="button" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-details">
              <h2>{user.firstName} {user.lastName}</h2>
              <p className="muted">{user.email}</p>
              <span className="pill pill-brand">Scent lover since {new Date(user.createdAt).getFullYear()}</span>
            </div>
            <button className="btn btn-outline btn-sm" type="button" onClick={startEditing}>Edit profile</button>
          </>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <div>
            <h2>Display &amp; accessibility</h2>
            <p className="muted">Pick a theme and a comfortable text size. It is saved on this device.</p>
          </div>
        </div>
        <AccessibilityPanel />
      </section>

      <section className="section">
        <div className="section-head">
          <div><span className="kicker">Order history</span><h2>Your orders</h2></div>
          <Link className="btn btn-outline" to="/collection">Find a new favourite</Link>
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} label="Loading your orders…">
          {orders.length ? (
            <ul className="order-list">
              {orders.map((order) => (
                <li className="order-row" key={order.id}>
                  <div className="order-row-head">
                    <div>
                      <strong>Order #{order.id}</strong>
                      <span className="muted small">{shortDate(order.createdAt)} · {order.shippingAddress}</span>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <ul className="order-lines">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        <span>{item.quantity} × {item.fragrance.name}</span>
                        <span>{money(Number(item.unitPrice) * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="order-row-foot">
                    <strong>Total {money(order.total)}</strong>
                    {['PENDING', 'CONFIRMED'].includes(order.status) ? (
                      <button className="btn btn-danger-outline btn-sm" type="button" onClick={() => setToCancel(order)}>
                        Cancel order
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">No orders yet. Add a fragrance to your bag and check out to see it here.</div>
          )}
        </LoadState>
      </section>

      {toCancel ? (
        <ConfirmDialog
          title={`Cancel order #${toCancel.id}?`}
          message="The bottles go back on the shelf and this order cannot be re-opened."
          confirmText="Cancel order"
          onConfirm={cancelOrder}
          onCancel={() => setToCancel(null)}
        />
      ) : null}
    </div>
  );
}
