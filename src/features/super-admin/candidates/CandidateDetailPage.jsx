import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { apiErrorMessage } from '@/api/super-admin.api';
import {
  useCandidate,
  useRecordAuditLog,
  useSetCandidateDecision,
  useUpdateCandidateStatus,
} from '@/api/super-admin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, StatusBadge, Textarea } from '../components/ui';
import { BlockSkeleton, NoticeBanner, QueryBoundary, useNotice } from '../components/feedback';
import { usePortalBase } from '../components/portal';

const DECISIONS = ['SELECTED', 'REJECTED', 'HOLD'];

const RECRUITMENT_STATUSES = [
  'APPLIED',
  'INVITED',
  'IN_PROGRESS',
  'COMPLETED',
  'SHORTLISTED',
  'REJECTED',
  'HIRED',
  'ON_HOLD',
];

const withProtocol = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

function StatusForm({ result, onSaved }) {
  const [status, setStatus] = useState(result.recruitment_status);
  const [serverError, setServerError] = useState(null);
  const mutation = useUpdateCandidateStatus();

  const unchanged = status === result.recruitment_status;

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    try {
      await mutation.mutateAsync({ candidateId: result.id, recruitment_status: status });
      onSaved('Status updated');
    } catch (err) {
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4 border-t border-line pt-5">
      {serverError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}
      <Select label="Update recruitment status" value={status} onChange={(e) => setStatus(e.target.value)}>
        {RECRUITMENT_STATUSES.map((s) => (
          <option key={s} value={s}>
            {titleCase(s)}
          </option>
        ))}
      </Select>
      <Button type="submit" loading={mutation.isPending} disabled={unchanged} className="w-full">
        Update status
      </Button>
    </form>
  );
}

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
      final_decision: DECISIONS.includes(result.final_decision) ? result.final_decision : 'SELECTED',
      recruitment_status: result.recruitment_status,
      decision_notes: '',
    },
  });

  const onSubmit = async ({ final_decision, recruitment_status, decision_notes }) => {
    setServerError(null);
    try {
      await mutation.mutateAsync({
        candidateJobId: result.id,
        final_decision,
        recruitment_status,
        decision_notes: decision_notes.trim(),
      });
      reset({ final_decision, recruitment_status, decision_notes: '' });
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
      <Select label="Final decision" {...register('final_decision')}>
        {DECISIONS.map((s) => (
          <option key={s} value={s}>
            {titleCase(s)}
          </option>
        ))}
      </Select>
      <Select label="Recruitment status" {...register('recruitment_status')}>
        {RECRUITMENT_STATUSES.map((s) => (
          <option key={s} value={s}>
            {titleCase(s)}
          </option>
        ))}
      </Select>
      <Textarea
        label="Notes"
        helper="Recorded with the decision for audit."
        error={errors.decision_notes?.message}
        {...register('decision_notes', {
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
  const skills = (result.skills ?? []).filter((s) => s && s.trim());

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card title="Candidate">
          <DetailList
            items={[
              { label: 'Full name', value: result.full_name },
              { label: 'Email', value: result.email },
              { label: 'Phone', value: result.phone || '—' },
              {
                label: 'Experience',
                value:
                  result.experience_years != null
                    ? `${result.experience_years} yr${result.experience_years === 1 ? '' : 's'}`
                    : '—',
              },
              { label: 'Skills', value: skills.length ? skills.join(', ') : '—' },
              { label: 'Source', value: titleCase(result.source ?? '') || '—' },
              {
                label: 'Resume',
                value: result.resume_url ? (
                  <a
                    href={withProtocol(result.resume_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    View resume
                  </a>
                ) : (
                  '—'
                ),
              },
              { label: 'Added on', value: formatDateTime(result.created_at) },
            ]}
          />
          {result.notes && (
            <p className="mt-3 rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink">{result.notes}</p>
          )}
        </Card>

        <Card title="Application">
          <DetailList
            items={[
              { label: 'Job', value: `Job #${result.job_id}` },
              { label: 'Recruitment status', value: <StatusBadge status={result.recruitment_status} /> },
            ]}
          />
          {canDecide && (
            <StatusForm key={`${result.recruitment_status}-${result.updated_at}`} result={result} onSaved={onSaved} />
          )}
        </Card>
      </div>

      <div>
        <Card title="Final decision">
          <DetailList
            items={[
              { label: 'Decision', value: <StatusBadge status={result.final_decision} /> },
              ...(result.decided_by ? [{ label: 'Decided by', value: `User #${result.decided_by}` }] : []),
              ...(result.decided_at ? [{ label: 'Decided on', value: formatDateTime(result.decided_at) }] : []),
            ]}
          />
          {result.decision_notes && (
            <p className="mt-3 rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink">{result.decision_notes}</p>
          )}
          {canDecide && (
            <DecisionForm
              key={`${result.final_decision}-${result.recruitment_status}-${result.updated_at}`}
              result={result}
              onSaved={onSaved}
            />
          )}
        </Card>
      </div>
    </div>
  );
}

export default function CandidateDetailPage() {
  const { candidateJobId } = useParams();
  const base = usePortalBase();
  const { can } = useAuth();
  const query = useCandidate(candidateJobId);
  const [notice, showNotice] = useNotice();
  const name = query.data?.data.full_name;
  const candidateId = query.data?.data.id;

  // Record one CANDIDATE_PROFILE_VIEWED audit event per candidate opened. A failed log never blocks the page.
  const recordAuditLog = useRecordAuditLog();
  const loggedId = useRef(null);
  useEffect(() => {
    if (!candidateId || loggedId.current === candidateId) return;
    loggedId.current = candidateId;
    recordAuditLog.mutate({
      action: 'CANDIDATE_PROFILE_VIEWED',
      entity_type: 'CANDIDATE',
      entity_id: candidateId,
      description: 'Viewed candidate profile from candidate results page',
      metadata_json: { page: 'candidate-detail' },
    });
  }, [candidateId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Page>
      <Link
        to={base === '/admin' ? '/admin/results' : '/super-admin/candidates'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {base === '/admin' ? 'Results' : 'Candidate results'}
      </Link>

      <div className="mt-3">
        <PageHeader
          title={name ?? 'Candidate result'}
          subtitle={query.data ? `Job #${query.data.data.job_id}` : undefined}
        />
      </div>

      <NoticeBanner notice={notice} />

      <QueryBoundary query={query} skeleton={<div className="mt-6 rounded-card border border-line bg-surface"><BlockSkeleton rows={5} /></div>}>
        {(result) => <ResultDetail result={result} canDecide={can('results.decide')} onSaved={showNotice} />}
      </QueryBoundary>
    </Page>
  );
}