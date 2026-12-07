import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useCandidates } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const RECRUITMENT_STATUSES = [
  'APPLIED',
  'INVITED',
  'IN_PROGRESS',
  'COMPLETED',
  'SHORTLISTED',
  'REJECTED',
  'HIRED',
  'ON_HOLD',
];

const FINAL_DECISIONS = ['PENDING', 'SELECTED', 'REJECTED', 'HOLD'];

const TABS = [
  { label: 'All', value: '' },
  ...RECRUITMENT_STATUSES.map((s) => ({ label: titleCase(s), value: s })),
];

const EMPTY_FILTERS = { search: '', final_decision: '' };

// Still imported by CandidateDetailPage.
export const DECISION_SOURCE_LABEL = {
  AI_RECOMMENDATION: 'AI recommendation',
  ADMIN_DECISION: 'Admin',
  SUPER_ADMIN_DECISION: 'Super Admin',
  IMPORT: 'Import',
};

export default function CandidatesPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = useCandidates({
    recruitment_status: tab,
    final_decision: filters.final_decision,
    search: debouncedSearch,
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
        title="Candidate results"
        subtitle="Candidates and final recruitment decisions for your company."
      />

      <div role="group" aria-label="Recruitment status" className="mt-6 flex flex-wrap gap-2">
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

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2">
        <Input
          label="Search"
          type="search"
          placeholder="Name, email or skill"
          value={filters.search}
          onChange={setFilter('search')}
        />
        <Select label="Final decision" value={filters.final_decision} onChange={setFilter('final_decision')}>
          <option value="">All decisions</option>
          {FINAL_DECISIONS.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <div className="sm:col-span-2">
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
          <EmptyState title="No candidates found" message="Try changing the filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Job</th>
                    <th scope="col" className={TH}>Experience</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Final decision</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.full_name}</p>
                        <p className="text-xs text-ink-soft">{row.email}</p>
                      </td>
                      <td className={TD}>Job #{row.job_id}</td>
                      <td className={TD}>
                        {row.experience_years != null
                          ? `${row.experience_years} yr${row.experience_years === 1 ? '' : 's'}`
                          : '—'}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.recruitment_status} />
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.final_decision} />
                      </td>
                      <td className={`${TD} text-right`}>
                        <Link
                          to={`/super-admin/candidates/${row.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                          <span className="sr-only"> candidate {row.full_name}</span>
                        </Link>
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