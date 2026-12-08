import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Coins, UserCog, Users } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';
import { daysUntil, formatDate, formatNumber, percent } from '@/utils/formatters';
import { useActivityFeed, useDashboard } from '@/api/super-admin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, ProgressBar, StatCard, StatusBadge } from '../components/ui';
import { BlockSkeleton, EmptyState, QueryBoundary, StatsSkeleton } from '../components/feedback';

const QUICK_LINKS = [
  { label: 'Manage admins', to: '/super-admin/admins' },
  { label: 'Review candidate results', to: '/super-admin/candidates' },
  { label: 'Billing & plans', to: '/super-admin/billing' },
  { label: 'Usage & payments', to: '/super-admin/usage' },
  { label: 'Audit logs', to: '/super-admin/audit-logs' },
];

function RecentActivity() {
  const query = useActivityFeed(10);

  return (
    <Card title="Recent activity" className="mt-6">
      <QueryBoundary query={query} skeleton={<BlockSkeleton rows={3} />}>
        {(events) =>
          events.length === 0 ? (
            <EmptyState title="No activity yet" message="Interviews, payments and admin actions will appear here." />
          ) : (
            <ul className="divide-y divide-line">
              {events.map((e, i) => (
                <li
                  key={`${e.source}-${e.entity_id}-${e.timestamp}-${i}`}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{e.description}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {titleCase(e.source)}
                      {e.actor_email && ` · ${e.actor_email}`}
                    </p>
                  </div>
                  <time dateTime={e.timestamp} className="shrink-0 text-xs text-ink-soft">
                    {formatDateTime(e.timestamp)}
                  </time>
                </li>
              ))}
            </ul>
          )
        }
      </QueryBoundary>
    </Card>
  );
}

function renewalHint(expiresAt) {
  const days = daysUntil(expiresAt);
  if (days == null) return null;
  if (days < 0) return 'Expired';
  return days === 0 ? 'Expires today' : `Expires in ${days} day${days === 1 ? '' : 's'}`;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const query = useDashboard();
  const firstName = user.full_name.split(' ')[0];
  const companyName = query.data?.data.company?.company_name;

  return (
    <Page>
      <PageHeader
        title="Company dashboard"
        subtitle={`Welcome back, ${firstName}.${companyName ? ` Showing data for ${companyName}.` : ''}`}
      />

      <div className="mt-6">
        <QueryBoundary query={query} skeleton={<StatsSkeleton />}>
          {(d) => {
            const { company, subscription, credits, team, recruitment } = d;
            const interviews = recruitment.interviews;
            const otherInterviews = Math.max(
              0,
              interviews.total - interviews.completed - interviews.scheduled
            );
            const expiresAt = subscription?.expires_at ?? subscription?.ends_at;

            return (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard label="Admins" value={formatNumber(team.admin_count)} Icon={UserCog} />
                  <StatCard
                    label="Candidates"
                    value={formatNumber(recruitment.candidates.total)}
                    Icon={Users}
                  />
                  <StatCard
                    label="Interviews completed"
                    value={formatNumber(interviews.completed)}
                    hint={`${percent(interviews.completed, interviews.total)}% of ${formatNumber(interviews.total)} total`}
                    Icon={CheckCircle2}
                  />
                  <StatCard
                    label="Credits remaining"
                    value={formatNumber(credits.balance)}
                    hint={`of ${formatNumber(credits.total_issued)} credits`}
                    Icon={Coins}
                  />
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Interviews" className="lg:col-span-2">
                    <div className="space-y-5">
                      <ProgressBar
                        label="Completed"
                        value={interviews.completed}
                        total={interviews.total}
                        barClass="bg-success"
                      />
                      <ProgressBar
                        label="Scheduled"
                        value={interviews.scheduled}
                        total={interviews.total}
                        barClass="bg-info"
                      />
                      <ProgressBar
                        label="Other (ongoing, cancelled, failed)"
                        value={otherInterviews}
                        total={interviews.total}
                        barClass="bg-disabled"
                      />
                    </div>
                    <p className="mt-5 text-sm text-ink-soft">
                      {formatNumber(interviews.total)} interviews in total
                      {interviews.average_score != null &&
                        ` · average score ${Math.round(interviews.average_score)}`}
                    </p>
                  </Card>

                  <Card title="Credits">
                    <p className="text-[28px] font-bold text-ink">{formatNumber(credits.balance)}</p>
                    <p className="mb-5 text-sm text-ink-soft">credits remaining</p>
                    <ProgressBar
                      label="Used"
                      value={credits.total_consumed}
                      total={credits.total_issued}
                      valueText={`${formatNumber(credits.total_consumed)} / ${formatNumber(credits.total_issued)}`}
                    />
                  </Card>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Company">
                    <DetailList
                      items={[
                        { label: 'Name', value: company.company_name },
                        { label: 'Status', value: <StatusBadge status={company.status} /> },
                        {
                          label: 'Team',
                          value: `${formatNumber(team.active_users)} active of ${formatNumber(team.total_users)}`,
                        },
                      ]}
                    />
                  </Card>

                  <Card title="Subscription">
                    {subscription ? (
                      <>
                        <DetailList
                          items={[
                            { label: 'Plan', value: subscription.plan_name ?? subscription.plan ?? '—' },
                            { label: 'Status', value: <StatusBadge status={subscription.status} /> },
                            { label: 'Expires', value: formatDate(expiresAt) },
                          ]}
                        />
                        {renewalHint(expiresAt) && (
                          <p className="mt-3 text-xs text-ink-soft">{renewalHint(expiresAt)}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-ink-soft">No active subscription.</p>
                    )}
                  </Card>

                  <Card title="Quick links">
                    <ul className="divide-y divide-line">
                      {QUICK_LINKS.map(({ label, to }) => (
                        <li key={to}>
                          <Link
                            to={to}
                            className="flex items-center justify-between py-3 text-sm font-medium text-ink hover:text-primary"
                          >
                            {label}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </>
            );
          }}
        </QueryBoundary>
      </div>

      <RecentActivity />
    </Page>
  );
}