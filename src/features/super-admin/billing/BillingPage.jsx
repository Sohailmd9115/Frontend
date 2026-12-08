import { useState } from 'react';
import { AlertCircle, Check, Coins, CreditCard, FileText, TrendingUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { apiErrorMessage } from '@/api/super-admin.api';
import {
  useBillingOverview,
  useCancelSubscription,
  useCreatePayment,
  useCreateSubscription,
  useInvoices,
  usePayments,
  usePlans,
  useSubscriptions,
  useVerifyPayment,
} from '@/api/super-admin.hooks';
import { formatCurrency, formatDate, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, StatCard, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, NoticeBanner, QueryBoundary, StatsSkeleton, useNotice } from '../components/feedback';

const PERIOD = { MONTHLY: 'month', QUARTERLY: 'quarter', YEARLY: 'year' };
const PAYMENT_METHODS = ['UPI', 'CARD', 'NET_BANKING', 'BANK_TRANSFER'];
const LIVE_STATES = ['ACTIVE', 'PENDING_PAYMENT'];

// The analytics response has no currency field, so amounts use this one.
const DEFAULT_CURRENCY = 'INR';

const date = (value) => (value ? formatDate(value) : '—');

// The backend sends features as an object ({ ai_screening: true }); the mock data uses an array.
const featureList = (features) => {
  if (Array.isArray(features)) return features;
  if (features && typeof features === 'object') {
    return Object.entries(features).filter(([, on]) => Boolean(on)).map(([key]) => key);
  }
  return [];
};

function ActionError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </div>
  );
}

function PlanCard({ plan, isCurrent, canSubscribe, subscribing, onSubscribe }) {
  const credits = plan.credits_per_cycle ?? plan.credit_limit;
  const features = featureList(plan.features);
  const interval = plan.billing_interval ?? plan.billing_period;
  const period = interval ? PERIOD[interval] ?? titleCase(interval).toLowerCase() : null;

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
        {formatCurrency(plan.price, plan.currency ?? DEFAULT_CURRENCY)}
        {period && <span className="text-sm font-normal text-ink-soft"> / {period}</span>}
      </p>
      {plan.description && <p className="mt-2 text-sm text-ink-soft">{plan.description}</p>}
      {credits != null && (
        <p className="mt-1 text-sm text-ink-soft">{formatNumber(credits)} credits included</p>
      )}
      {(plan.max_users != null || plan.max_jobs != null) && (
        <p className="mt-1 text-sm text-ink-soft">
          {[
            plan.max_users != null && `Up to ${formatNumber(plan.max_users)} users`,
            plan.max_jobs != null && `${formatNumber(plan.max_jobs)} jobs`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      )}
      {features.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-line pt-4">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-sm text-ink">
              <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              {titleCase(feature)}
            </li>
          ))}
        </ul>
      )}
      {canSubscribe && (
        <Button className="mt-5 w-full" loading={subscribing} onClick={() => onSubscribe(plan.id)}>
          Subscribe
        </Button>
      )}
    </div>
  );
}

function PaymentActions({ subscription, pendingPayment, onDone }) {
  const [method, setMethod] = useState('UPI');
  const [error, setError] = useState(null);
  const create = useCreatePayment();
  const verify = useVerifyPayment();

  const run = async (fn, message) => {
    setError(null);
    try {
      await fn();
      onDone(message);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  if (!pendingPayment) {
    return (
      <div className="mt-5 space-y-4 border-t border-line pt-5">
        <ActionError message={error} />
        <p className="text-sm text-ink-soft">This subscription is waiting for payment.</p>
        <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {titleCase(m)}
            </option>
          ))}
        </Select>
        <Button
          className="w-full"
          loading={create.isPending}
          onClick={() =>
            run(
              () => create.mutateAsync({ subscription_id: subscription.id, payment_method: method }),
              'Payment created. Verify it to activate the subscription.'
            )
          }
        >
          Create payment
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4 border-t border-line pt-5">
      <ActionError message={error} />
      <p className="text-sm text-ink">
        Pending payment of{' '}
        <span className="font-semibold">
          {formatCurrency(pendingPayment.amount, pendingPayment.currency ?? DEFAULT_CURRENCY)}
        </span>
        {pendingPayment.payment_method ? ` via ${titleCase(pendingPayment.payment_method)}` : ''}.
      </p>
      <div className="flex gap-3">
        <Button
          className="flex-1"
          loading={verify.isPending}
          onClick={() =>
            run(
              () => verify.mutateAsync({ paymentId: pendingPayment.id, status: 'SUCCESS' }),
              'Payment verified. Subscription is now active.'
            )
          }
        >
          Mark as paid
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          disabled={verify.isPending}
          onClick={() =>
            run(
              () =>
                verify.mutateAsync({
                  paymentId: pendingPayment.id,
                  status: 'FAILED',
                  failure_reason: 'Marked as failed by super admin',
                }),
              'Payment marked as failed.'
            )
          }
        >
          Mark as failed
        </Button>
      </div>
    </div>
  );
}

