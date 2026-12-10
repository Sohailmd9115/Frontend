import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { paginate } from '@/api/master.api';
import { useCompanyNames, usePayments } from '@/api/masteradmin.hooks';
import { formatCurrency, formatDateTime, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FilterPills } from '../components/Shared.jsx';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Success', value: 'SUCCESS' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Failed', value: 'FAILED' },
];

const EMPTY_FILTERS = { status: '', company_id: '', from: '', to: '' };

export default function PaymentsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  // company_id is the only filter the backend supports; status and dates are filtered here.
  const query = usePayments({ company_id: filters.company_id });
  const { companies, nameOf } = useCompanyNames();

  const filtered = (query.data?.data ?? []).filter((p) => {
    const day = (p.created_at ?? '').slice(0, 10); // created_at is "YYYY-MM-DDTHH:mm:ss"
    return (
      (!filters.status || p.status === filters.status) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to)
    );
  });
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader title="Payment Management" subtitle="Payments across all companies, newest first." />

      <div className="mt-6">
        <FilterPills label="Payment status" options={TABS} value={filters.status} onChange={(v) => setFilter('status', v)} />
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Company" value={filters.company_id} onChange={(e) => setFilter('company_id', e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter('from', e.target.value)} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter('to', e.target.value)} />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No payments found" message={hasFilters ? 'Try changing the filters or date range.' : 'Payments appear here once companies pay for a plan.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Payment</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Amount</th>
                    <th scope="col" className={TH}>Method</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Paid</th>
                    <th scope="col" className={TH}>Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium">#{row.id}</p>
                        <p className="text-xs text-ink-soft">Subscription #{row.subscription_id}</p>
                      </td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={`${TD} whitespace-nowrap font-medium`}>{formatCurrency(row.amount, row.currency)}</td>
                      <td className={TD}>
                        <p>{row.payment_method ? titleCase(row.payment_method) : '—'}</p>
                        {row.gateway && <p className="text-xs text-ink-soft">{row.gateway}</p>}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                        {row.failure_reason && <p className="mt-1 text-xs text-error-text">{row.failure_reason}</p>}
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.paid_at)}</td>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>
    </Page>
  );
}