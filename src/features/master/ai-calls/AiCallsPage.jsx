import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useAiCalls } from '@/api/masteradmin.hooks';
import { formatCurrencyMinor, formatNumber, formatDate, formatDateTime, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Failed', value: 'FAILED' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
];

const EMPTY_FILTERS = { company_id: '', agent_id: '', candidate_id: '', interview_id: '', from: '', to: '' };

export default function AiCallsPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedCompanyId = useDebouncedValue(filters.company_id);
  const debouncedAgentId = useDebouncedValue(filters.agent_id);
  const debouncedCandidateId = useDebouncedValue(filters.candidate_id);
  const debouncedInterviewId = useDebouncedValue(filters.interview_id);
  const debouncedFrom = useDebouncedValue(filters.from);
  const debouncedTo = useDebouncedValue(filters.to);
  const query = useAiCalls({
    status: tab,
    company_id: debouncedCompanyId,
    agent_id: debouncedAgentId,
    candidate_id: debouncedCandidateId,
    interview_id: debouncedInterviewId,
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

  // Calculate stats
  const totalCalls = rows.length;
  const completedCalls = rows.filter((r) => r.status === 'COMPLETED').length;
  const failedCalls = rows.filter((r) => r.status === 'FAILED').length;
  const totalDuration = rows.reduce((sum, r) => sum + (r.duration_seconds || 0), 0);
  const avgDuration = totalCalls ? Math.round(totalDuration / totalCalls) : 0;

  return (
    <Page>
      <PageHeader
        title="AI Calling Overview"
        subtitle="Platform-wide AI calling activity and usage."
      />

      {/* Stats Cards */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink-soft">Total Calls</p>
          <p className="mt-1 text-[28px] font-bold text-ink">{formatNumber(totalCalls)}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink-soft">Completed</p>
          <p className="mt-1 text-[28px] font-bold text-success-text">{formatNumber(completedCalls)}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink-soft">Failed</p>
          <p className="mt-1 text-[28px] font-bold text-error-text">{formatNumber(failedCalls)}</p>
        </div>
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink-soft">Avg Duration</p>
          <p className="mt-1 text-[28px] font-bold text-ink">{avgDuration}s</p>
        </div>
      </div>

      <div role="group" aria-label="Call status" className="mt-6 flex flex-wrap gap-2">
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
        <Input label="Agent ID" type="search" placeholder="Agent ID" value={filters.agent_id} onChange={setFilter('agent_id')} />
        <Input label="Candidate ID" type="search" placeholder="Candidate ID" value={filters.candidate_id} onChange={setFilter('candidate_id')} />
        <Input label="Interview ID" type="search" placeholder="Interview ID" value={filters.interview_id} onChange={setFilter('interview_id')} />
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
          <EmptyState title="No AI calls found" message="Try changing the filters or date range." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Call ID</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Agent</th>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Interview</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Duration</th>
                    <th scope="col" className={TH}>Cost</th>
                    <th scope="col" className={TH}>Started</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Details</span>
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
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.agent_id}</code>
                      </td>
                      <td className={TD}>
                        {row.candidate_id ? (
                          <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.candidate_id}</code>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>
                        {row.interview_id ? (
                          <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.interview_id}</code>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>
                        {row.duration_seconds ? `${row.duration_seconds}s` : <span className="text-ink-soft">—</span>}
                      </td>
                      <td className={TD}>
                        {row.usage_json?.cost_minor ? (
                          formatCurrencyMinor(row.usage_json.cost_minor)
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>{formatDateTime(row.started_at)}</td>
                      <td className={`${TD} text-right`}>
                        {row.error_code && (
                          <span className="inline-flex items-center rounded-full bg-error-bg px-2 py-0.5 text-xs font-medium text-error-text">
                            {row.error_code}
                          </span>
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