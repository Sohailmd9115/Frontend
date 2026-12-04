import { createBrowserRouter } from 'react-router-dom';
import RequireAuth from './guards/RequireAuth';
import RequireRole from './guards/RequireRole';
import PublicOnly from './guards/PublicOnly';
import HomePage from '@/features/home/HomePage';
import LoginPage from '@/features/auth/pages/LoginPage';
import LogoutPage from '@/features/auth/pages/LogoutPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import { ForbiddenPage, NotFoundPage } from '@/features/errors/ErrorPages';

const protectedFor = (role, element) => (
  <RequireAuth>
    <RequireRole roles={[role]}>{element}</RequireRole>
  </RequireAuth>
);

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <PublicOnly><LoginPage /></PublicOnly> },
  { path: '/logout', element: <LogoutPage /> },

  { path: '/master/dashboard', element: protectedFor('MASTER_ADMIN', <DashboardPage />) },
  { path: '/super-admin/dashboard', element: protectedFor('SUPER_ADMIN', <DashboardPage />) },
  { path: '/admin/dashboard', element: protectedFor('ADMIN', <DashboardPage />) },

  { path: '/403', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);