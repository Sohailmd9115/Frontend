import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useJobs, useSetJobStatus } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Select, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, NoticeBanner, useNotice } from '../components/feedback';
import JobFormModal from './JobFormModal';
import JobDetailModal from './JobDetailModal';
import JobDeleteModal from './JobDeleteModal';
import { JOB_STATUSES } from './constants';

const PAGE_SIZE = 10;
const ACTION = 'text-sm font-medium hover:underline';

export default function JobsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [skip, setSkip] = useState(0);
  const [notice, showNotice] = useNotice();

  // Modals: create/edit form, read-only details, delete confirmation.
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const debouncedSearch = useDebouncedValue(search);
  // The API returns no total, so ask for one extra row to know whether a next page exists.
  const query = useJobs({ search: debouncedSearch, status, skip, limit: PAGE_SIZE + 1 });
  const setJobStatus = useSetJobStatus();
  const rows = query.data?.data ?? [];
  const jobs = rows.slice(0, PAGE_SIZE);
  const hasNext = rows.length > PAGE_SIZE;

  const onFilter = (setter) => (e) => {
    setter(e.target.value);
    setSkip(0);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (job) => {
    setViewingId(null);
    setEditing(job);
    setFormOpen(true);
  };

  const saved = (message) => {
    setFormOpen(false);
    showNotice(message);
  };

  const deleted = (message) => {
    // Step back a page if the last row on this page was removed.
    if (jobs.length === 1) setSkip((s) => Math.max(0, s - PAGE_SIZE));
    setDeleting(null);
    showNotice(message);
  };

  const changeStatus = (job, next) =>
    setJobStatus.mutate(
      { jobId: job.id, status: next },
      {
        onSuccess: () => showNotice(`“${job.title}” is now ${titleCase(next)}`),
        onError: (err) => showNotice(apiErrorMessage(err), 'error'),
      }
    );

  return (
    <Page>
      <PageHeader
        title="Job management"
        subtitle="Create job openings and their interview questions for your company."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create job
          </Button>
        }
      />

      <NoticeBanner notice={notice} />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Search"
            type="search"
            placeholder="Title, department or location"
            value={search}
            onChange={onFilter(setSearch)}
          />
        </div>
        <Select label="Status" value={status} onChange={onFilter(setStatus)}>
          <option value="">All statuses</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No jobs found"
            message={
              debouncedSearch || status
                ? 'Try a different search or status filter.'
                : 'Create your first job to get started.'
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Job</th>
                    <th scope="col" className={TH}>Location</th>
                    <th scope="col" className={TH}>Questions</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={`${TH} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{job.title}</p>
                        <p className="text-xs text-ink-soft">{job.department || '—'}</p>
                      </td>
                      <td className={TD}>{job.location || '—'}</td>
                      <td className={TD}>{job.questions?.length ?? 0}</td>
                      <td className={TD}>
                        <select
                          aria-label={`Status of ${job.title}`}
                          value={job.status}
                          disabled={setJobStatus.isPending}
                          onChange={(e) => changeStatus(job, e.target.value)}
                          className="h-9 rounded-lg border border-slate-500 bg-surface px-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {JOB_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {titleCase(s)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={`${TD} text-right`}>
                        <div className="flex items-center justify-end gap-4">
                          <button type="button" onClick={() => setViewingId(job.id)} className={`${ACTION} text-primary`}>
                            View
                          </button>
                          <button type="button" onClick={() => openEdit(job)} className={`${ACTION} text-primary`}>
                            Edit
                          </button>
                          <button type="button" onClick={() => setDeleting(job)} className={`${ACTION} text-error-text`}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3">
              <p className="text-sm text-ink-soft">
                Showing {skip + 1}–{skip + jobs.length}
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

      <JobFormModal open={formOpen} job={editing} onClose={() => setFormOpen(false)} onSaved={saved} />
      <JobDetailModal jobId={viewingId} onClose={() => setViewingId(null)} onEdit={openEdit} />
      <JobDeleteModal job={deleting} onClose={() => setDeleting(null)} onDeleted={deleted} />
    </Page>
  );
}