import { Link } from 'react-router-dom';
import { useAiEvaluation } from '@/api/super-admin.hooks';
import { DetailList, Modal } from '../components/ui';
import { BlockSkeleton, ErrorState } from '../components/feedback';
import { AiEvaluationView } from '../components/ai';

function Body({ evaluationId }) {
  const query = useAiEvaluation(evaluationId);
  if (query.isPending) return <BlockSkeleton rows={4} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  const { evaluation, candidate, job } = query.data.data;
  return (
    <div className="space-y-5">
      <DetailList
        items={[
          {
            label: 'Candidate',
            value: candidate ? (
              <Link to={`/super-admin/results/${candidate.id}`} className="text-primary hover:underline">
                {candidate.full_name}
              </Link>
            ) : null,
          },
          { label: 'Job', value: job?.title },
          { label: 'Interview', value: evaluation.interview_id ? `#${evaluation.interview_id}` : null },
        ]}
      />
      <AiEvaluationView evaluation={evaluation} />
    </div>
  );
}

export default function AiEvaluationModal({ evaluationId, onClose }) {
  return (
    <Modal open={Boolean(evaluationId)} onClose={onClose} title={`AI evaluation #${evaluationId ?? ''}`} size="lg">
      {evaluationId && <Body evaluationId={evaluationId} />}
    </Modal>
  );
}