function CancelAction({ subscription, onDone }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);
  const mutation = useCancelSubscription();

  const cancel = async () => {
    setError(null);
    try {
      await mutation.mutateAsync({ subscriptionId: subscription.id });
      setConfirming(false);
      onDone('Subscription cancelled.');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="mt-5 space-y-3 border-t border-line pt-5">
      <ActionError message={error} />
      {confirming ? (
        <>
          <p className="text-sm text-ink">
            Cancel this subscription now? Credits already granted are kept.
          </p>
          <div className="flex gap-3">
            <Button className="flex-1" loading={mutation.isPending} onClick={cancel}>
              Yes, cancel
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              disabled={mutation.isPending}
              onClick={() => setConfirming(false)}
            >
              Keep it
            </Button>
          </div>
        </>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => setConfirming(true)}>
          Cancel subscription
        </Button>
      )}
    </div>
  );
}

export default function BillingPage() {
  const { user } = useAuth();
  const isSuperAdmin = user.role === 'SUPER_ADMIN';

  const overview = useBillingOverview();
  const plans = usePlans();
  const subscriptions = useSubscriptions();
  const payments = usePayments();
  const invoices = useInvoices();
  const createSubscription = useCreateSubscription();
  const [notice, showNotice] = useNotice();
  const [subscribeError, setSubscribeError] = useState(null);

  const plansList = plans.data?.data ?? [];
  const plansById = Object.fromEntries(plansList.map((p) => [p.id, p]));
  const subs = subscriptions.data?.data ?? [];
  const current = subs.find((s) => LIVE_STATES.includes(s.status));
  const history = subs.filter((s) => s !== current);
  const paymentRows = payments.data?.data ?? [];
  const pendingPayment = current
    ? paymentRows.find((p) => p.subscription_id === current.id && p.status === 'PENDING')
    : undefined;

  // Invoices are optional extras: if they fail to load the payment history still renders.
  const invoiceByPayment = Object.fromEntries(
    (invoices.data?.data ?? []).map((inv) => [inv.payment_id, inv])
  );

  const planName = (sub) => plansById[sub.plan_id]?.name ?? `Plan #${sub.plan_id}`;

  const subscribe = async (planId) => {
    setSubscribeError(null);
    try {
      await createSubscription.mutateAsync({ plan_id: planId });
      showNotice('Subscription created. Complete the payment below to activate it.');
    } catch (err) {
      setSubscribeError(apiErrorMessage(err));
    }
  };

  return (
    <Page>
      <PageHeader title="Billing & plans" subtitle="Your subscription, credits and the plans available to you." />

      <NoticeBanner notice={notice} />

      <div className="mt-6">
        <QueryBoundary query={overview} skeleton={<StatsSkeleton />}>
          {({ payments: pay, invoices, credits }) => (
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
                value={formatCurrency(pay.total_revenue, DEFAULT_CURRENCY)}
                hint={`${formatCurrency(pay.pending_amount, DEFAULT_CURRENCY)} pending`}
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
        <div className="mt-4 space-y-4">
          <ActionError message={subscribeError} />
          <QueryBoundary
            query={plans}
            skeleton={<div className="rounded-card border border-line bg-surface"><BlockSkeleton rows={3} /></div>}
          >
            {(list) => {
              const active = list.filter((p) => p.is_active !== false);
              return active.length === 0 ? (
                <div className="rounded-card border border-line bg-surface">
                  <EmptyState title="No plans available" />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {active.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      isCurrent={plan.id === current?.plan_id}
                      canSubscribe={isSuperAdmin && !current && subscriptions.isSuccess}
                      subscribing={createSubscription.isPending}
                      onSubscribe={subscribe}
                    />
                  ))}
                </div>
              );
            }}
          </QueryBoundary>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="subscription-heading">
        <h2 id="subscription-heading" className="text-base font-semibold text-ink">
          Subscription
        </h2>
        <div className="mt-4">
          <QueryBoundary
            query={subscriptions}
            skeleton={<div className="rounded-card border border-line bg-surface"><BlockSkeleton rows={4} /></div>}
          >
            {() => (
              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Current subscription">
                  {current ? (
                    <>
                      <DetailList
                        items={[
                          { label: 'Plan', value: planName(current) },
                          { label: 'Status', value: <StatusBadge status={current.status} /> },
                          { label: 'Started', value: date(current.starts_at) },
                          { label: 'Ends', value: date(current.ends_at) },
                          { label: 'Auto-renew', value: current.auto_renew ? 'Yes' : 'No' },
                        ]}
                      />
                      {isSuperAdmin && current.status === 'PENDING_PAYMENT' && (
                        <PaymentActions
                          key={pendingPayment?.id ?? 'none'}
                          subscription={current}
                          pendingPayment={pendingPayment}
                          onDone={showNotice}
                        />
                      )}
                      {isSuperAdmin && <CancelAction subscription={current} onDone={showNotice} />}
                    </>
                  ) : (
                    <p className="text-sm text-ink-soft">
                      No active subscription. {isSuperAdmin ? 'Pick a plan above to subscribe.' : ''}
                    </p>
                  )}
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
                              <td className={`${TD} font-medium`}>{planName(item)}</td>
                              <td className={TD}>
                                {date(item.starts_at)} – {date(item.ends_at)}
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

      <section className="mt-8" aria-labelledby="payments-heading">
        <h2 id="payments-heading" className="text-base font-semibold text-ink">
          Payments & invoices
        </h2>
        <div className="mt-4">
          <QueryBoundary
            query={payments}
            skeleton={<div className="rounded-card border border-line bg-surface"><BlockSkeleton rows={4} /></div>}
          >
            {(rows) =>
              rows.length === 0 ? (
                <div className="rounded-card border border-line bg-surface">
                  <EmptyState title="No payments yet" />
                </div>
              ) : (
                <div className="overflow-x-auto rounded-card border border-line bg-surface">
                  <table className="w-full min-w-[640px]">
                    <thead className="border-b border-line bg-canvas">
                      <tr>
                        <th scope="col" className={TH}>Date</th>
                        <th scope="col" className={TH}>Plan</th>
                        <th scope="col" className={TH}>Amount</th>
                        <th scope="col" className={TH}>Method</th>
                        <th scope="col" className={TH}>Status</th>
                        <th scope="col" className={TH}>Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {rows.map((p) => {
                        const sub = subs.find((s) => s.id === p.subscription_id);
                        return (
                          <tr key={p.id}>
                            <td className={TD}>{date(p.paid_at ?? p.created_at)}</td>
                            <td className={TD}>{sub ? planName(sub) : '—'}</td>
                            <td className={`${TD} font-medium`}>
                              {formatCurrency(p.amount, p.currency ?? DEFAULT_CURRENCY)}
                            </td>
                            <td className={TD}>{p.payment_method ? titleCase(p.payment_method) : '—'}</td>
                            <td className={TD}>
                              <StatusBadge status={p.status} />
                            </td>
                            <td className={TD}>{invoiceByPayment[p.id]?.invoice_number ?? '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            }
          </QueryBoundary>
        </div>
      </section>
    </Page>
  );
}