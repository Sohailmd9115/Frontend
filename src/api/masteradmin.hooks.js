import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { masterAdminApi as api } from './master.api';

// React Query hooks for the Master Admin pages. Each query resolves to { data, meta }.
const ROOT = 'master-admin';

// Every write refreshes the whole Master Admin cache: lists are small and the dashboard
// totals depend on almost everything.
function useMasterMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ROOT] }),
  });
}

// ----- Dashboard -----
export const useMasterDashboard = () =>
  useQuery({ queryKey: [ROOT, 'dashboard'], queryFn: api.getDashboard });

// ----- Companies -----
export const useCompanies = () =>
  useQuery({ queryKey: [ROOT, 'companies'], queryFn: api.listCompanies });

// id -> company_name, for tables that only carry company_id.
export function useCompanyNames() {
  const query = useCompanies();
  const companies = query.data?.data ?? [];
  const names = Object.fromEntries(companies.map((c) => [c.id, c.company_name]));
  return { companies, nameOf: (id) => names[id] ?? (id != null ? `Company #${id}` : '—') };
}

export const useCreateCompany = () => useMasterMutation((body) => api.createCompany(body));
export const useUpdateCompany = () =>
  useMasterMutation(({ companyId, ...body }) => api.updateCompany(companyId, body));
export const useSetCompanyStatus = () =>
  useMasterMutation(({ companyId, status }) => api.setCompanyStatus(companyId, { status }));

// ----- Users -----
export const useUsers = () => useQuery({ queryKey: [ROOT, 'users'], queryFn: api.listUsers });

export const useCreateUser = () => useMasterMutation((body) => api.createUser(body));
export const useUpdateUser = () =>
  useMasterMutation(({ userId, ...body }) => api.updateUser(userId, body));
export const useSetUserStatus = () =>
  useMasterMutation(({ userId, status }) => api.setUserStatus(userId, { status }));

// ----- Plans -----
export const usePlans = () => useQuery({ queryKey: [ROOT, 'plans'], queryFn: api.listPlans });

export const useCreatePlan = () => useMasterMutation((body) => api.createPlan(body));
export const useUpdatePlan = () =>
  useMasterMutation(({ planId, ...body }) => api.updatePlan(planId, body));

// ----- Subscriptions -----
export const useSubscriptions = (params) =>
  useQuery({
    queryKey: [ROOT, 'subscriptions', params],
    queryFn: () => api.listSubscriptions(params),
    placeholderData: keepPreviousData,
  });

// ----- Payments -----
export const usePayments = (params) =>
  useQuery({
    queryKey: [ROOT, 'payments', params],
    queryFn: () => api.listPayments(params),
    placeholderData: keepPreviousData,
  });
// Refreshes the whole Master Admin cache: verifying also changes subscriptions, credits and the dashboard.
export const useVerifyPayment = () =>
  useMasterMutation(({ paymentId, ...body }) => api.verifyPayment(paymentId, body));

// ----- Credits -----
export const useCreditAccounts = () =>
  useQuery({ queryKey: [ROOT, 'credits', 'accounts'], queryFn: api.listCreditAccounts });

export const useCreditTransactions = (params) =>
  useQuery({
    queryKey: [ROOT, 'credits', 'transactions', params],
    queryFn: () => api.listCreditTransactions(params),
    placeholderData: keepPreviousData,
  });

export const useAdjustCredits = () => useMasterMutation((body) => api.adjustCredits(body));

// ----- AI evaluations & usage -----
export const useAiEvaluations = (params) =>
  useQuery({
    queryKey: [ROOT, 'ai-evaluations', params],
    queryFn: () => api.listAiEvaluations(params),
    placeholderData: keepPreviousData,
  });

export const useAiUsage = (params) =>
  useQuery({
    queryKey: [ROOT, 'ai-usage', params],
    queryFn: () => api.getAiUsage(params),
    placeholderData: keepPreviousData,
  });

// ----- Reports -----
export const useSummaryReport = (params) =>
  useQuery({
    queryKey: [ROOT, 'reports', 'summary', params],
    queryFn: () => api.getSummaryReport(params),
    placeholderData: keepPreviousData,
  });

export const useExportReport = () => useMutation({ mutationFn: (params) => api.exportReport(params) });

// ----- Demo bookings -----
export const useDemoBookings = (params) =>
  useQuery({
    queryKey: [ROOT, 'demo-bookings', params],
    queryFn: () => api.listDemoBookings(params),
    placeholderData: keepPreviousData,
  });

// ----- Audit logs -----
export const useAuditLogs = (params) =>
  useQuery({
    queryKey: [ROOT, 'audit-logs', params],
    queryFn: () => api.listAuditLogs(params),
    placeholderData: keepPreviousData,
  });