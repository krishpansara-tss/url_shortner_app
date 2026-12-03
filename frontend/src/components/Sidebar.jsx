import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  LayoutDashboard,
  Link2,
  LogOut,
  Plus,
  Sliders,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './ui';
import toast from 'react-hot-toast';

const ICON_STROKE = 1.75;

const workspaceNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/urls', icon: Link2, label: 'My URLs' },
  { to: '/urls/create', icon: Plus, label: 'Create URL' },
  { to: '/payments', icon: CreditCard, label: 'Payments' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/urls', icon: Link2, label: 'All URLs' },
  { to: '/admin/payments', icon: CreditCard, label: 'Transactions' },
  { to: '/admin/system-config', icon: Sliders, label: 'System Config' },
];

export default function Sidebar({ open = false, onClose }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Primary sidebar">
        <div className="sidebar-header">
          <NavLink
            to={isAdmin ? '/admin' : '/dashboard'}
            className="brand-link"
            onClick={handleLinkClick}
          >
            <BrandMark />
            <span>LinkSnap</span>
          </NavLink>
          <button
            type="button"
            className="btn btn-ghost btn-icon-sm sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {isAdmin && (
            <div>
              <div className="sidebar-group-label">Administration</div>
              <div className="sidebar-group-list">
                {adminNavItems.map(({ to, icon: Icon, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={handleLinkClick}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="sidebar-group-label">Workspace</div>
            <div className="sidebar-group-list">
              {workspaceNavItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/dashboard' || to === '/urls'}
                  onClick={handleLinkClick}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar avatar-sm">
              {user?.profilePicturePath ? (
                <img src={user.profilePicturePath} alt={user?.name || 'User'} />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Account'}</div>
              <div className="sidebar-user-role">{user?.role === 'ADMIN' ? 'Administrator' : 'Member'}</div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm btn-full" onClick={handleLogout}>
            <LogOut size={14} strokeWidth={ICON_STROKE} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
