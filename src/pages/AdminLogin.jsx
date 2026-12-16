import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../data/demoAdmin';
import FormField from '../components/FormField';
import Icon from '../components/Icon';

export default function AdminLogin() {
  const { user, adminLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user?.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter the admin email and password.');
      return;
    }
    setBusy(true);
    try {
      await adminLogin(email, password);
      toast.success('Signed in to the studio.');
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <span className="kicker"><Icon name="shield" size={14} /> The studio door</span>
        <h1>Admin sign-in</h1>
        <p className="muted">Manage fragrances, scent families, orders and customers.</p>
        <div className="alert alert-info">
          Sample admin (created by the backend on first start):<br />
          <strong>{DEMO_ADMIN_EMAIL}</strong> / <strong>{DEMO_ADMIN_PASSWORD}</strong>
        </div>
        {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
        <FormField label="Admin email" htmlFor="admin-email">
          <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@scentstories.com" required />
        </FormField>
        <FormField label="Password" htmlFor="admin-password">
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter admin password" required />
        </FormField>
        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Open dashboard'}
        </button>
        <p className="auth-switch">Shopping with us? <Link to="/login">Customer sign-in</Link></p>
      </form>
    </div>
  );
}
