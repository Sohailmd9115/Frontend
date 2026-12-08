import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi as api } from './admin.api';

const KEY = ['admin', 'jobs'];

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
