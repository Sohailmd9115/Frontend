import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { masterAdminApi as api } from './master.api';

// React Query hooks for every Master Admin endpoint. Each query resolves to { data, meta }.
const ROOT = 'master-admin';

// ----- Dashboard -----
export const useMasterDashboard = () =>
  useQuery({ queryKey: [ROOT, 'dashboard'], queryFn: api.getDashboard });

// ----- Companies -----
export const useCompanies = (params) =>
  useQuery({
    queryKey: [ROOT, 'companies', params],
    queryFn: () => api.listCompanies(params),
    placeholderData: keepPreviousData,
  });

export const useCompany = (companyId) =>
  useQuery({
    queryKey: [ROOT, 'company', companyId],
    queryFn: () => api.getCompany(companyId),
    enabled: Boolean(companyId),
  });

function useCompanyMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'companies'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'company'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
}

export const useUpdateCompany = () =>
  useCompanyMutation(({ companyId, ...body }) => api.updateCompany(companyId, body));

export const useSetCompanyStatus = () =>
  useCompanyMutation(({ companyId, ...body }) => api.setCompanyStatus(companyId, body));

// ----- Users (Super Admins / Admins) -----
export const useUsers = (params) =>
  useQuery({
    queryKey: [ROOT, 'users', params],
    queryFn: () => api.listUsers(params),
    placeholderData: keepPreviousData,
  });

export const useUser = (userId) =>
  useQuery({
    queryKey: [ROOT, 'user', userId],
    queryFn: () => api.getUser(userId),
    enabled: Boolean(userId),
  });

function useUserMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'users'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'user'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
}

export const useCreateUser = () => useUserMutation((body) => api.createUser(body));
export const useUpdateUser = () =>
  useUserMutation(({ userId, ...body }) => api.updateUser(userId, body));

// ----- Plans -----
export const usePlans = (params) =>
  useQuery({
    queryKey: [ROOT, 'plans', params],
    queryFn: () => api.listPlans(params),
    placeholderData: keepPreviousData,
  });

export const usePlan = (planId) =>
  useQuery({
    queryKey: [ROOT, 'plan', planId],
    queryFn: () => api.getPlan(planId),
    enabled: Boolean(planId),
  });

function usePlanMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'plans'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'plan'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
}

export const useCreatePlan = () => usePlanMutation((body) => api.createPlan(body));
export const useUpdatePlan = () =>
  usePlanMutation(({ planId, ...body }) => api.updatePlan(planId, body));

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

// ----- Credits -----
export const useCreditLedger = (companyId, params) =>
  useQuery({
    queryKey: [ROOT, 'credits', 'ledger', companyId, params],
    queryFn: () => api.getCreditLedger(companyId, params),
    placeholderData: keepPreviousData,
    enabled: Boolean(companyId),
  });

export const useAdjustCredits = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, ...body }) => api.adjustCredits(companyId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'credits'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
};

// ----- AI Calling -----
export const useAiCalls = (params) =>
  useQuery({
    queryKey: [ROOT, 'ai-calls', params],
    queryFn: () => api.getAiCalls(params),
    placeholderData: keepPreviousData,
  });

// ----- Interviews -----
export const useInterviews = (params) =>
  useQuery({
    queryKey: [ROOT, 'interviews', params],
    queryFn: () => api.getInterviews(params),
    placeholderData: keepPreviousData,
  });

// ----- Reports -----
export const useReports = (params) =>
  useQuery({
    queryKey: [ROOT, 'reports', params],
    queryFn: () => api.getReports(params),
    placeholderData: keepPreviousData,
  });

// ----- Audit Logs -----
export const useAuditLogs = (params) =>
  useQuery({
    queryKey: [ROOT, 'audit-logs', params],
    queryFn: () => api.getAuditLogs(params),
    placeholderData: keepPreviousData,
  });