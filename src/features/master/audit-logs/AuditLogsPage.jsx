import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useAuditLogs } from '@/api/masteradmin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 15;

const EMPTY_FILTERS = { actor_user_id: '', company_id: '', action: '', resource_type: '', from: '', to: '' };

export default function AuditLogsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedActor = useDebouncedValue(filters.actor_user_id);
  const debouncedCompany = useDebouncedValue(filters.company_id);
  const debouncedAction = useDebouncedValue(filters.action);
  const debouncedResource = useDebouncedValue(filters.resource_type);
  const debouncedFrom = useDebouncedValue(filters.from);
  const debouncedTo = useDebouncedValue(filters.to);
  const query = useAuditLogs({
    actor_user_id: debouncedActor,
    company_id: debouncedCompany,
    action: debouncedAction,
    resource_type: debouncedResource,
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
  const hasFilters = Object.values(filters).some(Boolean);
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  return (
    <Page>
      <PageHeader
        title="Security & Audit Logs"
        subtitle="Platform-wide audit trail for administrative actions and security events."
      />

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6">
        <Input
          label="Actor ID"
          type="search"
          placeholder="User ID"
          value={filters.actor_user_id}
          onChange={setFilter('actor_user_id')}
        />
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          <option value="cmp_1001">Technova Solutions</option>
          <option value="cmp_1002">Apex Digital</option>
          <option value="cmp_1003">Nexus Innovations</option>
          <option value="cmp_1004">Quantum Systems</option>
          <option value="platform">Platform-wide</option>
        </Select>
        <Input
          label="Action"
          type="search"
          placeholder="Action type (e.g., COMPANY_CREATE)"
          value={filters.action}
          onChange={setFilter('action')}
        />
        <Input
          label="Resource Type"
          type="search"
          placeholder="Resource type (e.g., COMPANY)"
          value={filters.resource_type}
          onChange={setFilter('resource_type')}
        />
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
          <EmptyState title="No audit logs found" message="Try changing the filters or date range." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Event ID</th>
                    <th scope="col" className={TH}>Actor</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Action</th>
                    <th scope="col" className={TH}>Resource</th>
                    <th scope="col" className={TH}>Outcome</th>
                    <th scope="col" className={TH}>IP Address</th>
                    <th scope="col" className={TH}>Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.id}</code>
                      </td>
                      <td className={TD}>
                        {row.actor_user_id ? (
                          <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.actor_user_id}</code>
                        ) : (
                          <span className="text-ink-soft">System</span>
                        )}
                      </td>
                      <td className={TD}>
                        {row.company_id ? (
                          <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.company_id}</code>
                        ) : (
                          <span className="text-ink-soft">Platform</span>
                        )}
                      </td>
                      <td className={TD}>
                        <span className="inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary">
                          {titleCase(row.action.toLowerCase().replace(/_/g, ' '))}
                        </span>
                      </td>
                      <td className={TD}>
                        {row.resource_type && (
                          <div>
                            <p className="text-sm font-medium text-ink">{row.resource_type}</p>
                            {row.resource_id && (
                              <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.resource_id}</code>
                            )}
                          </div>
                        )}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.outcome} />
                      </td>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.ip_address}</code>
                      </td>
                      <td className={TD}>{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Export Section */}
      <div className="mt-8">
        <div className="rounded-card border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">Export Audit Logs</h2>
          <p className="mt-1 text-sm text-ink-soft">Download audit logs for compliance and analysis.</p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Button variant="secondary" disabled>
              Export CSV
            </Button>
            <Button variant="secondary" disabled>
              Export PDF
            </Button>
            <Button variant="secondary" disabled>
              Schedule Recurring Export
            </Button>
          </div>
        </div>
      </div>
    </Page>
  );
}