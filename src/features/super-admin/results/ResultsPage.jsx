import { useState } from 'react';
import { Link } from 'react-router-dom';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useJobs, useResults } from '@/api/super-admin.hooks';
import { formatNumber, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatCard, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FINAL_DECISIONS, INTERVIEW_STATUSES, RECRUITMENT_STATUSES } from '../components/constants';
import { formatScore, formatUtcDateTime } from '../components/time';
import { usePortalBase } from '../components/portal';

const PAGE_SIZE = 10;
const EMPTY = { search: '', job_id: '', recruitment_status: '', final_decision: '', interview_status: '' };

export default function ResultsPage() {
  const base = usePortalBase();
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filters.search.trim());
  const jobs = useJobs({ limit: 200 });

  const query = useResults({
    ...filters,
    search,
    skip: (page - 1) * PAGE_SIZE,
    limit: PAGE_SIZE,
  });

  const summary = query.data?.data?.summary;
  const items = query.data?.data?.items ?? [];
  // summary.total_candidates counts the whole filtered set, so it drives the pager.
  const meta = summary ? { page, page_size: PAGE_SIZE, total: summary.total_candidates } : null;

  const setFilter = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader
        title="Results"
        subtitle="One row per candidate with the latest interview and score."
      />

      {summary && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Candidates" value={formatNumber(summary.total_candidates)} />
          <StatCard label="Completed interviews" value={formatNumber(summary.completed_interviews)} />
          <StatCard label="Average score" value={summary.average_score != null ? formatScore(summary.average_score) : '—'} />
        </div>
      )}

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-3">
          <Input
            label="Search"
            type="search"
            placeholder="Candidate name, email or job title"
            value={filters.search}
            onChange={setFilter('search')}
          />
        </div>
        <Select label="Job" value={filters.job_id} onChange={setFilter('job_id')}>
          <option value="">All jobs</option>
          {(jobs.data?.data ?? []).map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </Select>
        <Select label="Recruitment status" value={filters.recruitment_status} onChange={setFilter('recruitment_status')}>
          <option value="">All</option>
          {RECRUITMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Select label="Final decision" value={filters.final_decision} onChange={setFilter('final_decision')}>
          <option value="">All</option>
          {FINAL_DECISIONS.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Select label="Latest interview" value={filters.interview_status} onChange={setFilter('interview_status')}>
          <option value="">All</option>
          {INTERVIEW_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(EMPTY);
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
        ) : items.length === 0 ? (
          <EmptyState title="No results found" message={hasFilters ? 'Try changing the filters.' : 'Results appear once candidates are added.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Job</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Decision</th>
                    <th scope="col" className={TH}>Latest interview</th>
                    <th scope="col" className={TH}>Score</th>
                    <th scope="col" className={`${TH} text-right`}>Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map(({ candidate, job, latest_interview: latest, total_interviews: total }) => (
                    <tr key={candidate.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{candidate.full_name}</p>
                        <p className="text-xs text-ink-soft">{candidate.email}</p>
                      </td>
                      <td className={TD}>{job?.title ?? '—'}</td>
                      <td className={TD}>
                        <StatusBadge status={candidate.recruitment_status} />
                      </td>
                      <td className={TD}>
                        <StatusBadge status={candidate.final_decision} />
                      </td>
                      <td className={TD}>
                        {latest ? (
                          <>
                            <StatusBadge status={latest.status} />
                            <p className="mt-1 text-xs text-ink-soft">
                              {formatUtcDateTime(latest.scheduled_at)} · {total} total
                            </p>
                          </>
                        ) : (
                          <span className="text-ink-soft">No interviews</span>
                        )}
                      </td>
                      <td className={TD}>{formatScore(latest?.overall_score)}</td>
                      <td className={`${TD} text-right`}>
                        <Link
                          to={`${base}/results/${candidate.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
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