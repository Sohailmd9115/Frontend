import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useDeleteJob, useJobs, useSetJobStatus } from '@/api/admin.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Select, TD, TH } from '../../super-admin/components/ui';
import { BlockSkeleton, EmptyState, ErrorState, NoticeBanner, useNotice } from '../../super-admin/components/feedback';
import Modal from './Modal';
import JobFormModal from './JobFormModal';
import JobDetailModal from './JobDetailModal';
import { STATUSES } from './constants';

const PAGE_SIZE = 10;
const ACTION = 'text-sm font-medium hover:underline';

export default function JobsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [skip, setSkip] = useState(0);
  const [form, setForm] = useState(null); // { job } while open
  const [viewingId, setViewingId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, showNotice] = useNotice();

  // The API returns no total, so ask for one extra row to know if there is a next page.
  const query = useJobs({ search: useDebouncedValue(search), status, skip, limit: PAGE_SIZE + 1 });
  const setJobStatus = useSetJobStatus();
  const remove = useDeleteJob();
  const jobs = (query.data ?? []).slice(0, PAGE_SIZE);
  const hasNext = (query.data?.length ?? 0) > PAGE_SIZE;

  const filter = (setter) => (e) => {
    setter(e.target.value);
    setSkip(0);
  };

  const changeStatus = (job, next) =>
    setJobStatus.mutate(
      { jobId: job.id, status: next },
      {
        onSuccess: () => showNotice('Job status updated'),
        onError: (err) => showNotice(apiErrorMessage(err), 'error'),
      }
    );

  const confirmDelete = () =>
    remove.mutate(deleting.id, {
      onSuccess: () => {
        // Step back if the last row on this page was removed.
        if (jobs.length === 1) setSkip((s) => Math.max(0, s - PAGE_SIZE));
        showNotice('Job deleted');
        setDeleting(null);
      },
      onError: (err) => {
        showNotice(apiErrorMessage(err), 'error');
        setDeleting(null);
      },
    });

  return (
    <Page>
      <PageHeader
        title="Job management"
        subtitle="Create job openings and their interview questions."
        action={<Button onClick={() => setForm({ job: null })}>Create job</Button>}
      />
      <NoticeBanner notice={notice} />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input label="Search" type="search" placeholder="Title, department or location"
            value={search} onChange={filter(setSearch)} />
        </div>
        <Select label="Status" value={status} onChange={filter(setStatus)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{titleCase(s)}</option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : !jobs.length ? (
          <EmptyState title="No jobs found" message="Create a job or change the filters." />
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                {['Title', 'Department', 'Location', 'Status', 'Actions'].map((h) => (
                  <th key={h} className={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className={TD}>{job.title}</td>
                  <td className={TD}>{job.department || '—'}</td>
                  <td className={TD}>{job.location || '—'}</td>
                  <td className={TD}>
                    <select aria-label={`Status of ${job.title}`} value={job.status}
                      disabled={setJobStatus.isPending}
                      onChange={(e) => changeStatus(job, e.target.value)}
                      className="h-9 rounded-lg border border-slate-500 bg-surface px-2 text-sm">
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{titleCase(s)}</option>
                      ))}
                    </select>
                  </td>
                  <td className={`${TD} space-x-3 whitespace-nowrap`}>
                    <button className={`${ACTION} text-primary`} onClick={() => setViewingId(job.id)}>View</button>
                    <button className={`${ACTION} text-primary`} onClick={() => setForm({ job })}>Edit</button>
                    <button className={`${ACTION} text-error-text`} onClick={() => setDeleting(job)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" disabled={skip === 0} onClick={() => setSkip(skip - PAGE_SIZE)}>Previous</Button>
        <Button variant="secondary" disabled={!hasNext} onClick={() => setSkip(skip + PAGE_SIZE)}>Next</Button>
      </div>

      {form && (
        <JobFormModal job={form.job} onClose={() => setForm(null)}
          onSaved={(message) => {
            setForm(null);
            showNotice(message);
          }} />
      )}
      {viewingId && (
        <JobDetailModal jobId={viewingId} onClose={() => setViewingId(null)}
          onEdit={(job) => {
            setViewingId(null);
            setForm({ job });
          }} />
      )}
      {deleting && (
        <Modal title="Delete job?" onClose={() => setDeleting(null)}>
          <p className="text-sm text-ink">
            This permanently deletes “{deleting.title}” along with its candidates, interviews,
            responses and AI evaluations.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" loading={remove.isPending} onClick={confirmDelete}>Delete job</Button>
          </div>
        </Modal>
      )}
    </Page>
  );
}
