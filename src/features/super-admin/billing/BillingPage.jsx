import { Check, Coins, CreditCard, FileText, TrendingUp } from 'lucide-react';
import { useBillingOverview, usePlans, useSubscription } from '@/api/super-admin.hooks';
import { formatCurrency, formatDate, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, ProgressBar, StatCard, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, QueryBoundary, StatsSkeleton } from '../components/feedback';

const PERIOD = { MONTHLY: 'month', QUARTERLY: 'quarter', YEARLY: 'year' };

// The analytics response has no currency field, so amounts use this one.
const DEFAULT_CURRENCY = 'INR';

function PlanCard({ plan, isCurrent }) {
  return (
    <div
      className={`flex flex-col rounded-card border bg-surface p-6 ${
        isCurrent ? 'border-primary ring-1 ring-primary' : 'border-line'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
        {isCurrent && (
          <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary">
            Current plan
          </span>
        )}
      </div>
      <p className="mt-3 text-[28px] font-bold text-ink">
        {formatCurrency(plan.price, plan.currency)}
        <span className="text-sm font-normal text-ink-soft">
          {' '}
          / {PERIOD[plan.billing_period] ?? titleCase(plan.billing_period).toLowerCase()}
        </span>
      </p>
      <p className="mt-1 text-sm text-ink-soft">{formatNumber(plan.credit_limit)} credits included</p>
      <ul className="mt-4 space-y-2 border-t border-line pt-4">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-sm text-ink">
            <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            {titleCase(feature)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BillingPage() {
  const overview = useBillingOverview();
  const plans = usePlans();
  const subscription = useSubscription();
  const currentPlanName = subscription.data?.data?.current?.plan_name;

  return (
    <Page>
      <PageHeader title="Billing & plans" subtitle="Your subscription, credits and the plans available to you." />

      <div className="mt-6">
        <QueryBoundary query={overview} skeleton={<StatsSkeleton />}>
          {({ payments, invoices, credits }) => (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Credit balance"
                value={formatNumber(credits.total_balance)}
                hint="credits available"
                Icon={Coins}
              />
              <StatCard
                label="Credits consumed"
                value={formatNumber(credits.total_consumed)}
                hint={`of ${formatNumber(credits.total_issued)} credits issued`}
                Icon={TrendingUp}
              />
              <StatCard
                label="Total revenue"
                value={formatCurrency(payments.total_revenue, DEFAULT_CURRENCY)}
                hint={`${formatCurrency(payments.pending_amount, DEFAULT_CURRENCY)} pending`}
                Icon={CreditCard}
              />
              <StatCard
                label="Invoices"
                value={formatNumber(invoices.total)}
                hint={`${formatCurrency(invoices.total_invoiced_amount, DEFAULT_CURRENCY)} invoiced`}
                Icon={FileText}
              />
            </div>
          )}
        </QueryBoundary>
      </div>

      <section className="mt-8" aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="text-base font-semibold text-ink">
          Available plans
        </h2>
        <div className="mt-4">
          <QueryBoundary
            query={plans}
            skeleton={<div className="rounded-card border border-line bg-surface"><BlockSkeleton rows={3} /></div>}
          >
            {(list) =>
              list.length === 0 ? (
                <div className="rounded-card border border-line bg-surface">
                  <EmptyState title="No plans available" />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} isCurrent={plan.name === currentPlanName} />
                  ))}
                </div>
              )
            }
          </QueryBoundary>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="subscription-heading">
        <h2 id="subscription-heading" className="text-base font-semibold text-ink">
          Subscription
        </h2>
        <div className="mt-4">
          <QueryBoundary
            query={subscription}
            skeleton={<div className="rounded-card border border-line bg-surface"><BlockSkeleton rows={4} /></div>}
          >
            {({ current, history }) => (
              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Current subscription">
                  <DetailList
                    items={[
                      { label: 'Plan', value: current.plan_name },
                      { label: 'Status', value: <StatusBadge status={current.status} /> },
                      { label: 'Started', value: formatDate(current.starts_at) },
                      { label: 'Ends', value: formatDate(current.ends_at) },
                    ]}
                  />
                  <div className="mt-4">
                    <ProgressBar
                      label="Credits remaining"
                      value={current.credits_remaining}
                      total={current.credits_total}
                      valueText={`${formatNumber(current.credits_remaining)} / ${formatNumber(current.credits_total)}`}
                    />
                  </div>
                </Card>

                <div className="overflow-hidden rounded-card border border-line bg-surface lg:col-span-2">
                  <h3 className="px-6 pt-6 text-base font-semibold text-ink">Previous subscriptions</h3>
                  {history.length === 0 ? (
                    <EmptyState title="No previous subscriptions" />
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[480px]">
                        <thead className="border-y border-line bg-canvas">
                          <tr>
                            <th scope="col" className={TH}>Plan</th>
                            <th scope="col" className={TH}>Period</th>
                            <th scope="col" className={TH}>Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {history.map((item) => (
                            <tr key={item.id}>
                              <td className={`${TD} font-medium`}>{item.plan_name}</td>
                              <td className={TD}>
                                {formatDate(item.starts_at)} – {formatDate(item.ends_at)}
                              </td>
                              <td className={TD}>
                                <StatusBadge status={item.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </QueryBoundary>
        </div>
      </section>
    </Page>
  );
}