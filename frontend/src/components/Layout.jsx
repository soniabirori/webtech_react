import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useToast } from '../context/toastContext';
import AccessibilityPanel from './AccessibilityPanel';
import BagDrawer from './BagDrawer';
import Icon from './Icon';

const CURRENT_YEAR = new Date().getFullYear();

const shopLinks = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/collection', label: 'The collection', icon: 'bottle' },
  { to: '/scent-finder', label: 'Find your scent', icon: 'sparkle' },
  { to: '/journal', label: 'Our stories', icon: 'book' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Collapsible left menu (remembered); on phones it slides in over the page.
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('scent_sidebar') === 'collapsed');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const a11yRef = useRef(null);

  // Shopping bag (kept in memory while the page is open)
  const [bag, setBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('scent_sidebar', collapsed ? 'collapsed' : 'open');
  }, [collapsed]);

  // close the phone menu and the display pop-up when the page changes
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMobileOpen(false);
    setA11yOpen(false);
  }

  // close the display pop-up on outside click or Escape
  useEffect(() => {
    if (!a11yOpen) return undefined;
    const close = (event) => {
      if (a11yRef.current && !a11yRef.current.contains(event.target)) setA11yOpen(false);
    };
    const escape = (event) => event.key === 'Escape' && setA11yOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [a11yOpen]);

  function addToBag(product) {
    const inBag = bag.find((item) => item.id === product.id)?.quantity || 0;
    // you cannot put more bottles in the bag than the shop has in stock (max 10 per order line)
    if (inBag >= Math.min(product.stock, 10)) {
      toast.error(product.stock === 0
        ? `${product.name} is sold out.`
        : `You can add at most ${Math.min(product.stock, 10)} of ${product.name}.`);
      return;
    }
    setBag((current) => (inBag
      ? current.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...current, { ...product, quantity: 1 }]));
    setBagOpen(true);
  }

  function handleLogout() {
    logout();
    toast.success('You are signed out.');
    navigate('/');
  }

  function search(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q')?.toString().trim();
    navigate(value ? `/collection?search=${encodeURIComponent(value)}` : '/collection');
  }

  const isAdmin = user?.role === 'ADMIN';
  const bagCount = bag.reduce((count, item) => count + item.quantity, 0);
  const accountLinks = !user ? [] : isAdmin
    ? [{ to: '/admin/dashboard', label: 'Dashboard', icon: 'shield' }]
    : [{ to: '/profile', label: 'Profile & orders', icon: 'user' }];

  return (
    <div className={`shell${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}`}>
      <a href="#main" className="skip-link">Skip to content</a>

      <aside className="sidebar" aria-label="Main menu">
        <div className="sidebar-top">
          <Link to="/" className="brand" aria-label="Scent Stories home">
            <span className="brand-mark">S</span>
            <span className="brand-text">Scent<span className="brand-accent">Stories</span></span>
          </Link>
          <button type="button" className="icon-btn collapse-btn" onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'} aria-expanded={!collapsed}>
            <Icon name="chevron" />
          </button>
          <button type="button" className="icon-btn close-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <nav className="nav">
          {shopLinks.map((link) => <SideLink key={link.to} {...link} />)}
          {accountLinks.length ? <div className="nav-label">{isAdmin ? 'Studio' : 'Your account'}</div> : null}
          {accountLinks.map((link) => <SideLink key={link.to} {...link} />)}
        </nav>

        <div className="sidebar-bottom">
          {user ? (
            <div className="me">
              <span className="avatar" aria-hidden="true">{user.firstName?.[0]?.toUpperCase()}</span>
              <span className="me-name">
                <strong>{user.firstName} {user.lastName}</strong>
                <span>{isAdmin ? 'Admin' : 'Customer'}</span>
              </span>
              <button type="button" className="icon-btn" onClick={handleLogout} aria-label="Sign out" title="Sign out">
                <Icon name="logout" />
              </button>
            </div>
          ) : (
            <div className="guest-actions">
              <Link to="/login" className="btn btn-light btn-block">Sign in</Link>
              <Link to="/register" className="btn btn-link btn-sm">Create an account</Link>
            </div>
          )}
        </div>
      </aside>

      <div className="backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />

      <div className="main-col">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>

          <form className="top-search" role="search" onSubmit={search}>
            <Icon name="search" size={18} />
            <input name="q" type="search" placeholder="Search fragrances or notes, e.g. amber…" aria-label="Search fragrances" />
          </form>

          <div className="topbar-actions">
            <div className="popover-wrap" ref={a11yRef}>
              <button type="button" className="icon-btn a11y-btn" aria-haspopup="dialog" aria-expanded={a11yOpen}
                onClick={() => setA11yOpen(!a11yOpen)} title="Display settings">
                <span aria-hidden="true">Aa</span>
                <span className="sr-only">Display settings</span>
              </button>
              {a11yOpen ? (
                <div className="popover" role="dialog" aria-label="Display settings">
                  <AccessibilityPanel />
                </div>
              ) : null}
            </div>
            <button type="button" className="btn btn-primary bag-btn" onClick={() => setBagOpen(true)}
              aria-label={`Open shopping bag, ${bagCount} items`}>
              <Icon name="bag" size={18} /><span>Bag</span><span className="bag-count">{bagCount}</span>
            </button>
            {!user ? <Link to="/login" className="btn btn-light hide-sm">Sign in</Link> : null}
          </div>
        </header>

        <main id="main" className="content" tabIndex={-1}>
          <Outlet context={{ addToBag }} />
        </main>

        <footer className="footer">
          <span>© {CURRENT_YEAR} Scent Stories</span>
          <span>Small moments. Lasting notes.</span>
        </footer>
      </div>

      {bagOpen ? <BagDrawer bag={bag} setBag={setBag} onClose={() => setBagOpen(false)} /> : null}
    </div>
  );
}

function SideLink({ to, label, icon, end }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} title={label}>
      <Icon name={icon} />
      <span className="nav-text">{label}</span>
    </NavLink>
  );
}
