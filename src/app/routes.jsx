import { createBrowserRouter, Navigate } from 'react-router-dom';
import RequireAuth from './guards/RequireAuth';
import RequireRole from './guards/RequireRole';
import PublicOnly from './guards/PublicOnly';
import AdminLayout from './layouts/AdminLayout';
import HomePage from '@/features/home/HomePage';
import LoginPage from '@/features/auth/pages/LoginPage';
import LogoutPage from '@/features/auth/pages/LogoutPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import SuperAdminDashboardPage from '@/features/super-admin/dashboard/DashboardPage';
import AdminsPage from '@/features/super-admin/admins/AdminsPage';
import CandidatesPage from '@/features/super-admin/candidates/CandidatesPage';
import CandidateDetailPage from '@/features/super-admin/candidates/CandidateDetailPage';
import BillingPage from '@/features/super-admin/billing/BillingPage';
import UsagePage from '@/features/super-admin/usage/UsagePage';
import { ForbiddenPage, NotFoundPage } from '@/features/errors/ErrorPages';

// Shown inside the layout (sidebar stays visible) for pages that are not built yet.
const ComingSoonPage = () => (
  <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <h1 className="text-[28px] font-bold text-ink">Coming soon</h1>
    <p className="mt-1 text-sm text-ink-soft">This page has not been built yet.</p>
  </main>
);

// Master Admin and Admin still use the shared demo dashboard until their own pages are built.
const sharedChildren = [{ path: 'dashboard', element: <DashboardPage /> }];

// Super Admin pages (sidebar paths live in layouts/sidebarItems.js).
const superAdminChildren = [
  { path: 'dashboard', element: <SuperAdminDashboardPage /> },
  { path: 'admins', element: <AdminsPage /> },
  { path: 'candidates', element: <CandidatesPage /> },
  { path: 'candidates/:candidateJobId', element: <CandidateDetailPage /> },
  { path: 'billing', element: <BillingPage /> },
  { path: 'usage', element: <UsagePage /> },
];

// One guarded portal per role: the sidebar layout wraps every page inside it.
const portal = (role, path, pages = sharedChildren) => ({
  path,
  element: (
    <RequireAuth>
      <RequireRole roles={[role]}>
        <AdminLayout />
      </RequireRole>
    </RequireAuth>
  ),
  children: [
    { index: true, element: <Navigate to="dashboard" replace /> },
    ...pages,
    { path: '*', element: <ComingSoonPage /> },
  ],
});

export const router = createBrowserRouter([
  { path: '/', element: <PublicOnly><HomePage /></PublicOnly> },
  {
    path: '/login',
    element: (
      <PublicOnly>
        <LoginPage />
      </PublicOnly>
    ),
  },
  { path: '/logout', element: <LogoutPage /> },

  portal('MASTER_ADMIN', '/master'),
  portal('SUPER_ADMIN', '/super-admin', superAdminChildren),
  portal('ADMIN', '/admin'),

  { path: '/403', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);