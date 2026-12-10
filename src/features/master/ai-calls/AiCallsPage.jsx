import { useState } from 'react';
import { Bot, Coins, Gauge, ListChecks } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { dayEnd, dayStart } from '@/api/master.api';
import { useAiEvaluations, useAiUsage, useCompanyNames } from '@/api/masteradmin.hooks';
import { formatDateTime, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, StatCard, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, QueryBoundary, StatsSkeleton } from '../components/feedback';
import { SimplePager } from '../components/Shared.jsx';

// The backend has no AI calling endpoints. This page shows what it does track:
// AI evaluations (GET /ai/evaluations) and their usage totals (GET /analytics/ai-usage).

const PAGE_SIZE = 20;
const TYPES = ['INTERVIEW_EVALUATION', 'RESUME_SCREENING'];
const RECOMMENDATIONS = ['STRONG_HIRE', 'HIRE', 'HOLD', 'NO_HIRE'];
const EMPTY_FILTERS = { company_id: '', evaluation_type: '', recommendation: '', from: '', to: '' };

const countRows = (obj) => Object.entries(obj ?? {}).map(([k, v]) => ({ label: titleCase(k), value: formatNumber(v) }));

export default function AiCallsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const { companies, nameOf } = useCompanyNames();

  // Usage totals take company and dates; the evaluations list takes company, type and recommendation.
  const usage = useAiUsage({
    company_id: filters.company_id,
    date_from: dayStart(filters.from),
    date_to: dayEnd(filters.to),
  });
  const query = useAiEvaluations({
    company_id: filters.company_id,
    evaluation_type: filters.evaluation_type,
    recommendation: filters.recommendation,
    page,
    page_size: PAGE_SIZE,
  });
  const rows = query.data?.data ?? [];

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader title="AI Calling Overview" subtitle="AI interview evaluations and resume screenings across companies." />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-5">
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Select label="Type" value={filters.evaluation_type} onChange={setFilter('evaluation_type')}>
          <option value="">All types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCase(t)}
            </option>
          ))}
        </Select>
        <Select label="Recommendation" value={filters.recommendation} onChange={setFilter('recommendation')}>
          <option value="">All</option>
          {RECOMMENDATIONS.map((r) => (
            <option key={r} value={r}>
              {titleCase(r)}
            </option>
          ))}
        </Select>
        <Input label="Usage from" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="Usage to" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-5">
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

      <div className="mt-6">
        <QueryBoundary query={usage} skeleton={<StatsSkeleton count={4} />}>
          {({ data: u }) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total evaluations" value={formatNumber(u.total_evaluations)} Icon={ListChecks} />
                <StatCard label="Average score" value={u.average_score != null ? Math.round(u.average_score) : '—'} hint="out of 100" Icon={Gauge} />
                <StatCard label="Credits used" value={formatNumber(u.total_credits_used)} Icon={Coins} />
                <StatCard label="Providers" value={formatNumber(Object.keys(u.by_provider ?? {}).length)} hint={Object.keys(u.by_provider ?? {}).map(titleCase).join(', ') || undefined} Icon={Bot} />
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Card title="By type">
                  {Object.keys(u.by_type ?? {}).length ? <DetailList items={countRows(u.by_type)} /> : <p className="text-sm text-ink-soft">No evaluations yet.</p>}
                </Card>
                <Card title="By recommendation">
                  {Object.keys(u.by_recommendation ?? {}).length ? <DetailList items={countRows(u.by_recommendation)} /> : <p className="text-sm text-ink-soft">No evaluations yet.</p>}
                </Card>
              </div>
            </>
          )}
        </QueryBoundary>
      </div>

      <h2 className="mt-8 text-base font-semibold text-ink">Evaluations</h2>
      <div className="mt-4 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No evaluations found" message={hasFilters ? 'Try changing the filters.' : 'AI evaluations appear here once interviews or resumes are evaluated.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Date</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Score</th>
                    <th scope="col" className={TH}>Recommendation</th>
                    <th scope="col" className={TH}>Provider</th>
                    <th scope="col" className={TH}>Credits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={TD}>{titleCase(row.evaluation_type)}</td>
                      <td className={TD}>
                        #{row.candidate_id}
                        {row.interview_id != null && <p className="text-xs text-ink-soft">Interview #{row.interview_id}</p>}
                      </td>
                      <td className={`${TD} font-medium`}>{row.overall_score != null ? Math.round(row.overall_score) : '—'}</td>
                      <td className={TD}>{titleCase(row.recommendation)}</td>
                      <td className={TD}>
                        {titleCase(row.provider)}
                        {row.model_name && <p className="text-xs text-ink-soft">{row.model_name}</p>}
                      </td>
                      <td className={TD}>{formatNumber(row.credits_used)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SimplePager meta={query.data?.meta} onPageChange={setPage} disabled={query.isFetching} />
          </>
        )}
      </div>
    </Page>
  );
}