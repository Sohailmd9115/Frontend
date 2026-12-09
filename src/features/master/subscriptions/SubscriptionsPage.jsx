import { useState } from 'react';
import Button from '@/components/ui/Button';
import { paginate } from '@/api/master.api';
import { useCompanyNames, usePlans, useSubscriptions } from '@/api/masteradmin.hooks';
import { formatDate } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FilterPills } from '../components/Shared.jsx';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Pending payment', value: 'PENDING_PAYMENT' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const EMPTY_FILTERS = { status: '', company_id: '', plan_id: '' };

export default function SubscriptionsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  // company_id is the only filter the backend supports; status and plan are filtered here.
  const query = useSubscriptions({ company_id: filters.company_id });
  const plansQuery = usePlans();
  const { companies, nameOf } = useCompanyNames();

  const plans = plansQuery.data?.data ?? [];
  const planName = (id) => plans.find((p) => p.id === id)?.name ?? `Plan #${id}`;

  const filtered = (query.data?.data ?? []).filter(
    (s) => (!filters.status || s.status === filters.status) && (!filters.plan_id || String(s.plan_id) === filters.plan_id)
  );
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader title="Subscription Management" subtitle="Company subscriptions across the platform, newest first." />

      <div className="mt-6">
        <FilterPills label="Subscription status" options={TABS} value={filters.status} onChange={(v) => setFilter('status', v)} />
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
        <Select label="Plan" value={filters.plan_id} onChange={(e) => setFilter('plan_id', e.target.value)}>
          <option value="">All plans</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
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
          <EmptyState title="No subscriptions found" message={hasFilters ? 'Try changing the filters.' : 'Subscriptions appear here once a company subscribes to a plan.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>ID</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Plan</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Starts</th>
                    <th scope="col" className={TH}>Ends</th>
                    <th scope="col" className={TH}>Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={`${TD} font-medium`}>#{row.id}</td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={TD}>{planName(row.plan_id)}</td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>{formatDate(row.starts_at)}</td>
                      <td className={TD}>
                        {formatDate(row.ends_at)}
                        {row.cancelled_at && <p className="text-xs text-ink-soft">Cancelled {formatDate(row.cancelled_at)}</p>}
                      </td>
                      <td className={TD}>{formatDate(row.created_at)}</td>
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