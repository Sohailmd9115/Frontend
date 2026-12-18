import { createBrowserRouter, Navigate } from 'react-router-dom';
import RequireAuth from './guards/RequireAuth';
import RequireRole from './guards/RequireRole';
import PublicOnly from './guards/PublicOnly';
import AdminLayout from './layouts/AdminLayout';
import HomePage from '@/features/home/HomePage';
import LoginPage from '@/features/auth/pages/LoginPage';
import LogoutPage from '@/features/auth/pages/LogoutPage';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/features/auth/pages/ResetPasswordPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import MasterDashboardPage from '@/features/master/dashboard/DashboardPage';
import CompaniesPage from '@/features/master/companies/CompaniesPage';
import SuperAdminsPage from '@/features/master/super-admins/SuperAdminsPage';
import SubscriptionsPage from '@/features/master/subscriptions/SubscriptionsPage';
import PlansPage from '@/features/master/plans/PlansPage';
import PaymentsPage from '@/features/master/payments/PaymentsPage';
import CreditsPage from '@/features/master/credits/CreditsPage';
import AiCallsPage from '@/features/master/ai-calls/AiCallsPage';
import ReportsPage from '@/features/master/reports/ReportsPage';
import AuditLogsPage from '@/features/master/audit-logs/AuditLogsPage';
import DemoBookingsPage from '@/features/master/demo-bookings/DemoBookingsPage';
import SuperAdminDashboardPage from '@/features/super-admin/dashboard/DashboardPage';
import AdminsPage from '@/features/super-admin/admins/AdminsPage';
import SuperAdminJobsPage from '@/features/super-admin/jobs/JobsPage';
import CandidatesPage from '@/features/super-admin/candidates/CandidatesPage';
import CandidateDetailPage from '@/features/super-admin/candidates/CandidateDetailPage';
import BillingPage from '@/features/super-admin/billing/BillingPage';
import UsagePage from '@/features/super-admin/usage/UsagePage';
import SuperAdminAuditLogsPage from '@/features/super-admin/audit-logs/AuditLogsPage';
import InterviewsPage from '@/features/super-admin/interviews/InterviewsPage';
import ResultsPage from '@/features/super-admin/results/ResultsPage';
import ResultDetailPage from '@/features/super-admin/results/ResultDetailPage';
import AiEvaluationsPage from '@/features/super-admin/ai/AiEvaluationsPage';
import NotificationsPage from '@/features/super-admin/notifications/NotificationsPage';
import SuperAdminReportsPage from '@/features/super-admin/reports/ReportsPage';
import DocumentAnalysisPage from '@/features/super-admin/document-analysis/DocumentAnalysisPage';
import { ForbiddenPage, NotFoundPage } from '@/features/errors/ErrorPages';
import JobsPage from '@/features/admin/jobs/JobsPage';
import BulkInterviewPage from '@/features/admin/interviews/BulkInterviewPage';
import SingleInterviewPage from '@/features/admin/interviews/SingleInterviewPage';
import CandidateInterviewPage from '@/features/candidate/pages/CandidateInterviewPage';
import AdminDashboardPage from '@/features/admin/dashboard/DashboardPage';
import AiQuestionsPage from '@/features/admin/ai-questions/AiQuestionsPage';
import LiveMonitoringPage from '@/features/admin/live-monitoring/LiveMonitoringPage';
import AdminNotificationsPage from '@/features/admin/notifications/NotificationsPage';


// Shown inside the layout (sidebar stays visible) for pages that are not built yet.
const ComingSoonPage = () => (
  <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <h1 className="text-[28px] font-bold text-ink">Coming soon</h1>
    <p className="mt-1 text-sm text-ink-soft">This page has not been built yet.</p>
  </main>
);

// Master Admin pages
const masterAdminChildren = [
  { path: 'dashboard', element: <MasterDashboardPage /> },
  { path: 'demo-bookings', element: <DemoBookingsPage /> },
  { path: 'companies', element: <CompaniesPage /> },
  { path: 'super-admins', element: <SuperAdminsPage /> },
  { path: 'subscriptions', element: <SubscriptionsPage /> },
  { path: 'plans', element: <PlansPage /> },
  { path: 'payments', element: <PaymentsPage /> },
  { path: 'credits', element: <CreditsPage /> },
  { path: 'ai-calls', element: <AiCallsPage /> },
  { path: 'reports', element: <ReportsPage /> },
  { path: 'audit-logs', element: <AuditLogsPage /> },
];

// Super Admin pages (sidebar paths live in layouts/sidebarItems.js).
const superAdminChildren = [
  { path: 'dashboard', element: <SuperAdminDashboardPage /> },
  { path: 'admins', element: <AdminsPage /> },
  { path: 'jobs', element: <SuperAdminJobsPage /> },
  { path: 'candidates', element: <CandidatesPage /> },
  { path: 'candidates/:candidateJobId', element: <CandidateDetailPage /> },
  { path: 'interviews', element: <InterviewsPage /> },
  { path: 'results', element: <ResultsPage /> },
  { path: 'results/:candidateId', element: <ResultDetailPage /> },
  { path: 'ai-evaluations', element: <AiEvaluationsPage /> },
  { path: 'notifications', element: <NotificationsPage /> },
  { path: 'document-analysis', element: <DocumentAnalysisPage /> },
  { path: 'reports', element: <SuperAdminReportsPage /> },
  { path: 'billing', element: <BillingPage /> },
  { path: 'usage', element: <UsagePage /> },
  { path: 'audit-logs', element: <SuperAdminAuditLogsPage /> },
];

// One guarded portal per role: the sidebar layout wraps every page inside it.
const portal = (role, path, pages = masterAdminChildren) => ({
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
  {
    path: '/forgot-password',
    element: (
      <PublicOnly>
        <ForgotPasswordPage />
      </PublicOnly>
    ),
  },
  // Not wrapped in PublicOnly: the emailed link must work even if someone is already signed in.
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/logout', element: <LogoutPage /> },
  { path: '/interview/:token', element: <CandidateInterviewPage /> },

  portal('MASTER_ADMIN', '/master', masterAdminChildren),
  portal('SUPER_ADMIN', '/super-admin', superAdminChildren),
  portal('ADMIN', '/admin', [
    { path: 'dashboard', element: <AdminDashboardPage /> },
    { path: 'jobs', element: <JobsPage /> },
    { path: 'ai-questions', element: <AiQuestionsPage /> },
    { path: 'document-analysis', element: <DocumentAnalysisPage /> },
    { path: 'interviews/new', element: <SingleInterviewPage /> },
    { path: 'interviews/bulk', element: <BulkInterviewPage /> },
    { path: 'interviews', element: <InterviewsPage /> },
    { path: 'results', element: <ResultsPage /> },
    { path: 'results/:candidateId', element: <ResultDetailPage /> },
    { path: 'candidates/:candidateJobId', element: <CandidateDetailPage /> },
    { path: 'live-interviews', element: <LiveMonitoringPage /> },
    { path: 'notifications', element: <AdminNotificationsPage /> },
  ]),

  { path: '/403', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);