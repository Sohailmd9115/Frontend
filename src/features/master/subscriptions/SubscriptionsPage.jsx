import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useSubscriptions } from '@/api/masteradmin.hooks';
import { SUBSCRIPTION_STATUS } from '@/utils/constants';
import { formatDate, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  ...SUBSCRIPTION_STATUS.map((s) => ({ label: titleCase(s), value: s })),
];

const EMPTY_FILTERS = { company_id: '', plan_id: '' };

export default function SubscriptionsPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedCompanyId = useDebouncedValue(filters.company_id);
  const debouncedPlanId = useDebouncedValue(filters.plan_id);
  const query = useSubscriptions({
    status: tab,
    company_id: debouncedCompanyId,
    plan_id: debouncedPlanId,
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
        title="Subscription Management"
        subtitle="View and manage subscriptions across all companies."
      />

      <div role="group" aria-label="Subscription status" className="mt-6 flex flex-wrap gap-2">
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

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          <option value="cmp_1001">Technova Solutions</option>
          <option value="cmp_1002">Apex Digital</option>
          <option value="cmp_1003">Nexus Innovations</option>
          <option value="cmp_1004">Quantum Systems</option>
        </Select>
        <Select label="Plan" value={filters.plan_id} onChange={setFilter('plan_id')}>
          <option value="">All plans</option>
          <option value="plan_00">Starter</option>
          <option value="plan_01">Growth</option>
          <option value="plan_02">Enterprise</option>
        </Select>
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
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
          <EmptyState title="No subscriptions found" message="Try changing the filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Subscription</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Plan</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Period</th>
                    <th scope="col" className={TH}>Renewal</th>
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
                      <td className={TD}>{row.plan_name}</td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>
                        {formatDate(row.starts_at)} – {formatDate(row.expires_at)}
                      </td>
                      <td className={TD}>
                        {row.renewal_at ? formatDate(row.renewal_at) : <span className="text-ink-soft">—</span>}
                      </td>
                      <td className={`${TD} text-right`}>
                        <Button variant="ghost" size="sm" disabled>
                          View
                        </Button>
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