import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { logOut } from '../services/firebase';
import { BookOpen, LayoutDashboard, MessageSquare, Settings, LogOut, X, Menu } from 'lucide-react';

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { to: '/lessons', label: 'Lessons', icon: <BookOpen size={16} /> },
    { to: '/conversation', label: 'AI Chat', icon: <MessageSquare size={16} /> },
    { to: '/settings', label: 'Settings', icon: <Settings size={16} /> },
  ];

  const isActive = (to) => to === '/' ? path === '/' : path.startsWith(to);

  const go = (to) => { navigate(to); setMobileOpen(false); };

  return (
    <>
      <nav className="navbar" role="navigation" aria-label="Main navigation">
        <div className="navbar-inner">
          <div
            className="navbar-brand"
            onClick={() => navigate('/')}
            id="nav-brand"
            aria-label="WordPower Home"
          >
            <div className="navbar-logo" aria-hidden="true">📚</div>
            WordPower
          </div>

          <div className="navbar-links" role="menubar">
            {links.map(l => (
              <button
                key={l.to}
                className={`nav-link ${isActive(l.to) ? 'active' : ''}`}
                onClick={() => navigate(l.to)}
                id={`nav-${l.label.toLowerCase().replace(' ', '-')}`}
                role="menuitem"
                aria-current={isActive(l.to) ? 'page' : undefined}
              >
                {l.icon} {l.label}
              </button>
            ))}
          </div>

          <div className="nav-right">
            {user?.photoURL && (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User avatar'}
                className="nav-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <button
              className="btn-icon"
              onClick={logOut}
              title="Sign Out"
              id="nav-signout"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
            <button
              className="hamburger"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              id="nav-hamburger"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      <div
        className={`mobile-nav ${mobileOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <button
          className="btn-icon mobile-nav-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          id="mobile-nav-close"
        >
          <X size={20} />
        </button>
        <div className="navbar-brand" style={{ marginBottom: 32 }}>
          <div className="navbar-logo">📚</div>
          WordPower
        </div>
        {links.map(l => (
          <button
            key={l.to}
            className={`nav-link ${isActive(l.to) ? 'active' : ''}`}
            onClick={() => go(l.to)}
            id={`mobile-nav-${l.label.toLowerCase().replace(' ', '-')}`}
          >
            {l.icon} {l.label}
          </button>
        ))}
        <button
          className="btn btn-secondary btn-sm"
          style={{ marginTop: 20 }}
          onClick={logOut}
          id="mobile-nav-signout"
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </>
  );
}
