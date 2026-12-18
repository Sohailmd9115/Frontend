import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi as api } from './admin.api';

const KEY = ['admin', 'jobs'];

export const useAdminDashboard = () =>
  useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: api.getDashboard,
    refetchOnMount: 'always', // counts change when jobs are edited on other pages
  });

export const useJobs = (params) =>
  useQuery({
    queryKey: [...KEY, 'list', params],
    queryFn: () => api.listJobs(params),
    placeholderData: keepPreviousData,
  });

export const useJob = (jobId) =>
  useQuery({
    queryKey: [...KEY, 'detail', jobId],
    queryFn: () => api.getJob(jobId),
    enabled: Boolean(jobId),
  });

function useJobMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export const useCreateJob = () => useJobMutation((payload) => api.createJob(payload));
export const useUpdateJob = () =>
  useJobMutation(({ jobId, ...payload }) => api.updateJob(jobId, payload));
export const useSetJobStatus = () =>
  useJobMutation(({ jobId, status }) => api.setJobStatus(jobId, status));
export const useDeleteJob = () => useJobMutation((jobId) => api.deleteJob(jobId));

// ----- AI interview questions -----
const AI_KEY = ['admin', 'ai-questions'];

export const useAdminInterviews = () =>
  useQuery({ queryKey: ['admin', 'interviews', 'list'], queryFn: () => api.listInterviews({ limit: 200 }) });
export const useAdminCandidates = () =>
  useQuery({ queryKey: ['admin', 'candidates', 'list'], queryFn: () => api.listCandidates({ limit: 200 }) });

// The questions stored for one interview. A 404 just means none have been generated yet.
export const useInterviewQuestions = (interviewId) =>
  useQuery({
    queryKey: [...AI_KEY, 'questions', interviewId],
    queryFn: () => api.getInterviewQuestions(interviewId),
    enabled: Boolean(interviewId),
    retry: false,
  });

// These change the stored questions, so the list is reloaded afterwards.
function useQuestionMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: AI_KEY }),
  });
}
export const useGenerateInterview = () =>
  useQuestionMutation(({ interviewId, payload }) => api.generateInterview(interviewId, payload));
export const useRegenerateQuestion = () =>
  useQuestionMutation(({ interviewId, index, payload }) => api.regenerateQuestion(interviewId, index, payload));
export const useReferenceAnswer = () =>
  useQuestionMutation(({ interviewId, index }) => api.generateReferenceAnswer(interviewId, index));
export const useApproveQuestions = () =>
  useQuestionMutation(({ interviewId, payload }) => api.approveQuestions(interviewId, payload));
// These only report, so nothing is cached.
export const useDifficultyPlan = () =>
  useMutation({ mutationFn: ({ interviewId, payload }) => api.getDifficultyPlan(interviewId, payload) });
export const useDetectDuplicates = () =>
  useMutation({ mutationFn: (interviewId) => api.detectDuplicates(interviewId) });

// Creates the candidate (unless one is passed in), then schedules the interview with a link.
// onCandidate lets the page keep the record, so a retry does not create it twice.
export function useInviteCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ candidate, existing, interview, onCandidate }) => {
      const saved = existing ?? (await api.createCandidate(candidate));
      onCandidate(saved);
      const result = await api.scheduleInterview({
        ...interview,
        candidate_id: saved.id,
        generate_invitation: true,
      });
      return { candidate: saved, interview: result };
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }),
  });
}

// ----- Live monitoring -----
// The backend has no push channel (contract section 10), so these poll. React Query pauses polling
// while the browser tab is hidden.
const MON_KEY = ['admin', 'monitoring'];

export const useActiveInterviews = () =>
  useQuery({
    queryKey: [...MON_KEY, 'active'],
    queryFn: () => api.listActiveInterviews(),
    refetchInterval: 10000,
  });

export const useInterviewEvents = (interviewId) =>
  useQuery({
    queryKey: [...MON_KEY, 'events', interviewId],
    queryFn: () => api.getInterviewEvents(interviewId),
    enabled: Boolean(interviewId),
    refetchInterval: 5000,
  });

export const useInterviewSummary = (interviewId) =>
  useQuery({
    queryKey: [...MON_KEY, 'summary', interviewId],
    queryFn: () => api.getInterviewSummary(interviewId),
    enabled: Boolean(interviewId),
    refetchInterval: 5000,
  });

// ----- Notifications -----
const NOTIF_KEY = ['admin', 'notifications'];

export const useNotifications = (params, options = {}) =>
  useQuery({
    queryKey: [...NOTIF_KEY, 'list', params],
    queryFn: () => api.listNotifications(params),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useDueReminders = () =>
  useQuery({ queryKey: [...NOTIF_KEY, 'due'], queryFn: () => api.listDueReminders() });

function useNotificationMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIF_KEY });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] }); // unread count card
    },
  });
}

export const useCreateNotification = () => useNotificationMutation((payload) => api.createNotification(payload));
export const useMarkAllNotificationsRead = () => useNotificationMutation(() => api.markAllNotificationsRead());
export const useMarkNotificationRead = () => useNotificationMutation((id) => api.markNotificationRead(id));
export const useDismissNotification = () => useNotificationMutation((id) => api.dismissNotification(id));
export const useGenerateReminders = () => useNotificationMutation((payload) => api.generateReminders(payload));

// ----- Interview recordings -----
export const useInterviewRecordings = (interviewId) =>
  useQuery({
    queryKey: [...MON_KEY, 'recordings', interviewId],
    queryFn: () => api.listInterviewRecordings(interviewId),
    enabled: Boolean(interviewId),
  });

export const useRecordingPlayback = () =>
  useMutation({ mutationFn: ({ interviewId, recordingId }) => api.getRecordingPlayback(interviewId, recordingId) });