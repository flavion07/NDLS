import { Link, NavLink, Outlet } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CommandPalette } from './CommandPalette';
import { useAuth } from '../context/AuthContext';
import { useToast } from './ToastProvider';
import type { Role } from '../types';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
    isActive
      ? 'border-teal-700 bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-md'
      : 'border-transparent text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-teal-900'
  }`;

const navByRole: Record<Role, Array<{ label: string; to: string; end?: boolean }>> = {
  student: [
    { label: 'Student Dashboard', to: '/', end: true },
    { label: 'Lessons', to: '/lessons' },
    { label: 'Quiz Center', to: '/quiz' },
    { label: 'Performance Reports', to: '/reports' },
  ],
  teacher: [
    { label: 'Teacher Module', to: '/teacher', end: true },
    { label: 'Performance Reports', to: '/reports' },
  ],
  admin: [
    { label: 'Admin Module', to: '/admin', end: true },
    { label: 'Teacher Module', to: '/teacher' },
    { label: 'Performance Reports', to: '/reports' },
  ],
};

export function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllAsRead, clearNotifications } = useToast();
  const [showPalette, setShowPalette] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [online, setOnline] = useState<boolean>(navigator.onLine);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('ndls-high-contrast') === '1');
  const [compactMode, setCompactMode] = useState(() => localStorage.getItem('ndls-compact-mode') === '1');

  const navItems = useMemo(() => (user ? navByRole[user.role] : []), [user]);

  useEffect(() => {
    const timer = window.setInterval(() => setSessionSeconds((prev) => prev + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function onOnline() {
      setOnline(true);
    }

    function onOffline() {
      setOnline(false);
    }

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('ndls-high-contrast', highContrast);
    localStorage.setItem('ndls-high-contrast', highContrast ? '1' : '0');
  }, [highContrast]);

  useEffect(() => {
    document.body.classList.toggle('ndls-compact', compactMode);
    localStorage.setItem('ndls-compact-mode', compactMode ? '1' : '0');
  }, [compactMode]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowPalette((prev) => !prev);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const commands = useMemo(
    () => [
      ...navItems.map((item) => ({
        id: `nav-${item.to}`,
        label: `Go to ${item.label}`,
        action: () => navigate(item.to),
      })),
      {
        id: 'toggle-contrast',
        label: highContrast ? 'Disable High Contrast' : 'Enable High Contrast',
        action: () => setHighContrast((prev) => !prev),
      },
      {
        id: 'toggle-compact',
        label: compactMode ? 'Disable Compact Mode' : 'Enable Compact Mode',
        action: () => setCompactMode((prev) => !prev),
      },
      {
        id: 'open-notifications',
        label: 'Open Notifications',
        action: () => {
          setShowNotifications(true);
          markAllAsRead();
        },
      },
      {
        id: 'sign-out',
        label: 'Sign Out',
        action: () => logout(),
      },
    ],
    [compactMode, highContrast, logout, markAllAsRead, navItems, navigate]
  );

  const formattedTime = `${Math.floor(sessionSeconds / 60)}m ${sessionSeconds % 60}s`;

  return (
    <div className="relative min-h-screen text-slate-800">
      <header className="border-b border-emerald-200/70 bg-white/80 backdrop-blur-md">
        <div className="flex w-full items-center justify-between px-5 py-4 lg:px-8">
          <Link to="/" className="text-xl font-extrabold tracking-tight text-teal-800">
            Nabha Digital Learning System
          </Link>
          <div className="text-right">
            <p className="hidden text-sm text-slate-500 md:block">Offline academic platform</p>
            {user && (
              <p className="text-xs font-medium text-slate-600">
                {user.name} ({user.role})
              </p>
            )}
          </div>
        </div>
        <div className="flex w-full items-center justify-between px-5 pb-3 text-xs text-slate-600 lg:px-8">
          <div className="flex items-center gap-2">
            <span className={`status-pill ${online ? 'status-online' : 'status-offline'}`}>
              {online ? 'Online' : 'Offline'}
            </span>
            <span>Session: {formattedTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-secondary" onClick={() => setShowPalette(true)}>
              Command Palette
            </button>
            <button type="button" className="btn-secondary" onClick={() => setHighContrast((prev) => !prev)}>
              {highContrast ? 'Normal Contrast' : 'High Contrast'}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setCompactMode((prev) => !prev)}>
              {compactMode ? 'Comfort Mode' : 'Compact Mode'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setShowNotifications(true);
                markAllAsRead();
              }}
            >
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </button>
          </div>
        </div>
      </header>

      <div className="grid w-full gap-5 px-4 py-5 md:grid-cols-[250px_minmax(0,1fr)] lg:px-8">
        <aside className="section-card overflow-hidden p-3 page-enter md:sticky md:top-4 md:self-start">
          <div className="mb-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Active Workspace</p>
            <p className="text-sm font-medium text-teal-900">{user?.school || 'Nabha Government School'}</p>
          </div>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass} end={item.end}>
                {item.label}
              </NavLink>
            ))}
            <button type="button" className="btn-secondary mt-2 w-full" onClick={logout}>
              Sign Out
            </button>
          </nav>
        </aside>

        <main className="section-card min-w-0 p-5 page-enter">
          <Outlet />
        </main>
      </div>

      <CommandPalette isOpen={showPalette} onClose={() => setShowPalette(false)} commands={commands} />

      {showNotifications && (
        <div className="notify-drawer-overlay" onClick={() => setShowNotifications(false)}>
          <div className="notify-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="text-sm font-bold text-slate-800">Notification Center</h3>
              <div className="flex gap-2">
                <button type="button" className="btn-secondary" onClick={markAllAsRead}>
                  Mark Read
                </button>
                <button type="button" className="btn-secondary" onClick={clearNotifications}>
                  Clear
                </button>
              </div>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-3">
              {notifications.length === 0 && <p className="text-sm text-slate-500">No notifications yet.</p>}
              {notifications.map((item) => (
                <div key={item.id} className={`notify-item ${item.read ? 'notify-read' : ''}`}>
                  <p className="text-sm font-semibold text-slate-800">{item.message}</p>
                  <p className="mt-1 text-xs text-slate-500">{new Date(item.createdAt).toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
