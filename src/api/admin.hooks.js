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
