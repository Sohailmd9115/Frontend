import { useState } from 'react';
import { MinusCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useDashboard, useInvoices, usePayments } from '@/api/super-admin.hooks';
import { formatCurrency, formatDate, formatNumber, percent, titleCase } from '@/utils/formatters';
import { Card, Page, PageHeader, Pagination, ProgressBar, StatusBadge, TD, TH } from '../components/ui';
import {
  BlockSkeleton,
  EmptyState,
  ErrorState,
  NoticeBanner,
  QueryBoundary,
  StatsSkeleton,
  useNotice,
} from '../components/feedback';
import InvoiceModal from './InvoiceModal';
import ConsumeCreditsModal from './ConsumeCreditsModal';

const PAGE_SIZE = 10;

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="text-xl font-bold text-ink">{value}</p>
    </div>
  );
}

function PaymentsTable() {
  const [page, setPage] = useState(1);
  const [invoiceId, setInvoiceId] = useState(null);
  const query = usePayments();
  const invoices = useInvoices();

  // The backend returns every payment with no pagination, so page here.
  const all = query.data?.data ?? [];
  const rows = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta = { page, page_size: PAGE_SIZE, total: all.length };

  const invoiceByPayment = Object.fromEntries(
    (invoices.data?.data ?? []).map((i) => [i.payment_id, i])
  );

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      {query.isPending ? (
        <BlockSkeleton rows={4} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : all.length === 0 ? (
        <EmptyState title="No payments yet" message="Payments and invoices will appear here." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line bg-canvas">
                <tr>
                  <th scope="col" className={TH}>Payment ID</th>
                  <th scope="col" className={TH}>Date</th>
                  <th scope="col" className={TH}>Amount</th>
                  <th scope="col" className={TH}>Method</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}>Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className={`${TD} font-medium`}>#{p.id}</td>
                    <td className={TD}>{formatDate(p.paid_at ?? p.created_at)}</td>
                    <td className={TD}>{formatCurrency(p.amount, p.currency)}</td>
                    <td className={TD}>{p.payment_method ? titleCase(p.payment_method) : '—'}</td>
                    <td className={TD}>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className={TD}>
                      {invoiceByPayment[p.id] ? (
                        <button
                          type="button"
                          onClick={() => setInvoiceId(invoiceByPayment[p.id].id)}
                          className="font-medium text-primary hover:underline"
                        >
                          {invoiceByPayment[p.id].invoice_number}
                        </button>
                      ) : (
                        <span className="text-ink-soft">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}
      {invoiceId && (
        <InvoiceModal invoiceId={invoiceId} onClose={() => setInvoiceId(null)} />
      )}
    </div>
  );
}

export default function UsagePage() {
  const dashboard = useDashboard();
  const [consumeOpen, setConsumeOpen] = useState(false);
  const [notice, showNotice] = useNotice();

  return (
    <Page>
      <PageHeader
        title="Company usage & payments"
        subtitle="Credits, interviews and AI evaluations, plus your payment history."
        action={
          <Button variant="secondary" onClick={() => setConsumeOpen(true)}>
            <MinusCircle className="h-4 w-4" aria-hidden="true" />
            Record credit usage
          </Button>
        }
      />
      <NoticeBanner notice={notice} />

      <div className="mt-6">
        <QueryBoundary query={dashboard} skeleton={<StatsSkeleton count={3} />}>
          {({ credits, recruitment }) => {
            const interviews = recruitment.interviews;
            const averageScore =
              interviews.average_score != null ? Math.round(interviews.average_score) : '—';

            return (
              <div className="grid gap-6 lg:grid-cols-3">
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

                <Card title="Interviews">
                  <div className="mb-5 grid grid-cols-3 gap-3">
                    <Metric label="Total" value={formatNumber(interviews.total)} />
                    <Metric label="Completed" value={formatNumber(interviews.completed)} />
                    <Metric label="Scheduled" value={formatNumber(interviews.scheduled)} />
                  </div>
                  <ProgressBar
                    label="Completion rate"
                    value={interviews.completed}
                    total={interviews.total}
                    valueText={`${percent(interviews.completed, interviews.total)}%`}
                    barClass="bg-success"
                  />
                </Card>

                <Card title="AI evaluations">
                  <div className="grid grid-cols-2 gap-3">
                    <Metric label="Total" value={formatNumber(recruitment.ai_evaluations_count)} />
                    <Metric label="Avg. interview score" value={averageScore} />
                  </div>
                </Card>
              </div>
            );
          }}
        </QueryBoundary>
      </div>

      <section className="mt-8" aria-labelledby="payments-heading">
        <h2 id="payments-heading" className="text-base font-semibold text-ink">
          Payment history
        </h2>
        <div className="mt-4">
          <PaymentsTable />
        </div>
      </section>

      <ConsumeCreditsModal
        open={consumeOpen}
        onClose={() => setConsumeOpen(false)}
        onDone={(message) => {
          setConsumeOpen(false);
          showNotice(message);
        }}
      />
    </Page>
  );
}