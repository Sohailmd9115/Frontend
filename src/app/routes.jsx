import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import RequireAuth from './guards/RequireAuth';
import RequireRole from './guards/RequireRole';
import PublicOnly from './guards/PublicOnly';
import AdminLayout from './layouts/AdminLayout';
import HomePage from '@/features/home/HomePage';


// Each page downloads the first time it is visited. HomePage stays eager: it is the landing page.
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const LogoutPage = lazy(() => import('@/features/auth/pages/LogoutPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const MasterDashboardPage = lazy(() => import('@/features/master/dashboard/DashboardPage'));
const CompaniesPage = lazy(() => import('@/features/master/companies/CompaniesPage'));
const SuperAdminsPage = lazy(() => import('@/features/master/super-admins/SuperAdminsPage'));
const SubscriptionsPage = lazy(() => import('@/features/master/subscriptions/SubscriptionsPage'));
const PlansPage = lazy(() => import('@/features/master/plans/PlansPage'));
const PaymentsPage = lazy(() => import('@/features/master/payments/PaymentsPage'));
const CreditsPage = lazy(() => import('@/features/master/credits/CreditsPage'));
const AiCallsPage = lazy(() => import('@/features/master/ai-calls/AiCallsPage'));
const ReportsPage = lazy(() => import('@/features/master/reports/ReportsPage'));
const AuditLogsPage = lazy(() => import('@/features/master/audit-logs/AuditLogsPage'));
const DemoBookingsPage = lazy(() => import('@/features/master/demo-bookings/DemoBookingsPage'));
const SuperAdminDashboardPage = lazy(() => import('@/features/super-admin/dashboard/DashboardPage'));
const AdminsPage = lazy(() => import('@/features/super-admin/admins/AdminsPage'));
const SuperAdminJobsPage = lazy(() => import('@/features/super-admin/jobs/JobsPage'));
const CandidatesPage = lazy(() => import('@/features/super-admin/candidates/CandidatesPage'));
const CandidateDetailPage = lazy(() => import('@/features/super-admin/candidates/CandidateDetailPage'));
const BillingPage = lazy(() => import('@/features/super-admin/billing/BillingPage'));
const UsagePage = lazy(() => import('@/features/super-admin/usage/UsagePage'));
const SuperAdminAuditLogsPage = lazy(() => import('@/features/super-admin/audit-logs/AuditLogsPage'));
const InterviewsPage = lazy(() => import('@/features/super-admin/interviews/InterviewsPage'));
const ResultsPage = lazy(() => import('@/features/super-admin/results/ResultsPage'));
const ResultDetailPage = lazy(() => import('@/features/super-admin/results/ResultDetailPage'));
const AiEvaluationsPage = lazy(() => import('@/features/super-admin/ai/AiEvaluationsPage'));
const NotificationsPage = lazy(() => import('@/features/super-admin/notifications/NotificationsPage'));
const SuperAdminReportsPage = lazy(() => import('@/features/super-admin/reports/ReportsPage'));
const DocumentAnalysisPage = lazy(() => import('@/features/super-admin/document-analysis/DocumentAnalysisPage'));
const JobsPage = lazy(() => import('@/features/admin/jobs/JobsPage'));
const BulkInterviewPage = lazy(() => import('@/features/admin/interviews/BulkInterviewPage'));
const SingleInterviewPage = lazy(() => import('@/features/admin/interviews/SingleInterviewPage'));
const CandidateInterviewPage = lazy(() => import('@/features/candidate/pages/CandidateInterviewPage'));
const AdminDashboardPage = lazy(() => import('@/features/admin/dashboard/DashboardPage'));
const AiQuestionsPage = lazy(() => import('@/features/admin/ai-questions/AiQuestionsPage'));
const LiveMonitoringPage = lazy(() => import('@/features/admin/live-monitoring/LiveMonitoringPage'));
const AdminNotificationsPage = lazy(() => import('@/features/admin/notifications/NotificationsPage'));
const ForbiddenPage = lazy(() => import('@/features/errors/ErrorPages').then((m) => ({ default: m.ForbiddenPage })));
const NotFoundPage = lazy(() => import('@/features/errors/ErrorPages').then((m) => ({ default: m.NotFoundPage })));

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