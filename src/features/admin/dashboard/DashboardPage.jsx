import { Bell, Briefcase, Users, Video } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useAdminDashboard } from '@/api/admin.hooks';
import { formatDateTime, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, StatCard } from '../../super-admin/components/ui';
import { EmptyState, ErrorState, StatsSkeleton } from '../../super-admin/components/feedback';

// The API sends null until there is at least one score.
const score = (value) => (value == null ? 'No scores yet' : formatNumber(value));

// { APPLIED: 1 } -> rows for DetailList
function CountList({ counts, emptyText }) {
  const entries = Object.entries(counts ?? {});
  if (!entries.length) return <p className="text-sm text-ink-soft">{emptyText}</p>;
  return (
    <DetailList
      items={entries.map(([key, value]) => ({ label: titleCase(key), value: formatNumber(value) }))}
    />
  );
}

function DashboardContent({ data }) {
  const { jobs, candidates, interviews, ai_evaluations: ai, notifications } = data;
  const upcoming = interviews.upcoming ?? [];

  return (
    <>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Jobs" value={formatNumber(jobs.total)} Icon={Briefcase}
          hint={`${jobs.open} open, ${jobs.closed} closed, ${jobs.created_by_me} created by me`} />
        <StatCard label="Candidates" value={formatNumber(candidates.total)} Icon={Users} />
        <StatCard label="Interviews" value={formatNumber(interviews.total)} Icon={Video}
          hint={`${interviews.completed} completed, ${interviews.scheduled} scheduled`} />
        <StatCard label="Unread notifications" value={formatNumber(notifications.unread_count)}
          Icon={Bell} hint={`Pending reminders: ${notifications.pending_reminders}`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card title="Candidate status">
          <CountList counts={candidates.status_counts} emptyText="No candidates yet." />
        </Card>
        <Card title="Candidate decisions">
          <CountList counts={candidates.decision_counts} emptyText="No decisions yet." />
        </Card>
        <Card title="Interview progress">
          <DetailList
            items={[
              { label: 'Invited', value: formatNumber(interviews.invited) },
              { label: 'Scheduled', value: formatNumber(interviews.scheduled) },
              { label: 'In progress', value: formatNumber(interviews.in_progress) },
              { label: 'Completed', value: formatNumber(interviews.completed) },
              { label: 'Pending evaluation', value: formatNumber(interviews.pending_evaluation) },
              { label: 'Average score', value: score(interviews.average_score) },
            ]}
          />
        </Card>
        <Card title="AI evaluations">
          <DetailList
            items={[
              { label: 'Total', value: formatNumber(ai.total) },
              { label: 'Average score', value: score(ai.average_score) },
            ]}
          />
        </Card>
      </div>

      <Card title="Upcoming interviews" className="mt-4">
        {!upcoming.length ? (
          <EmptyState title="No upcoming interviews" />
        ) : (
          // The sample response has an empty list, so these field names are assumed.
          <ul className="divide-y divide-line">
            {upcoming.map((item, i) => (
              <li key={item.id ?? i} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span className="text-ink">
                  {item.candidate_name ?? `Interview ${item.id ?? i + 1}`}
                  {item.job_title && <span className="text-ink-soft">, {item.job_title}</span>}
                </span>
                <span className="text-ink-soft">{formatDateTime(item.scheduled_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

export default function DashboardPage() {
  const query = useAdminDashboard();

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        subtitle="Jobs, candidates and interviews for your company."
        action={
          <Button variant="secondary" loading={query.isFetching} onClick={() => query.refetch()}>
            Refresh
          </Button>
        }
      />
      {query.isPending ? (
        <div className="mt-6"><StatsSkeleton /></div>
      ) : query.isError ? (
        <div className="mt-6 rounded-card border border-line bg-surface">
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        </div>
      ) : (
        <DashboardContent data={query.data} />
      )}
    </Page>
  );
}
