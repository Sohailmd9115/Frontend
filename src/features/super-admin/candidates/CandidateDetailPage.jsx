import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCandidate, useSetCandidateDecision } from '@/api/super-admin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, ProgressBar, Select, StatusBadge, Textarea } from '../components/ui';
import { BlockSkeleton, NoticeBanner, QueryBoundary, useNotice } from '../components/feedback';
import { DECISION_SOURCE_LABEL } from './CandidatesPage';

const DECISIONS = ['QUALIFIED', 'REJECTED', 'ON_HOLD', 'UNDER_REVIEW'];

function DecisionForm({ result, onSaved }) {
  const [serverError, setServerError] = useState(null);
  const mutation = useSetCandidateDecision();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      recruitment_status: DECISIONS.includes(result.recruitment_status) ? result.recruitment_status : 'QUALIFIED',
      reason: '',
    },
  });

  const onSubmit = async ({ recruitment_status, reason }) => {
    setServerError(null);
    try {
      await mutation.mutateAsync({
        candidateJobId: result.candidate_job_id,
        recruitment_status,
        reason: reason.trim(),
      });
      reset({ recruitment_status, reason: '' });
      onSaved('Decision saved');
    } catch (err) {
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4 border-t border-line pt-5">
      {serverError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}
      <Select label="Final decision" {...register('recruitment_status')}>
        {DECISIONS.map((s) => (
          <option key={s} value={s}>
            {titleCase(s)}
          </option>
        ))}
      </Select>
      <Textarea
        label="Reason"
        helper="Recorded with the decision for audit."
        error={errors.reason?.message}
        {...register('reason', {
          validate: (v) => v.trim().length >= 5 || 'Enter a reason for this decision',
        })}
      />
      <Button type="submit" loading={isSubmitting} className="w-full">
        Save decision
      </Button>
    </form>
  );
}

function ResultDetail({ result, canDecide, onSaved }) {
  const { candidate, job, interview, evaluation } = result;
  const score = evaluation.overall_score;
  const scoreBar = score >= 80 ? 'bg-success' : score >= 60 ? 'bg-warning' : 'bg-error';

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card title="Candidate">
          <DetailList
            items={[
              { label: 'Full name', value: candidate.full_name },
              { label: 'Email', value: candidate.email },
              { label: 'Phone', value: candidate.phone },
              { label: 'Location', value: candidate.location },
              {
                label: 'Experience',
                value: candidate.experience_years != null ? `${candidate.experience_years} yr${candidate.experience_years === 1 ? '' : 's'}` : '—',
              },
            ]}
          />
        </Card>

        <Card title="Job & interview">
          <DetailList
            items={[
              { label: 'Applied for', value: job.title },
              { label: 'Interview status', value: <StatusBadge status={interview.status} /> },
            ]}
          />
        </Card>

        <Card title="AI evaluation">
          {evaluation.status === 'COMPLETED' && score != null ? (
            <div className="mb-4">
              <p className="text-[28px] font-bold text-ink">
                {score}
                <span className="text-base font-normal text-ink-soft"> / 100</span>
              </p>
              <div className="mt-2">
                <ProgressBar label="Overall score" value={score} total={100} valueText={`${score}%`} barClass={scoreBar} />
              </div>
            </div>
          ) : (
            <p className="mb-4 text-sm text-ink-soft">The score will appear once the evaluation is complete.</p>
          )}
          <DetailList
            items={[
              { label: 'Evaluation status', value: <StatusBadge status={evaluation.status} /> },
              { label: 'AI recommendation', value: <StatusBadge status={evaluation.recommendation} /> },
            ]}
          />
          <p className="mt-3 text-xs text-ink-soft">
            The AI recommendation is advisory. The final decision is recorded separately.
          </p>
        </Card>
      </div>

      <div>
        <Card title="Recruitment decision">
          <DetailList
            items={[
              { label: 'Status', value: <StatusBadge status={result.recruitment_status} /> },
              {
                label: 'Decided by',
                value: DECISION_SOURCE_LABEL[result.decision_source] ?? titleCase(result.decision_source),
              },
              ...(result.decided_at ? [{ label: 'Decided on', value: formatDateTime(result.decided_at) }] : []),
            ]}
          />
          {result.reason && (
            <p className="mt-3 rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink">{result.reason}</p>
          )}
          {canDecide && <DecisionForm key={result.recruitment_status + result.decided_at} result={result} onSaved={onSaved} />}
        </Card>
      </div>
    </div>
  );
}

export default function CandidateDetailPage() {
  const { candidateJobId } = useParams();
  const { can } = useAuth();
  const query = useCandidate(candidateJobId);
  const [notice, showNotice] = useNotice();
  const name = query.data?.data.candidate.full_name;

  return (
    <Page>
      <Link
        to="/super-admin/candidates"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Candidate results
      </Link>

      <div className="mt-3">
        <PageHeader
          title={name ?? 'Candidate result'}
          subtitle={query.data ? `${query.data.data.job.title} · ${query.data.data.candidate.location}` : undefined}
        />
      </div>

      <NoticeBanner notice={notice} />

      <QueryBoundary query={query} skeleton={<div className="mt-6 rounded-card border border-line bg-surface"><BlockSkeleton rows={5} /></div>}>
        {(result) => <ResultDetail result={result} canDecide={can('results.decide')} onSaved={showNotice} />}
      </QueryBoundary>
    </Page>
  );
}