import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useAiEvaluations, useAiStatus, useJobs } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, QueryBoundary } from '../components/feedback';
import { RecommendationBadge } from '../components/ai';
import { EVALUATION_TYPES, RECOMMENDATIONS } from '../components/constants';
import { formatScore, formatUtcDateTime } from '../components/time';
import AiEvaluationModal from './AiEvaluationModal';
import GenerateQuestionsCard from './GenerateQuestionsCard';

const PAGE_SIZE = 10;
const EMPTY = { job_id: '', evaluation_type: '', recommendation: '', min_score: '' };

function StatusCard() {
  const query = useAiStatus();
  return (
    <Card title="AI provider">
      <QueryBoundary query={query} skeleton={<BlockSkeleton rows={3} />}>
        {(status) => (
          <DetailList
            items={[
              { label: 'Active provider', value: titleCase(status.active_provider) },
              { label: 'Configured provider', value: titleCase(status.configured_provider) },
              { label: 'Model', value: status.model_name },
              {
                label: 'External service',
                value: <StatusBadge status={status.external_service_configured ? 'ACTIVE' : 'INACTIVE'} />,
              },
              { label: 'Fallback scoring', value: status.fallback_enabled ? 'Enabled' : 'Disabled' },
            ]}
          />
        )}
      </QueryBoundary>
    </Card>
  );
}

export default function AiEvaluationsPage() {
  const [filters, setFilters] = useState(EMPTY);
  const [skip, setSkip] = useState(0);
  const [viewingId, setViewingId] = useState(null);
  const minScore = useDebouncedValue(filters.min_score);
  const jobs = useJobs({ limit: 200 });

  // No total is returned, so ask for one extra row to detect a next page.
  const query = useAiEvaluations({ ...filters, min_score: minScore, skip, limit: PAGE_SIZE + 1 });
  const rows = query.data?.data ?? [];
  const evaluations = rows.slice(0, PAGE_SIZE);
  const hasNext = rows.length > PAGE_SIZE;
  const hasFilters = Object.values(filters).some(Boolean);

  const setFilter = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.value }));
    setSkip(0);
  };
  const jobTitle = Object.fromEntries((jobs.data?.data ?? []).map((j) => [j.id, j.title]));

  return (
    <Page>
      <PageHeader
        title="AI evaluations"
        subtitle="AI scores for interviews and resumes. Run new ones from an interview or a candidate's result page."
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <StatusCard />
        <GenerateQuestionsCard />
      </div>

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Job" value={filters.job_id} onChange={setFilter('job_id')}>
          <option value="">All jobs</option>
          {(jobs.data?.data ?? []).map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </Select>
        <Select label="Type" value={filters.evaluation_type} onChange={setFilter('evaluation_type')}>
          <option value="">All types</option>
          {EVALUATION_TYPES.filter((t) => t !== 'QUESTION_GENERATION').map((t) => (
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
        <Input
          label="Minimum score"
          type="number"
          min="0"
          max="100"
          value={filters.min_score}
          onChange={setFilter('min_score')}
        />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(EMPTY);
                setSkip(0);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : evaluations.length === 0 ? (
          <EmptyState
            title="No AI evaluations found"
            message={hasFilters ? 'Try changing the filters.' : 'Evaluations appear after you run AI on an interview or candidate.'}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Date</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Score</th>
                    <th scope="col" className={TH}>Recommendation</th>
                    <th scope="col" className={TH}>Credits</th>
                    <th scope="col" className={`${TH} text-right`}>Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {evaluations.map((ev) => (
                    <tr key={ev.id}>
                      <td className={`${TD} whitespace-nowrap`}>{formatUtcDateTime(ev.created_at)}</td>
                      <td className={TD}>{titleCase(ev.evaluation_type)}</td>
                      <td className={TD}>
                        <Link
                          to={`/super-admin/results/${ev.candidate_id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          Candidate #{ev.candidate_id}
                        </Link>
                        <p className="text-xs text-ink-soft">{jobTitle[ev.job_id] ?? `Job #${ev.job_id}`}</p>
                      </td>
                      <td className={TD}>{formatScore(ev.overall_score)}</td>
                      <td className={TD}>
                        <RecommendationBadge value={ev.recommendation} />
                      </td>
                      <td className={TD}>{ev.credits_used ?? 0}</td>
                      <td className={`${TD} text-right`}>
                        <button
                          type="button"
                          onClick={() => setViewingId(ev.id)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3">
              <p className="text-sm text-ink-soft">
                Showing {skip + 1}–{skip + evaluations.length}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="secondary" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}>
                  Previous
                </Button>
                <Button variant="secondary" disabled={!hasNext} onClick={() => setSkip(skip + PAGE_SIZE)}>
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <AiEvaluationModal evaluationId={viewingId} onClose={() => setViewingId(null)} />
    </Page>
  );
}
