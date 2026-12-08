import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Users, ShieldCheck, CreditCard, Layers, Repeat, Coins, PhoneCall, BarChart3, ScrollText } from 'lucide-react';
import { useMasterDashboard } from '@/api/masteradmin.hooks';
import { formatCurrency, formatDate, formatNumber, percent } from '@/utils/formatters';
import { Page, PageHeader, StatCard, Card, DetailList, StatusBadge, ProgressBar } from '../components/ui';
import { QueryBoundary, StatsSkeleton } from '../components/feedback';

const QUICK_LINKS = [
  { label: 'Company Management', to: '/master/companies', Icon: Building2 },
  { label: 'Super Admin Management', to: '/master/super-admins', Icon: ShieldCheck },
  { label: 'Subscription Management', to: '/master/subscriptions', Icon: Repeat },
  { label: 'Plan Management', to: '/master/plans', Icon: Layers },
  { label: 'Payment Management', to: '/master/payments', Icon: CreditCard },
  { label: 'Credit Management', to: '/master/credits', Icon: Coins },
  { label: 'AI Calling Overview', to: '/master/ai-calls', Icon: PhoneCall },
  { label: 'Analytics & Reports', to: '/master/reports', Icon: BarChart3 },
  { label: 'Security & Audit Logs', to: '/master/audit-logs', Icon: ScrollText },
];

export default function DashboardPage() {
  const query = useMasterDashboard();

  return (
    <Page>
      <PageHeader title="Platform overview" subtitle="Platform-wide KPIs and cross-company summary." />

      <div className="mt-6">
        <QueryBoundary query={query} skeleton={<StatsSkeleton count={4} />}>
          {({ data: d }) => {
            const { companies, users, subscriptions, billing, credits, recruitment } = d;
            const interviews = recruitment.interviews;
            const byRole = users.by_role ?? {};

            return (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Total companies"
                    value={formatNumber(companies.total)}
                    hint={`${percent(companies.active, companies.total)}% active (${companies.active} of ${companies.total})`}
                    Icon={Building2}
                  />
                  <StatCard label="Total users" value={formatNumber(users.total)} hint={`${formatNumber(users.active)} active`} Icon={Users} />
                  <StatCard
                    label="Interviews completed"
                    value={formatNumber(interviews.completed)}
                    hint={`${percent(interviews.completed, interviews.total)}% of ${formatNumber(interviews.total)} total`}
                    Icon={ShieldCheck}
                  />
                  <StatCard
                    label="Total revenue"
                    value={formatCurrency(billing.total_revenue, 'INR')}
                    hint={`${formatNumber(billing.successful_payments)} successful payments`}
                    Icon={CreditCard}
                  />
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Platform health" className="lg:col-span-2">
                    <div className="space-y-5">
                      <ProgressBar label="Active companies" value={companies.active} total={companies.total} barClass="bg-success" valueText={`${companies.active} / ${companies.total}`} />
                      <ProgressBar label="Inactive companies" value={companies.inactive} total={companies.total} barClass="bg-disabled" valueText={`${companies.inactive} / ${companies.total}`} />
                      <ProgressBar label="Active subscriptions" value={subscriptions.active} total={subscriptions.total} barClass="bg-info" valueText={`${subscriptions.active} / ${subscriptions.total}`} />
                      <ProgressBar label="Interview completion" value={interviews.completed} total={interviews.total} valueText={`${interviews.completed} / ${interviews.total}`} />
                    </div>
                    <p className="mt-5 text-sm text-ink-soft">
                      {formatNumber(recruitment.jobs.open)} open jobs · {formatNumber(recruitment.candidates.total)} candidates
                      {interviews.average_score != null && ` · average interview score ${Math.round(interviews.average_score)}`}
                    </p>
                  </Card>

                  <Card title="Credits">
                    <p className="text-[28px] font-bold text-ink">{formatNumber(credits.total_balance)}</p>
                    <p className="mb-5 text-sm text-ink-soft">credits remaining platform-wide</p>
                    <ProgressBar
                      label="Used"
                      value={credits.total_consumed}
                      total={credits.total_issued}
                      valueText={`${formatNumber(credits.total_consumed)} / ${formatNumber(credits.total_issued)}`}
                    />
                  </Card>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Users by role">
                    <DetailList
                      items={[
                        { label: 'Super Admins', value: formatNumber(byRole.SUPER_ADMIN ?? 0) },
                        { label: 'Admins', value: formatNumber(byRole.ADMIN ?? 0) },
                        { label: 'Master Admins', value: formatNumber(byRole.MASTER_ADMIN ?? 0) },
                      ]}
                    />
                  </Card>
                  <Card title="Subscriptions">
                    <DetailList
                      items={[
                        { label: 'Total', value: formatNumber(subscriptions.total) },
                        { label: 'Active', value: formatNumber(subscriptions.active) },
                        { label: 'Pending payment', value: formatNumber(subscriptions.pending_payment) },
                        { label: 'Cancelled', value: formatNumber(subscriptions.cancelled) },
                      ]}
                    />
                  </Card>
                  <Card title="Billing">
                    <DetailList
                      items={[
                        { label: 'Total revenue', value: formatCurrency(billing.total_revenue, 'INR') },
                        { label: 'Successful payments', value: formatNumber(billing.successful_payments) },
                        { label: 'Pending payments', value: formatNumber(billing.pending_payments) },
                        { label: 'Failed payments', value: formatNumber(billing.failed_payments) },
                        { label: 'Invoices', value: formatNumber(billing.total_invoices) },
                      ]}
                    />
                  </Card>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Recent companies">
                    {d.recent_companies.length === 0 ? (
                      <p className="text-sm text-ink-soft">No companies yet.</p>
                    ) : (
                      <ul className="divide-y divide-line">
                        {d.recent_companies.map((c) => (
                          <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-ink">{c.company_name}</p>
                              <p className="text-xs text-ink-soft">{formatDate(c.created_at)}</p>
                            </div>
                            <StatusBadge status={c.status} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                  <Card title="Recent payments">
                    {d.recent_payments.length === 0 ? (
                      <p className="text-sm text-ink-soft">No payments yet.</p>
                    ) : (
                      <ul className="divide-y divide-line">
                        {d.recent_payments.map((p) => (
                          <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ink">{formatCurrency(p.amount, p.currency)}</p>
                              <p className="text-xs text-ink-soft">Company #{p.company_id} · {formatDate(p.paid_at ?? p.created_at)}</p>
                            </div>
                            <StatusBadge status={p.status} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                  <Card title="Quick links">
                    <ul className="divide-y divide-line">
                      {QUICK_LINKS.map(({ label, to, Icon }) => (
                        <li key={to}>
                          <Link to={to} className="flex items-center justify-between py-3 text-sm font-medium text-ink hover:text-primary">
                            <span className="flex items-center gap-2">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                              {label}
                            </span>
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
    </Page>
  );
}