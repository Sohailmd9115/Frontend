import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePayments, useUsage } from '@/api/super-admin.hooks';
import { formatCurrency, formatNumber, percent } from '@/utils/formatters';
import { Card, Page, PageHeader, Pagination, ProgressBar, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, QueryBoundary, StatsSkeleton } from '../components/feedback';

const PAGE_SIZE = 10;

function Metric({ label, value }) {
  return (
    <div>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="text-xl font-bold text-ink">{formatNumber(value)}</p>
    </div>
  );
}

function PaymentsTable() {
  const [page, setPage] = useState(1);
  const query = usePayments({ page, page_size: PAGE_SIZE });
  const rows = query.data?.data ?? [];

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      {query.isPending ? (
        <BlockSkeleton rows={4} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No payments yet" message="Payments and invoices will appear here." />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-canvas">
                <tr>
                  <th scope="col" className={TH}>Payment ID</th>
                  <th scope="col" className={TH}>Amount</th>
                  <th scope="col" className={TH}>Gateway</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={`${TH} text-right`}>Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className={`${TD} font-medium`}>{p.id}</td>
                    <td className={TD}>{formatCurrency(p.amount, p.currency)}</td>
                    <td className={TD}>{p.gateway}</td>
                    <td className={TD}>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className={`${TD} text-right`}>
                      {p.invoice_url ? (
                        <a
                          href={p.invoice_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Download
                          <span className="sr-only"> invoice {p.id}</span>
                        </a>
                      ) : (
                        <span className="text-ink-soft">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={query.data.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function UsagePage() {
  const usage = useUsage();

  return (
    <Page>
      <PageHeader title="Company usage & payments" subtitle="Credits, interviews and AI calls, plus your payment history." />

      <div className="mt-6">
        <QueryBoundary query={usage} skeleton={<StatsSkeleton count={3} />}>
          {({ credits, interviews, ai_calls: calls }) => (
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Credits">
                <p className="text-[28px] font-bold text-ink">{formatNumber(credits.remaining)}</p>
                <p className="mb-5 text-sm text-ink-soft">credits remaining</p>
                <ProgressBar
                  label="Used"
                  value={credits.used}
                  total={credits.total}
                  valueText={`${formatNumber(credits.used)} / ${formatNumber(credits.total)}`}
                />
              </Card>

              <Card title="Interviews">
                <div className="mb-5 grid grid-cols-3 gap-3">
                  <Metric label="Total" value={interviews.total} />
                  <Metric label="Completed" value={interviews.completed} />
                  <Metric label="Ongoing" value={interviews.ongoing} />
                </div>
                <ProgressBar
                  label="Completion rate"
                  value={interviews.completed}
                  total={interviews.total}
                  valueText={`${percent(interviews.completed, interviews.total)}%`}
                  barClass="bg-success"
                />
              </Card>

              <Card title="AI calls">
                <div className="mb-5 grid grid-cols-3 gap-3">
                  <Metric label="Total" value={calls.total} />
                  <Metric label="Successful" value={calls.successful} />
                  <Metric label="Failed" value={calls.failed} />
                </div>
                <ProgressBar
                  label="Success rate"
                  value={calls.successful}
                  total={calls.total}
                  valueText={`${percent(calls.successful, calls.total)}%`}
                  barClass="bg-success"
                />
              </Card>
            </div>
          )}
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
    </Page>
  );
}