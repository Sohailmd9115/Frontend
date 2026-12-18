import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { useAnalyzeDocument, useDocumentAnalyses } from '@/api/documentAnalysis.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useJobs } from '@/api/admin.hooks';
import { Card, Page, PageHeader, Select, TD, TH, Textarea } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { InlineError } from '../components/ai';
import { formatScore, formatUtcDateTime } from '../components/time';
import AnalysisReport, { scoresOf } from './AnalysisReport';

const PAGE_SIZE = 10;

// The text sent for analysis, built from the selected job.
const jobText = (job) =>
  [
    `Job Title: ${job.title}`,
    job.experience_level && `Experience: ${job.experience_level}`,
    job.description,
    job.requirements && `Requirements:\n${job.requirements}`,
  ]
    .filter(Boolean)
    .join('\n\n');

export default function DocumentAnalysisPage() {
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [description, setDescription] = useState('');
  const [skip, setSkip] = useState(0);
  const [selected, setSelected] = useState(null);
  const [jobId, setJobId] = useState('');
  const analyze = useAnalyzeDocument();
  const jobs = useJobs({ limit: 200 });

  const selectJob = (e) => {
    const job = jobs.data?.find((j) => String(j.id) === e.target.value);
    setJobId(e.target.value);
    setDescription(job ? jobText(job) : '');
  };

  // One extra row shows whether there is a next page.
  const history = useDocumentAnalyses({ company_id: user.company_id, skip, limit: PAGE_SIZE + 1 });
  const rows = history.data?.slice(0, PAGE_SIZE) ?? [];
  const hasNext = (history.data?.length ?? 0) > PAGE_SIZE;

  const submit = (e) => {
    e.preventDefault();
    setSelected(null);
    analyze.mutate(
      { resume, job_description: description.trim(), company_id: user.company_id },
      {
        onSuccess: (data) => {
          setSelected(data);
          setSkip(0);
        },
      }
    );
  };

  return (
    <Page>
      <PageHeader title="Resume analysis" subtitle="Compare a resume with a job description." />

      <Card title="New analysis" className="mt-6">
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-ink">
            Resume (PDF or Word)
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              required
              onChange={(e) => setResume(e.target.files?.[0] ?? null)}
              className="mt-1.5 block w-full text-sm text-ink-soft"
            />
          </label>
          <Select label="Job role" value={jobId} onChange={selectJob} disabled={jobs.isPending}>
            <option value="">{jobs.isPending ? 'Loading jobs…' : 'Select a job role'}</option>
            {(jobs.data ?? []).map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </Select>
          {jobs.isError && (
            <InlineError>Could not load jobs: {apiErrorMessage(jobs.error)}</InlineError>
          )}
          <Textarea
            label="Job description"
            rows={8}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {analyze.isError && (
            <InlineError>
              {analyze.error.code === 'ECONNABORTED'
                ? 'The analysis took too long. Check the history below before trying again.'
                : apiErrorMessage(analyze.error)}
            </InlineError>
          )}
          <Button type="submit" loading={analyze.isPending} disabled={!resume || !description.trim()}>
            {analyze.isPending ? 'Analyzing…' : 'Analyze'}
          </Button>
        </form>
      </Card>

      {selected && <AnalysisReport row={selected} />}

      <h2 className="mt-8 text-base font-semibold text-ink">Past analyses</h2>
      <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface">
        {history.isPending ? (
          <BlockSkeleton rows={5} />
        ) : history.isError ? (
          <ErrorState error={history.error} onRetry={() => history.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No analyses found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-canvas">
                <tr>
                  {['Date', 'Job', 'ATS', 'Relevance', 'Details'].map((heading) => (
                    <th key={heading} scope="col" className={TH}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row, i) => {
                  const scores = scoresOf(row);
                  return (
                    <tr key={row.id ?? i}>
                      <td className={TD}>{formatUtcDateTime(row.created_at)}</td>
                      <td className={TD}>{scores.jobTitle ?? '—'}</td>
                      <td className={TD}>{formatScore(scores.ats)}</td>
                      <td className={TD}>{formatScore(scores.relevance)}</td>
                      <td className={TD}>
                        <button
                          type="button"
                          onClick={() => setSelected(row)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {(skip > 0 || hasNext) && (
          <div className="flex justify-end gap-2 border-t border-line px-6 py-3">
            <Button variant="secondary" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}>
              Previous
            </Button>
            <Button variant="secondary" disabled={!hasNext} onClick={() => setSkip(skip + PAGE_SIZE)}>
              Next
            </Button>
          </div>
        )}
      </div>
    </Page>
  );
}