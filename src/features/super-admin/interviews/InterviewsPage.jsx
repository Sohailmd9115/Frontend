import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useCandidates, useInterviews, useJobs } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, NoticeBanner, useNotice } from '../components/feedback';
import { INTERVIEW_STATUSES, OPEN_INTERVIEW_STATUSES } from '../components/constants';
import { formatScore, formatUtcDateTime } from '../components/time';
import InterviewFormModal from './InterviewFormModal';
import InterviewDetailModal from './InterviewDetailModal';
import InterviewEvaluateModal from './InterviewEvaluateModal';

const PAGE_SIZE = 10;
const ACTION = 'text-sm font-medium hover:underline text-primary';

export default function InterviewsPage() {
  const [status, setStatus] = useState('');
  const [jobId, setJobId] = useState('');
  const [skip, setSkip] = useState(0);
  const [notice, showNotice] = useNotice();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [evaluating, setEvaluating] = useState(null);

  // The API returns no total, so ask for one extra row to know whether a next page exists.
  const query = useInterviews({ status, job_id: jobId, skip, limit: PAGE_SIZE + 1 });
  const rows = query.data?.data ?? [];
  const interviews = rows.slice(0, PAGE_SIZE);
  const hasNext = rows.length > PAGE_SIZE;

  // Names for the table and the candidate picker.
  const candidatesQuery = useCandidates({ page: 1, page_size: 200 });
  const jobsQuery = useJobs({ limit: 200 });
  const candidates = useMemo(() => candidatesQuery.data?.data ?? [], [candidatesQuery.data]);
  const jobs = useMemo(() => jobsQuery.data?.data ?? [], [jobsQuery.data]);
  const candidateById = useMemo(() => Object.fromEntries(candidates.map((c) => [c.id, c])), [candidates]);
  const jobById = useMemo(() => Object.fromEntries(jobs.map((j) => [j.id, j])), [jobs]);

  const onFilter = (setter) => (e) => {
    setter(e.target.value);
    setSkip(0);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openReschedule = (interview) => {
    setViewingId(null);
    setEditing(interview);
    setFormOpen(true);
  };
  const openEvaluate = (interview) => {
    setViewingId(null);
    setEvaluating(interview);
  };

  return (
    <Page>
      <PageHeader
        title="Interviews"
        subtitle="Schedule interviews, share candidate links and review answers."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Schedule interview
          </Button>
        }
      />

      <NoticeBanner notice={notice} />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2">
        <Select label="Status" value={status} onChange={onFilter(setStatus)}>
          <option value="">All statuses</option>
          {INTERVIEW_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
        <Select label="Job" value={jobId} onChange={onFilter(setJobId)}>
          <option value="">All jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : interviews.length === 0 ? (
          <EmptyState
            title="No interviews found"
            message={status || jobId ? 'Try a different filter.' : 'Schedule an interview to get started.'}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Candidate</th>
                    <th scope="col" className={TH}>Scheduled</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Score</th>
                    <th scope="col" className={`${TH} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {interviews.map((i) => {
                    const candidate = candidateById[i.candidate_id];
                    return (
                      <tr key={i.id}>
                        <td className={TD}>
                          <p className="font-medium text-ink">{candidate?.full_name ?? `Candidate #${i.candidate_id}`}</p>
                          <p className="text-xs text-ink-soft">{jobById[i.job_id]?.title ?? `Job #${i.job_id}`}</p>
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>{formatUtcDateTime(i.scheduled_at)}</td>
                        <td className={TD}>
                          {titleCase(i.interview_type)}
                          <span className="text-ink-soft"> · {i.duration_minutes} min</span>
                        </td>
                        <td className={TD}>
                          <StatusBadge status={i.status} />
                        </td>
                        <td className={TD}>{formatScore(i.overall_score)}</td>
                        <td className={`${TD} text-right`}>
                          <div className="flex items-center justify-end gap-4">
                            <button type="button" className={ACTION} onClick={() => setViewingId(i.id)}>
                              View
                            </button>
                            {OPEN_INTERVIEW_STATUSES.includes(i.status) && (
                              <button type="button" className={ACTION} onClick={() => openReschedule(i)}>
                                Reschedule
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3">
              <p className="text-sm text-ink-soft">
                Showing {skip + 1}–{skip + interviews.length}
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

      <InterviewFormModal
        open={formOpen}
        interview={editing}
        candidates={candidates}
        onClose={() => setFormOpen(false)}
        onSaved={(message) => {
          setFormOpen(false);
          showNotice(message);
        }}
      />
      <InterviewDetailModal
        interviewId={viewingId}
        candidate={viewingId ? candidateById[rows.find((r) => r.id === viewingId)?.candidate_id] : undefined}
        jobTitle={viewingId ? jobById[rows.find((r) => r.id === viewingId)?.job_id]?.title : undefined}
        onClose={() => setViewingId(null)}
        onReschedule={openReschedule}
        onEvaluate={openEvaluate}
        onChanged={(message) => {
          setViewingId(null);
          showNotice(message);
        }}
      />
      <InterviewEvaluateModal
        interview={evaluating}
        onClose={() => setEvaluating(null)}
        onSaved={(message) => {
          setEvaluating(null);
          showNotice(message);
        }}
      />
    </Page>
  );
}
