import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import NotificationCenter from './NotificationCenter';
import {
  MoonIcon, SunIcon, HomeIcon, BarChartIcon, BuildingIcon, TargetIcon,
  ClipboardIcon, CalendarIcon, BriefcaseIcon, SettingsIcon, CrownIcon,
  UsersIcon, UserCheckIcon, ActivityIcon, CheckCircleIcon, ReceiptIcon,
  BellIcon, LogInIcon, LogOutIcon, DumbbellIcon, UserIcon, ChevronDownIcon,
  MenuIcon, XIcon,
} from './Icons';

/* ── Animated Theme Toggle ─────────────────────────────────────────── */
const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <span className="theme-toggle-bg">
        <MoonIcon size={10} />
        <SunIcon size={10} />
      </span>
      <span className="theme-toggle-thumb">
        {isDark ? <MoonIcon size={12} /> : <SunIcon size={12} />}
      </span>
    </button>
  );
};

/* ── Dropdown ──────────────────────────────────────────────────────── */
const Dropdown = ({ label, icon, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="nav-dropdown" ref={ref}>
      <button
        className={`nav-link${open ? ' active' : ''}`}
        onClick={() => setOpen(p => !p)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {icon}
        <span>{label}</span>
        <ChevronDownIcon size={12} style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </button>
      {open && (
        <div className="nav-dropdown-menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
};

/* ── Dropdown Item ─────────────────────────────────────────────────── */
const DropdownLink = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `nav-dropdown-item${isActive ? ' active' : ''}`}
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

/* ── Main Navbar ───────────────────────────────────────────────────── */
const Navbar = () => {
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData && userData !== 'undefined') {
      try { setUser(JSON.parse(userData)); }
      catch { localStorage.removeItem('user'); }
    }
  }, []);

  const handleLogout = async () => {
    try {
      const userData = localStorage.getItem('user');
      if (userData && userData !== 'undefined') {
        const parsed = JSON.parse(userData);
        await fetch('/api/users/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${parsed.token}` },
        });
      }
    } catch (e) { /* ignore errors — we're logging out anyway */ }
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const canManage = user?.role === 'admin' || user?.role === 'owner';
  const isTrainer = user?.role === 'trainer';
  const isAdmin   = user?.role === 'admin';
  const isMember  = user && !canManage && !isTrainer;

  return (
    <>
      <nav className="site-nav">
        {/* ── Logo ──────────────────────────────────── */}
        <Link to="/" className="nav-logo" style={{ marginRight: '1.5rem' }}>
          <DumbbellIcon size={22} style={{ color: 'var(--amber)' }} />
          FITN<span className="accent">FINE</span>
        </Link>

        {/* ── Desktop Links ─────────────────────────── */}
        <ul className="nav-links" style={{ display: 'flex' }} id="desktop-nav">
          <li>
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <HomeIcon size={15} /> Home
            </NavLink>
          </li>

          {/* Analytics/Dashboard */}
          {(canManage || isTrainer) && (
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <BarChartIcon size={15} /> {canManage ? 'Analytics' : 'Dashboard'}
              </NavLink>
            </li>
          )}

          {/* Gym Info dropdown */}
          <li>
            <Dropdown label="Gym Info" icon={<BuildingIcon size={15} />}>
              <DropdownLink to="/trainer" icon={<TargetIcon size={14} />} label="Our Trainers" />
              <DropdownLink to="/program" icon={<ClipboardIcon size={14} />} label="Facility Plans" />
              {isMember && <DropdownLink to="/plans" icon={<CalendarIcon size={14} />} label="Subscriptions" />}
              {isTrainer && <DropdownLink to="/trainer-plans" icon={<BriefcaseIcon size={14} />} label="My Session Plans" />}
            </Dropdown>
          </li>

          {/* Manage dropdown — admin/owner only */}
          {canManage && (
            <li>
              <Dropdown label="Management" icon={<SettingsIcon size={15} />}>
                {isAdmin && <DropdownLink to="/manage-owners" icon={<CrownIcon size={14} />} label="Owners" />}
                <DropdownLink to="/manage-members" icon={<UsersIcon size={14} />} label="Members" />
                <DropdownLink to="/manage-trainers" icon={<UserCheckIcon size={14} />} label="Trainers" />
              </Dropdown>
            </li>
          )}

          {/* My Activity */}
          {user && (
            <li>
              <Dropdown label="My Activity" icon={<ActivityIcon size={15} />}>
                <DropdownLink to="/subscriptions" icon={<CheckCircleIcon size={14} />} label="Activations" />
                <DropdownLink to="/history" icon={<ReceiptIcon size={14} />} label="Transaction Log" />
              </Dropdown>
            </li>
          )}
        </ul>

        {/* ── Right Section ─────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications */}
          {user && <NotificationCenter userId={user._id} />}

          {/* Auth */}
          {!user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="nav-link"><LogInIcon size={15} /> Login</Link>
              <Link to="/signup" className="btn-primary" style={{ padding: '0.45rem 1rem' }}>
                Sign Up
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {/* User badge */}
              <Link to="/profile" style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.35rem 0.75rem', borderRadius: '0.6rem',
                  background: 'var(--amber-glow)', border: '1px solid var(--border-strong)',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--amber), var(--amber-dark))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: '0.75rem', color: '#0A0A12', flexShrink: 0,
                  }}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ lineHeight: 1.2, display: 'none' }} className="user-info-desktop">
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                      {user.name}
                    </p>
                    <p style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--amber)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {user.role}
                    </p>
                  </div>
                </div>
              </Link>
              <button onClick={handleLogout} className="nav-link" style={{ color: '#ef4444', padding: '0.4rem 0.7rem' }}>
                <LogOutIcon size={16} />
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="nav-link"
            onClick={() => setMobileOpen(p => !p)}
            style={{ display: 'none', padding: '0.4rem' }}
            id="mobile-menu-toggle"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <XIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </nav>

      {/* ── Mobile Menu ───────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <MobileLink to="/" icon={<HomeIcon size={15} />} label="Home" onClick={() => setMobileOpen(false)} />
          {(canManage || isTrainer) && (
            <MobileLink to="/dashboard" icon={<BarChartIcon size={15} />} label={canManage ? 'Analytics' : 'Dashboard'} onClick={() => setMobileOpen(false)} />
          )}
          <div style={{ height: 1, background: 'var(--border)', margin: '0.5rem 0' }} />
          <p style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-subtle)', padding: '0.25rem 0' }}>
            Gym Info
          </p>
          <MobileLink to="/trainer" icon={<TargetIcon size={15} />} label="Our Trainers" onClick={() => setMobileOpen(false)} />
          <MobileLink to="/program" icon={<ClipboardIcon size={15} />} label="Facility Plans" onClick={() => setMobileOpen(false)} />
          {isMember && <MobileLink to="/plans" icon={<CalendarIcon size={15} />} label="Subscriptions" onClick={() => setMobileOpen(false)} />}
          {isTrainer && <MobileLink to="/trainer-plans" icon={<BriefcaseIcon size={15} />} label="My Session Plans" onClick={() => setMobileOpen(false)} />}
          {canManage && (
            <>
              <div style={{ height: 1, background: 'var(--border)', margin: '0.5rem 0' }} />
              <p style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-subtle)', padding: '0.25rem 0' }}>
                Management
              </p>
              {isAdmin && <MobileLink to="/manage-owners" icon={<CrownIcon size={15} />} label="Owners" onClick={() => setMobileOpen(false)} />}
              <MobileLink to="/manage-members" icon={<UsersIcon size={15} />} label="Members" onClick={() => setMobileOpen(false)} />
              <MobileLink to="/manage-trainers" icon={<UserCheckIcon size={15} />} label="Trainers" onClick={() => setMobileOpen(false)} />
            </>
          )}
          {user && (
            <>
              <div style={{ height: 1, background: 'var(--border)', margin: '0.5rem 0' }} />
              <p style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-subtle)', padding: '0.25rem 0' }}>
                My Activity
              </p>
              <MobileLink to="/subscriptions" icon={<CheckCircleIcon size={15} />} label="Activations" onClick={() => setMobileOpen(false)} />
              <MobileLink to="/history" icon={<ReceiptIcon size={15} />} label="Transaction Log" onClick={() => setMobileOpen(false)} />
              <MobileLink to="/profile" icon={<SettingsIcon size={15} />} label="Settings" onClick={() => setMobileOpen(false)} />
            </>
          )}
          <div style={{ height: 1, background: 'var(--border)', margin: '0.75rem 0' }} />
          {!user ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn-outline" style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }} onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/signup" className="btn-primary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>Sign Up</Link>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              style={{
                width: '100%', padding: '0.75rem', borderRadius: '0.75rem',
                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              }}
            >
              <LogOutIcon size={15} /> Logout
            </button>
          )}
        </div>
      )}

      {/* ── Responsive CSS ──────────────────────────────────────────────── */}
      <style>{`
        @media (max-width: 768px) {
          #desktop-nav { display: none !important; }
          #mobile-menu-toggle { display: flex !important; }
          .user-info-desktop { display: none !important; }
        }
        @media (min-width: 769px) {
          .user-info-desktop { display: block !important; }
        }
      `}</style>
    </>
  );
};

const MobileLink = ({ to, icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) => `nav-dropdown-item${isActive ? ' active' : ''}`}
    style={{ display: 'flex', marginBottom: '0.125rem' }}
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

export default Navbar;
