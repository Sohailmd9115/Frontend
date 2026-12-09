import { useState } from 'react';
import { Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import {
  useAiEvaluateInterview,
  useCancelInterview,
  useGenerateInvitation,
  useInterview,
} from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { DetailList, Modal, StatusBadge } from '../components/ui';
import { ErrorState, BlockSkeleton } from '../components/feedback';
import { AiEvaluationView, InlineError } from '../components/ai';
import { OPEN_INTERVIEW_STATUSES } from '../components/constants';
import { formatScore, formatUtcDateTime } from '../components/time';
import InvitationLink from './InvitationLink';

const ACTION = 'text-sm font-medium hover:underline';

function InvitationPanel({ interview }) {
  const [hours, setHours] = useState(72);
  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState('');
  const mutation = useGenerateInvitation();

  const generate = async () => {
    const value = Number(hours);
    if (!Number.isInteger(value) || value < 1 || value > 720) return setError('Enter whole hours from 1 to 720.');
    setError('');
    try {
      const res = await mutation.mutateAsync({ interviewId: interview.id, expires_in_hours: value });
      setInvitation(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44">
          <Input
            label="Expires after (hours)"
            type="number"
            min="1"
            max="720"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </div>
        <Button type="button" variant="secondary" loading={mutation.isPending} onClick={generate}>
          {interview.invitation_expires_at ? 'Generate new link' : 'Generate link'}
        </Button>
      </div>
      <InlineError>{error}</InlineError>
      {invitation && <InvitationLink invitation={invitation} />}
    </div>
  );
}

function AiPanel({ interview }) {
  const [consume, setConsume] = useState(false);
  const [cost, setCost] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const mutation = useAiEvaluateInterview();

  const run = async () => {
    const credits = Number(cost);
    if (consume && (!Number.isInteger(credits) || credits < 0 || credits > 100))
      return setError('Credit cost must be a whole number from 0 to 100.');
    setError('');
    try {
      const res = await mutation.mutateAsync({
        interviewId: interview.id,
        apply_to_interview: true,
        consume_credits: consume,
        ...(consume ? { credit_cost: credits } : {}),
      });
      setResult(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        Scores the submitted answers and copies the scores and summary onto this interview. Each run creates a new
        evaluation.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex h-10 items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={consume}
            onChange={(e) => setConsume(e.target.checked)}
            className="h-4 w-4 rounded border-slate-500"
          />
          Deduct credits
        </label>
        {consume && (
          <div className="w-28">
            <Input
              label="Credits"
              type="number"
              min="0"
              max="100"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
          </div>
        )}
        <Button type="button" loading={mutation.isPending} onClick={run}>
          <Bot className="h-4 w-4" aria-hidden="true" />
          Run AI evaluation
        </Button>
      </div>
      <InlineError>{error}</InlineError>
      {result && (
        <div className="rounded-lg border border-line p-4">
          <AiEvaluationView evaluation={result} />
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function Body({ interviewId, candidate, jobTitle, onReschedule, onEvaluate, onChanged }) {
  const query = useInterview(interviewId);
  const cancel = useCancelInterview();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState('');

  if (query.isPending) return <BlockSkeleton rows={5} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  const interview = query.data.data;
  const open = OPEN_INTERVIEW_STATUSES.includes(interview.status);
  const canCancel = !['CANCELLED', 'COMPLETED'].includes(interview.status);
  const responses = interview.responses ?? [];

  const doCancel = async () => {
    setError('');
    try {
      await cancel.mutateAsync(interview.id);
      onChanged('Interview cancelled');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <DetailList
        items={[
          {
            label: 'Candidate',
            value: candidate ? (
              <Link to={`/super-admin/results/${interview.candidate_id}`} className="text-primary hover:underline">
                {candidate.full_name}
              </Link>
            ) : (
              `#${interview.candidate_id}`
            ),
          },
          { label: 'Job', value: jobTitle ?? `#${interview.job_id}` },
          { label: 'Status', value: <StatusBadge status={interview.status} /> },
          { label: 'Scheduled', value: formatUtcDateTime(interview.scheduled_at) },
          { label: 'Duration', value: `${interview.duration_minutes} min` },
          { label: 'Type', value: titleCase(interview.interview_type) },
          {
            label: 'Link expires',
            value: interview.invitation_expires_at ? formatUtcDateTime(interview.invitation_expires_at) : null,
          },
          { label: 'Started', value: interview.started_at ? formatUtcDateTime(interview.started_at) : null },
          { label: 'Completed', value: interview.completed_at ? formatUtcDateTime(interview.completed_at) : null },
          { label: 'Overall score', value: formatScore(interview.overall_score) },
        ]}
      />
      {interview.summary && <p className="rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink">{interview.summary}</p>}

      <div className="flex flex-wrap items-center gap-5">
        {open && (
          <button type="button" className={`${ACTION} text-primary`} onClick={() => onReschedule(interview)}>
            Reschedule
          </button>
        )}
        <button type="button" className={`${ACTION} text-primary`} onClick={() => onEvaluate(interview)}>
          Manual evaluation
        </button>
        {canCancel &&
          (confirmCancel ? (
            <span className="flex items-center gap-3 text-sm">
              <span className="text-ink-soft">Cancel and invalidate the link?</span>
              <button type="button" className={`${ACTION} text-error-text`} disabled={cancel.isPending} onClick={doCancel}>
                {cancel.isPending ? 'Cancelling…' : 'Yes, cancel'}
              </button>
              <button type="button" className={`${ACTION} text-ink-soft`} onClick={() => setConfirmCancel(false)}>
                Keep
              </button>
            </span>
          ) : (
            <button type="button" className={`${ACTION} text-error-text`} onClick={() => setConfirmCancel(true)}>
              Cancel interview
            </button>
          ))}
      </div>
      <InlineError>{error}</InlineError>

      <Section title={`Candidate answers (${responses.length})`}>
        {responses.length === 0 ? (
          <p className="text-sm text-ink-soft">No answers submitted yet.</p>
        ) : (
          <ol className="space-y-3">
            {responses.map((r) => (
              <li key={r.id} className="rounded-lg border border-line p-4">
                <p className="text-sm font-medium text-ink">
                  {r.question_index + 1}. {r.question_text}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{r.answer_text}</p>
                <p className="mt-2 text-xs text-ink-soft">
                  Score: <span className="font-medium text-ink">{formatScore(r.score)}</span>
                  {r.evaluation_notes ? ` · ${r.evaluation_notes}` : ''}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Section>

      {open && (
        <Section title="Candidate link">
          <InvitationPanel interview={interview} />
        </Section>
      )}
      {interview.status === 'EXPIRED' && (
        <p className="text-sm text-ink-soft">
          This interview has expired and a new link will not work. Schedule a new interview instead.
        </p>
      )}

      <Section title="AI evaluation">
        <AiPanel interview={interview} />
      </Section>
    </div>
  );
}

export default function InterviewDetailModal({
  interviewId,
  candidate,
  jobTitle,
  onClose,
  onReschedule,
  onEvaluate,
  onChanged,
}) {
  return (
    <Modal open={Boolean(interviewId)} onClose={onClose} title={`Interview #${interviewId ?? ''}`} size="lg">
      {interviewId && (
        <Body
          key={interviewId}
          interviewId={interviewId}
          candidate={candidate}
          jobTitle={jobTitle}
          onReschedule={onReschedule}
          onEvaluate={onEvaluate}
          onChanged={onChanged}
        />
      )}
    </Modal>
  );
}
