import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { documentAnalysisApi as api } from './documentAnalysis.api';

const KEY = ['document-analyses'];

export const useDocumentAnalyses = (params) =>
  useQuery({
    queryKey: [...KEY, params],
    queryFn: () => api.list(params),
    placeholderData: keepPreviousData,
  });

export function useAnalyzeDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.analyze,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
