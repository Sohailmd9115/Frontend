import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { dayEnd, dayStart } from '@/api/master.api';
import { useAuditLogs, useCompanyNames } from '@/api/masteradmin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 20;
const EMPTY_FILTERS = { company_id: '', actor_user_id: '', action: '', entity_type: '', from: '', to: '' };

export default function AuditLogsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const { companies, nameOf } = useCompanyNames();

  // action and entity_type are exact matches on the backend, so they are sent uppercased.
  const actor = useDebouncedValue(filters.actor_user_id.trim());
  const action = useDebouncedValue(filters.action.trim().toUpperCase());
  const entityType = useDebouncedValue(filters.entity_type.trim().toUpperCase());

  const query = useAuditLogs({
    company_id: filters.company_id,
    actor_user_id: /^\d+$/.test(actor) ? actor : '',
    action,
    entity_type: entityType,
    date_from: dayStart(filters.from),
    date_to: dayEnd(filters.to),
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

  return (
    <Page>
      <PageHeader title="Security & Audit Logs" subtitle="Platform-wide audit trail of recorded actions, newest first." />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-6">
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Input label="Actor user ID" type="search" inputMode="numeric" placeholder="e.g. 3" value={filters.actor_user_id} onChange={setFilter('actor_user_id')} />
        <Input label="Action" type="search" placeholder="e.g. CREDITS_TOPUP" value={filters.action} onChange={setFilter('action')} />
        <Input label="Entity type" type="search" placeholder="e.g. CANDIDATE" value={filters.entity_type} onChange={setFilter('entity_type')} />
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-6">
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
          <EmptyState title="No audit logs found" message={hasFilters ? 'Try changing the filters or date range.' : 'Recorded actions will appear here.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Time</th>
                    <th scope="col" className={TH}>Actor</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Action</th>
                    <th scope="col" className={TH}>Entity</th>
                    <th scope="col" className={TH}>Description</th>
                    <th scope="col" className={TH}>IP address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                      <td className={TD}>
                        {row.actor_email ? (
                          <>
                            <p className="font-medium">{row.actor_email}</p>
                            <p className="text-xs text-ink-soft">
                              {titleCase(row.actor_role)} · ID {row.actor_user_id}
                            </p>
                          </>
                        ) : (
                          <span className="text-ink-soft">System</span>
                        )}
                      </td>
                      <td className={TD}>{row.company_id != null ? nameOf(row.company_id) : <span className="text-ink-soft">Platform</span>}</td>
                      <td className={TD}>
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary">
                          {titleCase(row.action)}
                        </span>
                      </td>
                      <td className={TD}>
                        {titleCase(row.entity_type)}
                        {row.entity_id != null && <span className="text-ink-soft"> #{row.entity_id}</span>}
                      </td>
                      <td className={TD}>{row.description || <span className="text-ink-soft">—</span>}</td>
                      <td className={TD}>
                        {row.ip_address ? <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">{row.ip_address}</code> : <span className="text-ink-soft">—</span>}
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