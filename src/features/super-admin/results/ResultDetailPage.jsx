import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bot } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useAiScreenCandidate, useCandidateAiEvaluations, useCandidateResult } from '@/api/super-admin.hooks';
import { formatDate, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, StatusBadge, Textarea } from '../components/ui';
import { BlockSkeleton, ErrorState, NoticeBanner, useNotice } from '../components/feedback';
import { AiEvaluationView, InlineError, RecommendationBadge } from '../components/ai';
import { formatScore, formatUtcDateTime, utc } from '../components/time';
import InterviewRecordings from '../components/InterviewRecordings';

// Credits taken from the company balance for every resume screening.
const SCREENING_CREDIT_COST = 1;

function ScreeningForm({ candidateId, onDone }) {
  const [resumeText, setResumeText] = useState('');
  const [error, setError] = useState('');
  const mutation = useAiScreenCandidate();

  const run = async () => {
    setError('');
    try {
      await mutation.mutateAsync({
        candidateId,
        ...(resumeText.trim() ? { resume_text: resumeText.trim() } : {}),
        consume_credits: true,
        credit_cost: SCREENING_CREDIT_COST,
      });
      setResumeText('');
      onDone(`Resume screening complete. ${SCREENING_CREDIT_COST} credit(s) deducted.`);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-line p-4">
      <Textarea
        label="Resume text (optional)"
        helper="Plain text only. Skills, experience and notes on the candidate are always used."
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-soft">
          Screening uses {SCREENING_CREDIT_COST} credit(s) from the company balance.
        </p>
        <Button type="button" loading={mutation.isPending} onClick={run}>
          <Bot className="h-4 w-4" aria-hidden="true" />
          Screen candidate
        </Button>
      </div>
      <InlineError>{error}</InlineError>
    </div>
  );
}

function AiEvaluations({ candidateId, onNotice }) {
  const query = useCandidateAiEvaluations(candidateId);
  const evaluations = query.data?.data?.ai_evaluations ?? [];

  return (
    <Card title="AI evaluations">
      <div className="space-y-4">
        <ScreeningForm candidateId={candidateId} onDone={onNotice} />
        {query.isPending ? (
          <BlockSkeleton rows={2} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : evaluations.length === 0 ? (
          <p className="text-sm text-ink-soft">No AI evaluations yet.</p>
        ) : (
          evaluations.map((ev) => (
            <details key={ev.id} className="rounded-lg border border-line">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="font-medium text-ink">{titleCase(ev.evaluation_type)}</span>
                <span className="text-ink-soft">{formatScore(ev.overall_score)} / 100</span>
                <RecommendationBadge value={ev.recommendation} />
                <span className="ml-auto text-xs text-ink-soft">{formatUtcDateTime(ev.created_at)}</span>
              </summary>
              <div className="border-t border-line p-4">
                <AiEvaluationView evaluation={ev} />
              </div>
            </details>
          ))
        )}
      </div>
    </Card>
  );
}

function Interviews({ interviews }) {
  return (
    <Card title={`Interviews (${interviews.length})`}>
      {interviews.length === 0 ? (
        <p className="text-sm text-ink-soft">No interviews yet.</p>
      ) : (
        <div className="space-y-3">
          {interviews.map((i) => (
            <details key={i.id} className="rounded-lg border border-line" open={interviews.length === 1}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <span className="font-medium text-ink">Interview #{i.id}</span>
                <StatusBadge status={i.status} />
                <span className="text-ink-soft">Score {formatScore(i.overall_score)}</span>
                <span className="ml-auto text-xs text-ink-soft">{formatUtcDateTime(i.scheduled_at)}</span>
              </summary>
              <div className="space-y-3 border-t border-line p-4">
                {i.summary && <p className="text-sm text-ink">{i.summary}</p>}
                <InterviewRecordings interviewId={i.id} />
                {(i.responses ?? []).length === 0 ? (
                  <p className="text-sm text-ink-soft">No answers submitted.</p>
                ) : (
                  i.responses.map((r) => (
                    <div key={r.id} className="rounded-lg bg-canvas p-3">
                      <p className="text-sm font-medium text-ink">
                        {r.question_index + 1}. {r.question_text}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-ink-soft">{r.answer_text}</p>
                      <p className="mt-1 text-xs text-ink-soft">
                        Score: <span className="font-medium text-ink">{formatScore(r.score)}</span>
                        {r.evaluation_notes ? ` · ${r.evaluation_notes}` : ''}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </details>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function ResultDetailPage() {
  const { candidateId } = useParams();
  const query = useCandidateResult(candidateId);
  const [notice, showNotice] = useNotice();

  return (
    <Page>
      <Link to="/super-admin/results" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to results
      </Link>

      {query.isPending ? (
        <div className="mt-6 rounded-card border border-line bg-surface">
          <BlockSkeleton rows={6} />
        </div>
      ) : query.isError ? (
        <div className="mt-6 rounded-card border border-line bg-surface">
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        </div>
      ) : (
        (() => {
          const { candidate, job, interviews } = query.data.data;
          return (
            <>
              <div className="mt-4">
                <PageHeader
                  title={candidate.full_name}
                  subtitle={`${candidate.email}${job ? ` · ${job.title}` : ''}`}
                  action={
                    <Link
                      to={`/super-admin/candidates/${candidate.id}`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Open candidate profile
                    </Link>
                  }
                />
              </div>
              <NoticeBanner notice={notice} />

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Card title="Candidate">
                  <DetailList
                    items={[
                      { label: 'Recruitment status', value: <StatusBadge status={candidate.recruitment_status} /> },
                      { label: 'Final decision', value: <StatusBadge status={candidate.final_decision} /> },
                      { label: 'Phone', value: candidate.phone },
                      {
                        label: 'Experience',
                        value: candidate.experience_years != null ? `${candidate.experience_years} years` : null,
                      },
                      { label: 'Source', value: titleCase(candidate.source) },
                      { label: 'Added', value: formatDate(utc(candidate.created_at)) },
                    ]}
                  />
                  {candidate.skills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {candidate.skills.map((s) => (
                        <span key={s} className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {candidate.decision_notes && <p className="mt-4 text-sm text-ink-soft">{candidate.decision_notes}</p>}
                </Card>

                <Card title="Job">
                  {job ? (
                    <DetailList
                      items={[
                        { label: 'Title', value: job.title },
                        { label: 'Department', value: job.department },
                        { label: 'Location', value: job.location },
                        { label: 'Status', value: <StatusBadge status={job.status} /> },
                        { label: 'Questions', value: job.questions?.length ?? 0 },
                      ]}
                    />
                  ) : (
                    <p className="text-sm text-ink-soft">No job linked.</p>
                  )}
                </Card>
              </div>

              <div className="mt-6 space-y-6">
                <Interviews interviews={interviews ?? []} />
                <AiEvaluations candidateId={candidate.id} onNotice={showNotice} />
              </div>
            </>
          );
        })()
      )}
    </Page>
  );
}