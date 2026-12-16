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

export const useSubscription = (subscriptionId) =>
  useQuery({
    queryKey: [ROOT, 'billing', 'subscription', subscriptionId],
    queryFn: () => api.getSubscription(subscriptionId),
    enabled: Boolean(subscriptionId),
  });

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


// ----- Interviews -----
export const useInterviews = (params) =>
  useQuery({
    queryKey: [ROOT, 'interviews', 'list', params],
    queryFn: () => api.listInterviews(params),
    placeholderData: keepPreviousData,
  });

export const useInterview = (interviewId) =>
  useQuery({
    queryKey: [ROOT, 'interviews', 'detail', interviewId],
    queryFn: () => api.getInterview(interviewId),
    enabled: Boolean(interviewId),
  });

// An interview change also affects results, the AI lists, analytics and the dashboards.
function useInterviewMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'interviews'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'results'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'ai'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'analytics'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'candidates'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
    },
  });
}

export const useCreateInterview = () => useInterviewMutation((body) => api.createInterview(body));
export const useUpdateInterview = () =>
  useInterviewMutation(({ interviewId, ...body }) => api.updateInterview(interviewId, body));
export const useCancelInterview = () => useInterviewMutation((interviewId) => api.cancelInterview(interviewId));
export const useGenerateInvitation = () =>
  useInterviewMutation(({ interviewId, ...body }) => api.generateInvitation(interviewId, body));
export const useEvaluateInterview = () =>
  useInterviewMutation(({ interviewId, ...body }) => api.evaluateInterview(interviewId, body));

// ----- Results -----
export const useResults = (params) =>
  useQuery({
    queryKey: [ROOT, 'results', 'list', params],
    queryFn: () => api.listResults(params),
    placeholderData: keepPreviousData,
  });

export const useCandidateResult = (candidateId) =>
  useQuery({
    queryKey: [ROOT, 'results', 'candidate', candidateId],
    queryFn: () => api.getCandidateResult(candidateId),
    enabled: Boolean(candidateId),
  });

// ----- AI evaluation and screening -----
export const useAiStatus = () => useQuery({ queryKey: [ROOT, 'ai', 'status'], queryFn: api.getAiStatus });

export const useAiEvaluations = (params) =>
  useQuery({
    queryKey: [ROOT, 'ai', 'evaluations', params],
    queryFn: () => api.listAiEvaluations(params),
    placeholderData: keepPreviousData,
  });

export const useAiEvaluation = (evaluationId) =>
  useQuery({
    queryKey: [ROOT, 'ai', 'evaluation', evaluationId],
    queryFn: () => api.getAiEvaluation(evaluationId),
    enabled: Boolean(evaluationId),
  });

export const useCandidateAiEvaluations = (candidateId) =>
  useQuery({
    queryKey: [ROOT, 'ai', 'candidate', candidateId],
    queryFn: () => api.getCandidateAiEvaluations(candidateId),
    enabled: Boolean(candidateId),
  });

// AI runs add an evaluation and can change interview scores and credits.
function useAiMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROOT, 'ai'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'interviews'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'results'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'analytics'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'billing'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: [ROOT, 'notifications'] });
    },
  });
}

export const useAiEvaluateInterview = () =>
  useAiMutation(({ interviewId, ...body }) => api.aiEvaluateInterview(interviewId, body));
export const useAiScreenCandidate = () =>
  useAiMutation(({ candidateId, ...body }) => api.aiScreenCandidate(candidateId, body));
// Generated questions are not stored, so this is a plain mutation.
export const useGenerateQuestions = () => useMutation({ mutationFn: (body) => api.generateQuestions(body) });

// ----- Notifications and reminders -----
export const useNotifications = (params) =>
  useQuery({
    queryKey: [ROOT, 'notifications', 'list', params],
    queryFn: () => api.listNotifications(params),
    placeholderData: keepPreviousData,
  });

export const useDueReminders = () =>
  useQuery({ queryKey: [ROOT, 'notifications', 'due'], queryFn: api.listDueReminders });

function useNotificationMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ROOT, 'notifications'] }),
  });
}

export const useCreateNotification = () => useNotificationMutation((body) => api.createNotification(body));
export const useMarkAllNotificationsRead = () => useNotificationMutation(() => api.markAllNotificationsRead());
export const useMarkNotificationRead = () => useNotificationMutation((id) => api.markNotificationRead(id));
export const useDismissNotification = () => useNotificationMutation((id) => api.dismissNotification(id));
export const useGenerateReminders = () => useNotificationMutation((body) => api.generateReminders(body));

// ----- Analytics, reports and dashboard overview -----
export const useRecruitmentAnalytics = (params) =>
  useQuery({
    queryKey: [ROOT, 'analytics', 'recruitment', params],
    queryFn: () => api.getRecruitmentAnalytics(params),
    placeholderData: keepPreviousData,
  });

export const useAiUsage = (params) =>
  useQuery({
    queryKey: [ROOT, 'analytics', 'ai-usage', params],
    queryFn: () => api.getAiUsage(params),
    placeholderData: keepPreviousData,
  });

export const useReportsSummary = (params) =>
  useQuery({
    queryKey: [ROOT, 'analytics', 'summary', params],
    queryFn: () => api.getReportsSummary(params),
    placeholderData: keepPreviousData,
  });

// Not cached: every click downloads a fresh file.
export const useExportReport = () => useMutation({ mutationFn: (params) => api.exportReport(params) });

export const useOverview = () => useQuery({ queryKey: [ROOT, 'overview'], queryFn: api.getOverview });

// ----- Credits -----
export const useConsumeCredits = () => useBillingMutation((body) => api.consumeCredits(body));
