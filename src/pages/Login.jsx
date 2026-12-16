import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import { isValidEmail } from '../utils/formValidation';
import FormField from '../components/FormField';

export default function Login() {
  const { user, isAuthenticated, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) return <Navigate to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/profile'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError('Enter your email address.');
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setError('Enter a complete email address, like name@example.com.');
      return;
    }
    if (!password) {
      setError('Enter your password to continue.');
      return;
    }
    setBusy(true);
    try {
      const account = await login(normalizedEmail, password);
      toast.success(`Welcome back, ${account.firstName}.`);
      navigate(account.role === 'ADMIN' ? '/admin/dashboard' : location.state?.from || '/profile', { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <span className="kicker">Lovely to see you again</span>
        <h1>Sign in</h1>
        <p className="muted">Sign in to place orders and keep track of your scent stories.</p>
        {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
        <FormField label="Email address" htmlFor="email">
          <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
        </FormField>
        <FormField label="Password" htmlFor="password">
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" required />
        </FormField>
        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p>
        <p className="auth-switch">Admin? <Link to="/admin/login">Admin sign-in</Link></p>
      </form>
    </div>
  );
}
