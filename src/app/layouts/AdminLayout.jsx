import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Loader2, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { ROLE_CONFIG } from '@/utils/roles';
import Sidebar from './Sidebar';
import { SIDEBAR_BY_ROLE } from './sidebarItems';
import NotificationBell from '@/features/admin/notifications/NotificationBell';
import './admin-ui.css';

// Spinner for the content area only, so the sidebar stays put while a page downloads.
const PageLoader = () => (
  <div role="status" className="flex min-h-[60vh] items-center justify-center">
    <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
    <span className="sr-only">Loading</span>
  </div>
);

// Sidebar + header shell for Master Admin, Super Admin and Admin (menu depends on role).
export default function AdminLayout() {
  const { user } = useAuth();
  const role = ROLE_CONFIG[user.role];
  const menu = SIDEBAR_BY_ROLE[user.role];
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = user.role === 'ADMIN';

  // Switches on the styles in admin-ui.css for Admin only.
  useEffect(() => {
    if (!isAdmin) return undefined;
    document.documentElement.classList.add('admin-ui');
    return () => document.documentElement.classList.remove('admin-ui');
  }, [isAdmin]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div data-role={role.theme} className="min-h-screen bg-canvas">
      <Sidebar title={menu.title} items={menu.items} open={open} onClose={() => setOpen(false)} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="ml-auto flex items-center gap-3">
            {user.role === 'ADMIN' && <NotificationBell />}
            <span className="hidden text-sm text-ink-soft sm:inline">{user.full_name}</span>
            <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary">
              {role.label}
            </span>
            <Link
              to="/logout"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-500 px-3 text-sm font-medium text-ink hover:bg-canvas"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Link>
          </div>
        </header>

        {/* Keyed by path for Admin so the entrance animation replays on each page. */}
        <div key={isAdmin ? pathname : 'static'} className="admin-page">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </div>
  );
}