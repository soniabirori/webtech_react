import { useEffect, useState } from 'react';
import { AuthContext } from './authContext';
import { loginAccount, registerAccount } from '../api/scentApi';

const STORAGE_KEY = 'scent_stories_account';

// The signed-in account is remembered in localStorage so a page refresh keeps you signed in.
function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    // ignore accounts saved by the old browser-only version (they have no database id)
    if (!saved || typeof saved.id !== 'number' || !['CUSTOMER', 'ADMIN'].includes(saved.role)) return null;
    return saved;
  } catch (error) {
    console.error('Could not read the saved Scent Stories account.', error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.error('Could not save the Scent Stories account in this browser.', error);
    }
  }, [user]);

  // POST /api/auth/login - the backend checks the password against the stored hash
  async function login(email, password) {
    const account = await loginAccount(email.trim(), password);
    setUser(account);
    return account;
  }

  async function adminLogin(email, password) {
    const account = await loginAccount(email.trim(), password);
    if (account.role !== 'ADMIN') {
      throw new Error('This account does not have admin access. Use the customer sign-in instead.');
    }
    setUser(account);
    return account;
  }

  // POST /api/auth/register - creates a row in the customers table
  async function register(form) {
    const account = await registerAccount({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    setUser(account);
    return account;
  }

  // after the profile is edited, keep the stored copy in step
  function updateUser(account) {
    setUser(account);
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: Boolean(user), isAdmin: user?.role === 'ADMIN', login, adminLogin, register, updateUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
