import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Users, ShieldCheck, CreditCard, Layers, Repeat, Coins, PhoneCall, BarChart3, ScrollText } from 'lucide-react';
import { useMasterDashboard } from '@/api/masteradmin.hooks';
import { formatNumber, formatCurrency } from '@/utils/formatters';
import { Page, PageHeader, StatCard, Card, DetailList, StatusBadge, ProgressBar, Pagination } from '../components/ui';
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
      <PageHeader
        title="Platform overview"
        subtitle="Platform-wide KPIs and cross-company summary."
      />

      <div className="mt-6">
        <QueryBoundary query={query} skeleton={<StatsSkeleton count={4} />}>
          {(d) => {
            const creditsUsed = d.platformCredits.total - d.platformCredits.remaining;
            const activeRate = d.totalCompanies ? Math.round((d.activeCompanies / d.totalCompanies) * 100) : 0;
            const interviewCompletionRate = d.totalInterviews ? Math.round((d.completedInterviews / d.totalInterviews) * 100) : 0;

            return (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Total companies"
                    value={formatNumber(d.totalCompanies)}
                    hint={`${activeRate}% active (${d.activeCompanies} of ${d.totalCompanies})`}
                    Icon={Building2}
                  />
                  <StatCard
                    label="Total users"
                    value={formatNumber(d.totalUsers)}
                    hint="Super Admins & Admins"
                    Icon={Users}
                  />
                  <StatCard
                    label="Interviews completed"
                    value={formatNumber(d.completedInterviews)}
                    hint={`${interviewCompletionRate}% of ${formatNumber(d.totalInterviews)} total`}
                    Icon={ShieldCheck}
                  />
                  <StatCard
                    label="Monthly revenue"
                    value={formatCurrency(d.monthlyRevenueMinor, 'INR')}
                    hint={`Platform total: ${formatCurrency(d.totalRevenueMinor, 'INR')}`}
                    Icon={CreditCard}
                  />
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Platform Health" className="lg:col-span-2">
                    <div className="space-y-5">
                      <ProgressBar
                        label="Active companies"
                        value={d.activeCompanies}
                        total={d.totalCompanies}
                        barClass="bg-success"
                        valueText={`${d.activeCompanies} / ${d.totalCompanies} (${activeRate}%)`}
                      />
                      <ProgressBar
                        label="Suspended companies"
                        value={d.suspendedCompanies}
                        total={d.totalCompanies}
                        barClass="bg-warning"
                        valueText={`${d.suspendedCompanies} / ${d.totalCompanies}`}
                      />
                      <ProgressBar
                        label="Inactive companies"
                        value={d.inactiveCompanies}
                        total={d.totalCompanies}
                        barClass="bg-disabled"
                        valueText={`${d.inactiveCompanies} / ${d.totalCompanies}`}
                      />
                      <ProgressBar
                        label="Interview completion"
                        value={d.completedInterviews}
                        total={d.totalInterviews}
                        barClass="bg-info"
                        valueText={`${d.completedInterviews} / ${d.totalInterviews} (${interviewCompletionRate}%)`}
                      />
                    </div>
                    <p className="mt-5 text-sm text-ink-soft">
                      {formatNumber(d.totalInterviews)} interviews across all companies
                    </p>
                  </Card>

                  <Card title="Credits">
                    <p className="text-[28px] font-bold text-ink">{formatNumber(d.platformCredits.remaining)}</p>
                    <p className="mb-5 text-sm text-ink-soft">credits remaining platform-wide</p>
                    <ProgressBar
                      label="Used"
                      value={creditsUsed}
                      total={d.platformCredits.total}
                      valueText={`${formatNumber(creditsUsed)} / ${formatNumber(d.platformCredits.total)}`}
                    />
                  </Card>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Quick Stats">
                    <DetailList
                      items={[
                        { label: 'Total companies', value: formatNumber(d.totalCompanies) },
                        { label: 'Active', value: `${formatNumber(d.activeCompanies)} (${activeRate}%)` },
                        { label: 'Suspended', value: formatNumber(d.suspendedCompanies) },
                        { label: 'Inactive', value: formatNumber(d.inactiveCompanies) },
                      ]}
                    />
                  </Card>

                  <Card title="Interviews">
                    <DetailList
                      items={[
                        { label: 'Total', value: formatNumber(d.totalInterviews) },
                        { label: 'Completed', value: formatNumber(d.completedInterviews) },
                        { label: 'Failed', value: formatNumber(d.failedInterviews) },
                        { label: 'Completion rate', value: `${interviewCompletionRate}%` },
                      ]}
                    />
                  </Card>

                  <Card title="Revenue">
                    <DetailList
                      items={[
                        { label: 'Monthly', value: formatCurrency(d.monthlyRevenueMinor, 'INR') },
                        { label: 'Platform total', value: formatCurrency(d.totalRevenueMinor, 'INR') },
                        { label: 'Credits remaining', value: formatNumber(d.platformCredits.remaining) },
                        { label: 'Credits total', value: formatNumber(d.platformCredits.total) },
                      ]}
                    />
                  </Card>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Card title="Quick links">
                    <ul className="divide-y divide-line">
                      {QUICK_LINKS.map(({ label, to, Icon }) => (
                        <li key={to}>
                          <Link
                            to={to}
                            className="flex items-center justify-between py-3 text-sm font-medium text-ink hover:text-primary"
                          >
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