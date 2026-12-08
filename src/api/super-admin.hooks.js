import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { superAdminApi as api } from './super-admin.api';

// React Query hooks for every Super Admin endpoint. Each query resolves to { data, meta }.
const ROOT = 'super-admin';

// ----- Dashboard -----
export const useDashboard = () =>
  useQuery({ queryKey: [ROOT, 'dashboard'], queryFn: api.getDashboard });

// ----- Admins -----
export const useAdmins = (params) =>
  useQuery({
    queryKey: [ROOT, 'admins', params],
    queryFn: () => api.listAdmins(params),
    placeholderData: keepPreviousData,
  });

export const useAdmin = (userId) =>
  useQuery({
    queryKey: [ROOT, 'admin', userId],
    queryFn: () => api.getAdmin(userId),
    enabled: Boolean(userId),
  });

function useAdminMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'admins'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'admin'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
}

export const useCreateAdmin = () => useAdminMutation((body) => api.createAdmin(body));
export const useUpdateAdmin = () =>
  useAdminMutation(({ userId, ...body }) => api.updateAdmin(userId, body));
export const useSetAdminStatus = () =>
  useAdminMutation(({ userId, ...body }) => api.setAdminStatus(userId, body));

// ----- Candidate results -----
export const useCandidates = (params) =>
  useQuery({
    queryKey: [ROOT, 'candidates', params],
    queryFn: () => api.listCandidates(params),
    placeholderData: keepPreviousData,
  });

export const useCandidate = (candidateJobId) =>
  useQuery({
    queryKey: [ROOT, 'candidate', candidateJobId],
    queryFn: () => api.getCandidate(candidateJobId),
    enabled: Boolean(candidateJobId),
  });

export function useSetCandidateDecision() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ candidateJobId, ...body }) => api.setCandidateDecision(candidateJobId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'candidates'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'candidate'] });
    },
  });
}

export function useUpdateCandidateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ candidateId, recruitment_status }) =>
      api.updateCandidateStatus(candidateId, { recruitment_status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'candidates'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'candidate'] });
    },
  });
}

// ----- Billing, subscriptions, payments & invoices -----
export const useBillingOverview = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'overview'], queryFn: api.getBillingOverview });

export const usePlans = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'plans'], queryFn: api.getPlans });

export const useSubscriptions = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'subscriptions'], queryFn: api.listSubscriptions });

export const usePayments = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'payments'], queryFn: api.listPayments });

export const useInvoices = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'invoices'], queryFn: api.listInvoices });

export const useInvoice = (invoiceId) =>
  useQuery({
    queryKey: [ROOT, 'billing', 'invoice', invoiceId],
    queryFn: () => api.getInvoice(invoiceId),
    enabled: Boolean(invoiceId),
  });

export const useCreditBalance = () =>
  useQuery({ queryKey: [ROOT, 'billing', 'credits'], queryFn: api.getCreditBalance });

// Any billing change can affect the overview, lists, dashboard and usage numbers.
function useBillingMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'billing'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'usage'] });
    },
  });
}

// ----- Audit logs & activity feed -----
export const useAuditLogs = (params) =>
  useQuery({
    queryKey: [ROOT, 'audit-logs', params],
    queryFn: () => api.listAuditLogs(params),
    placeholderData: keepPreviousData,
  });

export const useActivityFeed = (limit = 10) =>
  useQuery({
    queryKey: [ROOT, 'activity-feed', limit],
    queryFn: () => api.getActivityFeed(limit),
  });

export function useRecordAuditLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => api.recordAuditLog(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'audit-logs'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'activity-feed'] });
    },
  });
}

// ----- Jobs -----
export const useJobs = (params) =>
  useQuery({
    queryKey: [ROOT, 'jobs', 'list', params],
    queryFn: () => api.listJobs(params),
    placeholderData: keepPreviousData,
  });

export const useJob = (jobId) =>
  useQuery({
    queryKey: [ROOT, 'jobs', 'detail', jobId],
    queryFn: () => api.getJob(jobId),
    enabled: Boolean(jobId),
  });

function useJobMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ROOT, 'jobs'] }),
  });
}

export const useCreateJob = () => useJobMutation((body) => api.createJob(body));
export const useUpdateJob = () => useJobMutation(({ jobId, ...body }) => api.updateJob(jobId, body));
export const useSetJobStatus = () => useJobMutation(({ jobId, status }) => api.setJobStatus(jobId, status));
export const useDeleteJob = () => useJobMutation((jobId) => api.deleteJob(jobId));

export const useCreateSubscription = () =>
  useBillingMutation(({ plan_id }) => api.createSubscription({ plan_id }));
export const useCancelSubscription = () =>
  useBillingMutation(({ subscriptionId }) => api.cancelSubscription(subscriptionId));
export const useCreatePayment = () =>
  useBillingMutation(({ subscription_id, payment_method }) =>
    api.createPayment({ subscription_id, payment_method })
  );