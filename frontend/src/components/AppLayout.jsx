import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { BrandMark, ThemeToggle } from './ui';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAdmin } = useAuth();

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-body">
        <header className="mobile-topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <Link to={isAdmin ? '/admin' : '/dashboard'} className="brand-link">
              <BrandMark />
              <span>LinkSnap</span>
            </Link>
          </div>
          <ThemeToggle />
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
