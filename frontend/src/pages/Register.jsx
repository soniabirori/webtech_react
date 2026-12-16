import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '../utils/formValidation';
import FormField from '../components/FormField';
import Icon from '../components/Icon';

const benefits = [
  { icon: 'bag', title: 'Order in a few clicks', text: 'Fill your bag and check out with just your address.' },
  { icon: 'truck', title: 'Follow every delivery', text: 'See each order move from pending to delivered.' },
  { icon: 'heart', title: 'Make it comfortable', text: 'Light, dark or high-contrast display and bigger text.' },
];

export default function Register() {
  const { user, isAuthenticated, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) return <Navigate to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/profile'} replace />;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (!isValidEmail(form.email.trim())) {
      setError('Enter a complete email address, like name@example.com.');
      return;
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Your password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    setBusy(true);
    try {
      const account = await register(form);
      toast.success(`Account created. Welcome, ${account.firstName}!`);
      navigate('/profile', { replace: true });
    } catch (registrationError) {
      setError(registrationError.message);
      setFieldErrors(registrationError.fieldErrors || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="register">
      <div className="benefits">
        <span className="kicker">Join Scent Stories</span>
        <h1>A little space, just for you</h1>
        <p className="lead">Create a free account to order fragrances and follow your deliveries.</p>
        <ul>
          {benefits.map((benefit) => (
            <li key={benefit.title}>
              <Icon name={benefit.icon} />
              <div><strong>{benefit.title}</strong><span>{benefit.text}</span></div>
            </li>
          ))}
        </ul>
      </div>

      <form className="card auth-card" onSubmit={handleSubmit} noValidate>
        <h2>Create your account</h2>
        {error ? (
          <div className="alert alert-error" role="alert">
            {error}
            {Object.keys(fieldErrors).length ? <ul>{Object.values(fieldErrors).map((message) => <li key={message}>{message}</li>)}</ul> : null}
          </div>
        ) : null}
        <div className="grid-2">
          <FormField label="First name" htmlFor="firstName" error={fieldErrors.firstName}>
            <input id="firstName" name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} required />
          </FormField>
          <FormField label="Last name" htmlFor="lastName" error={fieldErrors.lastName}>
            <input id="lastName" name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} required />
          </FormField>
        </div>
        <FormField label="Email address" htmlFor="email" error={fieldErrors.email}>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
        </FormField>
        <FormField label="Password" htmlFor="password" error={fieldErrors.password} hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
          <input id="password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} minLength={MIN_PASSWORD_LENGTH} required />
        </FormField>
        <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
