import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { usePayments } from '@/api/masteradmin.hooks';
import { PAYMENT_STATUS } from '@/utils/constants';
import { formatCurrencyMinor, formatDate, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH ,  Modal } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  ...PAYMENT_STATUS.map((s) => ({ label: titleCase(s), value: s })),
];

const EMPTY_FILTERS = { company_id: '', provider: '', from: '', to: '' };

export default function PaymentsPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedCompanyId = useDebouncedValue(filters.company_id);
  const debouncedProvider = useDebouncedValue(filters.provider);
  const debouncedFrom = useDebouncedValue(filters.from);
  const debouncedTo = useDebouncedValue(filters.to);
  const query = usePayments({
    status: tab,
    company_id: debouncedCompanyId,
    provider: debouncedProvider,
    from: debouncedFrom,
    to: debouncedTo,
    page,
    page_size: PAGE_SIZE,
  });

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean) || tab;
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setTab('');
    setPage(1);
  };

  return (
    <Page>
      <PageHeader
        title="Payment Management"
        subtitle="View and manage payment records across all companies."
      />

      <div role="group" aria-label="Payment status" className="mt-6 flex flex-wrap gap-2">
        {TABS.map(({ label, value }) => {
          const active = tab === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTab(value);
                setPage(1);
              }}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary text-white'
                  : 'border border-line bg-surface text-ink hover:bg-canvas'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6">
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          <option value="cmp_1001">Technova Solutions</option>
          <option value="cmp_1002">Apex Digital</option>
          <option value="cmp_1003">Nexus Innovations</option>
          <option value="cmp_1004">Quantum Systems</option>
        </Select>
        <Select label="Provider" value={filters.provider} onChange={setFilter('provider')}>
          <option value="">All providers</option>
          <option value="RAZORPAY">Razorpay</option>
          <option value="STRIPE">Stripe</option>
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-6">
            <Button variant="secondary" onClick={reset}>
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
          <EmptyState title="No payments found" message="Try changing the filters or date range." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Payment ID</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Subscription</th>
                    <th scope="col" className={TH}>Amount</th>
                    <th scope="col" className={TH}>Provider</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Date</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.id}</code>
                      </td>
                      <td className={TD}>{row.company_id}</td>
                      <td className={TD}>
                        {row.subscription_id ? (
                          <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.subscription_id}</code>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>
                        {formatCurrencyMinor(row.amount_minor, row.currency)}
                      </td>
                      <td className={TD}>{row.provider}</td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>
                        {row.paid_at ? formatDate(row.paid_at) : formatDate(row.created_at)}
                      </td>
                      <td className={`${TD} text-right`}>
                        {row.invoice_url && (
                          <a
                            href={row.invoice_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-primary hover:underline"
                          >
                            Invoice
                          </a>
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
      </div>
    </Page>
  );
}