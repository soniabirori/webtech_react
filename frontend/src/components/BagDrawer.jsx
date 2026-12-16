import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import { placeOrder } from '../api/scentApi';
import { validateAddress } from '../utils/formValidation';
import { money } from '../utils/format';
import Icon from './Icon';

// The shopping bag that slides in from the right, with the checkout form.
export default function BagDrawer({ bag, setBag, onClose }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const escape = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [onClose]);

  function changeQuantity(productId, amount) {
    setBag((current) => current
      .map((item) => (item.id === productId
        ? { ...item, quantity: Math.min(item.quantity + amount, item.stock, 10) }
        : item))
      .filter((item) => item.quantity > 0));
    setError('');
  }

  // POST /api/orders - saves the order and its items in the database
  async function checkout(event) {
    event.preventDefault();
    const addressError = validateAddress(address);
    if (addressError) {
      setError(addressError);
      return;
    }
    setPlacing(true);
    setError('');
    try {
      const order = await placeOrder({
        customerId: user.id,
        shippingAddress: address.trim(),
        items: bag.map((item) => ({ fragranceId: item.id, quantity: item.quantity })),
      });
      setBag([]);
      onClose();
      toast.success(`Order #${order.id} placed. Total ${money(order.total)}.`);
      navigate('/profile');
    } catch (orderError) {
      setError(Object.values(orderError.fieldErrors || {})[0] || orderError.message);
      setPlacing(false);
    }
  }

  const count = bag.reduce((total, item) => total + item.quantity, 0);
  const total = bag.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  return (
    <div className="overlay right" onClick={onClose}>
      <section className="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-head">
          <div>
            <span className="kicker">Your little collection</span>
            <h2 id="bag-title">Shopping bag ({count})</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag"><Icon name="close" /></button>
        </div>

        {bag.length ? (
          <>
            <ul className="bag-items">
              {bag.map((item) => (
                <li className="bag-item" key={item.id}>
                  <img src={item.image} alt="" />
                  <div>
                    <strong>{item.name}</strong>
                    <span className="muted small">{item.size} · {money(item.price)}</span>
                    <div className="qty" aria-label={`${item.name} quantity`}>
                      <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => changeQuantity(item.id, 1)}
                        disabled={item.quantity >= Math.min(item.stock, 10)} aria-label={`Add one ${item.name}`}>+</button>
                    </div>
                  </div>
                  <strong>{money(Number(item.price) * item.quantity)}</strong>
                </li>
              ))}
            </ul>
            <div className="bag-total"><span>Subtotal</span><span>{money(total)}</span></div>
            <p className="muted small">Free delivery in Kigali. Pay on delivery.</p>

            {!user ? (
              <div className="alert alert-info">
                <p>Sign in to place your order. Your bag will wait for you.</p>
                <Link className="btn btn-primary btn-block" to="/login" state={{ from: location.pathname }} onClick={onClose}>
                  Sign in to check out
                </Link>
              </div>
            ) : user.role === 'ADMIN' ? (
              <p className="alert alert-info">Admin accounts cannot place orders. Sign in as a customer to check out.</p>
            ) : (
              <form onSubmit={checkout} noValidate>
                <div className={`field${error ? ' has-error' : ''}`}>
                  <label htmlFor="shipping-address">Shipping address</label>
                  <textarea id="shipping-address" rows={2} value={address} placeholder="e.g. KG 11 Ave, Kigali"
                    onChange={(event) => { setAddress(event.target.value); setError(''); }} aria-invalid={Boolean(error)} />
                  {error ? <p className="field-error" role="alert">{error}</p> : null}
                </div>
                <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={placing}>
                  {placing ? 'Placing order…' : `Place order · ${money(total)}`}
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="empty">
            <p>Your bag is taking a quiet moment.</p>
            <Link className="btn btn-primary" to="/collection" onClick={onClose}>Explore the collection</Link>
          </div>
        )}
      </section>
    </div>
  );
}
