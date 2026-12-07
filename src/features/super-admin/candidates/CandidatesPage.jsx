import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useCandidates } from '@/api/super-admin.hooks';
import { EVALUATION_STATUS } from '@/utils/constants';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Under review', value: 'UNDER_REVIEW' },
  { label: 'Qualified', value: 'QUALIFIED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'On hold', value: 'ON_HOLD' },
];

const EMPTY_FILTERS = { search: '', evaluation_status: '', from: '', to: '' };

export const DECISION_SOURCE_LABEL = {
  AI_RECOMMENDATION: 'AI recommendation',
  ADMIN_DECISION: 'Admin',
  SUPER_ADMIN_DECISION: 'Super Admin',
  IMPORT: 'Import',
};

export function ScoreCell({ evaluation }) {
  if (evaluation.status !== 'COMPLETED' || evaluation.overall_score == null) {
    return <StatusBadge status={evaluation.status} />;
  }
  const score = evaluation.overall_score;
  const color = score >= 80 ? 'text-success-text' : score >= 60 ? 'text-warning-text' : 'text-error-text';
  return (
    <span className={`font-semibold ${color}`}>
      {score}
      <span className="font-normal text-ink-soft"> / 100</span>
    </span>
  );
}

export default function CandidatesPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = useCandidates({
    recruitment_status: tab,
    evaluation_status: filters.evaluation_status,
    search: debouncedSearch,
    from: filters.from,
    to: filters.to,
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
        subtitle="Interview results and final recruitment decisions for your company."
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

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Name, email or job"
          value={filters.search}
          onChange={setFilter('search')}
        />
        <Select label="Evaluation" value={filters.evaluation_status} onChange={setFilter('evaluation_status')}>
          <option value="">All evaluations</option>
          {EVALUATION_STATUS.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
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
          <EmptyState title="No results found" message="Try changing the filters or the date range." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Job</th>
                    <th scope="col" className={TH}>Score</th>
                    <th scope="col" className={TH}>AI recommendation</th>
                    <th scope="col" className={TH}>Decision</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.candidate_job_id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.candidate.full_name}</p>
                        <p className="text-xs text-ink-soft">{row.candidate.email}</p>
                      </td>
                      <td className={TD}>{row.job.title}</td>
                      <td className={TD}>
                        <ScoreCell evaluation={row.evaluation} />
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.evaluation.recommendation} />
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.recruitment_status} />
                        <p className="mt-1 text-xs text-ink-soft">
                          {DECISION_SOURCE_LABEL[row.decision_source] ?? titleCase(row.decision_source)}
                        </p>
                      </td>
                      <td className={`${TD} text-right`}>
                        <Link
                          to={`/super-admin/candidates/${row.candidate_job_id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                          <span className="sr-only"> result for {row.candidate.full_name}</span>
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