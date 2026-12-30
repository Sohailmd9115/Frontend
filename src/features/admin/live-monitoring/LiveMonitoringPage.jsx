import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, Info } from 'lucide-react';
import Button from '@/components/ui/Button';
import {
  useActiveInterviews, useAdminCandidates, useInterviewEvents, useInterviewSummary, useJobs,
} from '@/api/admin.hooks';
import { formatNumber, titleCase } from '@/utils/formatters';
import { formatUtcDateTime } from '../../super-admin/components/time';
import { Card, DetailList, Page, PageHeader, StatCard } from '../../super-admin/components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../../super-admin/components/feedback';
import { AdminLiveCall } from '../../live/LiveVideo';
import { RECORDING } from '../../candidate/proctoring/config';

// Interview Live Monitoring API Contract: GET /monitoring/active, /interviews/{id}/events and
// /interviews/{id}/summary. The backend has no push channel, so the hooks poll.

const confidenceText = (value) => (value == null ? null : `${Math.round(Number(value) * 100)}%`);

function ActiveList({ query, candidateName, jobTitle, selectedId, onSelect }) {
  if (query.isPending) return <BlockSkeleton rows={3} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  const rows = Array.isArray(query.data) ? query.data : [];
  if (!rows.length) {
    return (
      <EmptyState
        title="No interviews in progress"
        message="Interviews appear here once a candidate starts. This list refreshes every 10 seconds."
      />
    );
  }
  return (
    <ul className="space-y-2">
      {rows.map((item) => (
        <li key={item.interview_id}>
          <button
            type="button"
            onClick={() => onSelect(item.interview_id)}
            aria-pressed={selectedId === item.interview_id}
            className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
              selectedId === item.interview_id
                ? 'border-primary bg-primary-light'
                : 'border-line bg-surface hover:bg-canvas'
            }`}
          >
            <span className="block font-medium text-ink">{candidateName(item.candidate_id)}</span>
            <span className="block text-ink-soft">{jobTitle(item.job_id)}</span>
            <span className="block text-xs text-ink-soft">
              Interview #{item.interview_id}, started {formatUtcDateTime(item.started_at)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function EventLog({ query }) {
  if (query.isPending) return <BlockSkeleton rows={3} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  const events = Array.isArray(query.data) ? [...query.data].reverse() : []; // newest first
  if (!events.length) return <EmptyState title="No events reported yet" />;
  return (
    <ul className="divide-y divide-line">
      {events.map((e) => (
        <li key={e.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-text" aria-hidden="true" />
            <div>
              <p className="font-medium text-ink">{titleCase(e.event_type)}</p>
              {e.details?.message && <p className="text-ink-soft">{e.details.message}</p>}
              {confidenceText(e.confidence) && (
                <p className="text-xs text-ink-soft">Confidence {confidenceText(e.confidence)}</p>
              )}
            </div>
          </div>
          <span className="text-ink-soft">{formatUtcDateTime(e.created_at)}</span>
        </li>
      ))}
    </ul>
  );
}

function Detail({ interviewId, active, title }) {
  const summary = useInterviewSummary(interviewId);
  const events = useInterviewEvents(interviewId);
  const counts = Object.entries(summary.data?.event_counts ?? {});

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            active ? 'bg-success-bg text-success-text' : 'bg-line text-ink-soft'
          }`}
        >
          {active ? 'In progress' : 'No longer in progress'}
        </span>
      </div>
      <AdminLiveCall interviewId={interviewId} active={active} />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Total events"
          value={summary.isPending ? '…' : formatNumber(summary.data?.total_events)}
          Icon={Activity}
        />
        <Card title="Events by type">
          {summary.isError ? (
            <ErrorState error={summary.error} onRetry={() => summary.refetch()} />
          ) : counts.length ? (
            <DetailList items={counts.map(([k, v]) => ({ label: titleCase(k), value: formatNumber(v) }))} />
          ) : (
            <p className="text-sm text-ink-soft">{summary.isPending ? 'Loading…' : 'No events yet.'}</p>
          )}
        </Card>
      </div>
      <Card title="Event history">
        <EventLog query={events} />
      </Card>
    </div>
  );
}

export default function LiveMonitoringPage() {
  const [selectedId, setSelectedId] = useState(null);
  const active = useActiveInterviews();
  const candidates = useAdminCandidates();
  const jobs = useJobs({ limit: 200 });

  // The active list only carries ids, so names come from the candidate and job lists.
  const names = useMemo(
    () => ({
      candidates: Object.fromEntries((candidates.data ?? []).map((c) => [c.id, c.full_name])),
      jobs: Object.fromEntries((jobs.data ?? []).map((j) => [j.id, j.title])),
    }),
    [candidates.data, jobs.data]
  );
  const candidateName = (id) => names.candidates[id] ?? `Candidate #${id}`;
  const jobTitle = (id) => names.jobs[id] ?? `Job #${id}`;

  const rows = Array.isArray(active.data) ? active.data : [];
  const selected = rows.find((r) => r.interview_id === selectedId);

  return (
    <Page>
      <PageHeader
        title="Live Monitoring"
        subtitle="Interviews in progress and the events reported from the candidate's browser."
        action={
          <Button variant="secondary" loading={active.isFetching} onClick={() => active.refetch()}>
            Refresh
          </Button>
        }
      />

      <p className="mt-4 flex items-start gap-2 rounded-lg bg-info-bg px-3 py-2 text-sm text-info-text">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        These events are indicators reported by the candidate&rsquo;s browser, not proof of misconduct.
        Review them before any decision.{' '}
        {RECORDING
          ? 'Interview video is recorded and can be played from the candidate\u2019s result page once the interview is complete.'
          : 'No video or screenshots are collected.'}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card title="Active interviews">
          <ActiveList
            query={active}
            candidateName={candidateName}
            jobTitle={jobTitle}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </Card>

        {selectedId ? (
          <Detail
            key={selectedId}
            interviewId={selectedId}
            active={Boolean(selected)}
            title={
              selected
                ? `${candidateName(selected.candidate_id)}, ${jobTitle(selected.job_id)}`
                : `Interview #${selectedId}`
            }
          />
        ) : (
          <div className="rounded-card border border-line bg-surface">
            <EmptyState title="Select an interview" message="Pick one from the list to see its events." />
          </div>
        )}
      </div>
    </Page>
  );
}