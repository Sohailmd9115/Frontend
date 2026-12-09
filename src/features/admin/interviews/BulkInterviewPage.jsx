import { useEffect, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { adminApi } from '@/api/admin.api';
import { useJobs } from '@/api/admin.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { titleCase } from '@/utils/formatters';
import { Card, Page, PageHeader, Select, TD, TH } from '../../super-admin/components/ui';
import { ErrorState } from '../../super-admin/components/feedback';
import { utc, validate } from './interviewForm';

const SETTINGS = {
  scheduled_at: '', duration_minutes: '30', interview_type: 'TECHNICAL', expires_in_hours: '72',
};

function download(name, rows) {
  // Quote every cell and neutralise values a spreadsheet would run as a formula.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const csv = rows.map((row) => row.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function BulkInterviewPage() {
  const [jobId, setJobId] = useState('');
  const [file, setFile] = useState(null);
  const [upload, setUpload] = useState(null); // API result
  const [settings, setSettings] = useState(SETTINGS);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [results, setResults] = useState({}); // candidate id -> { link, expires } or { error }
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const jobsQuery = useJobs({ limit: 200 });
  const queryClient = useQueryClient();

  const jobs = (jobsQuery.data ?? []).filter((j) => j.status !== 'CLOSED');
  const job = jobs.find((j) => String(j.id) === jobId);
  const candidates = upload?.created_candidates ?? [];
  const pending = candidates.filter((c) => !results[c.id]?.link);
  const invited = candidates.filter((c) => results[c.id]?.link);

  // Links cannot be fetched again, so warn before they are lost.
  const unsafe = busy || (invited.length > 0 && !saved);
  const blocker = useBlocker(unsafe);
  useEffect(() => {
    if (!unsafe) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsafe]);

  const field = (name) => ({
    value: settings[name],
    error: errors[name],
    disabled: busy,
    onChange: (e) => setSettings((s) => ({ ...s, [name]: e.target.value })),
  });

  const submitFile = async (e) => {
    e.preventDefault();
    if (!jobId || !file) return setError('Choose a job and a file.');
    // The backend returns a 500 for other file types, so check here.
    if (!/\.(csv|xlsx)$/i.test(file.name)) return setError('Use a .csv or .xlsx file.');
    if (file.size > 10 * 1024 * 1024) return setError('The file must be 10 MB or smaller.');
    setError('');
    setBusy(true);
    try {
      setUpload(await adminApi.bulkUpload(jobId, file));
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // One request per candidate, in order. Only those without a link are sent.
  const schedule = async (e) => {
    e.preventDefault();
    const found = validate(settings, true);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setSaved(false);
    for (const c of pending) {
      let result;
      try {
        const data = await adminApi.scheduleInterview({
          candidate_id: c.id,
          scheduled_at: new Date(settings.scheduled_at).toISOString(),
          duration_minutes: Number(settings.duration_minutes),
          interview_type: settings.interview_type.trim(),
          expires_in_hours: Number(settings.expires_in_hours),
          generate_invitation: true,
        });
        result = {
          link: `${window.location.origin}/interview/${data.invitation.invitation_token}`,
          expires: utc(data.invitation.expires_at),
        };
      } catch (err) {
        result = { error: apiErrorMessage(err) };
      }
      setResults((r) => ({ ...r, [c.id]: result }));
    }
    setBusy(false);
    queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
  };

  const downloadLinks = () => {
    download('invitation-links.csv', [
      ['full_name', 'email', 'invitation_link', 'expires_at'],
      ...invited.map((c) => [c.full_name, c.email, results[c.id].link, results[c.id].expires]),
    ]);
    setSaved(true);
  };

  const reset = () => {
    if (unsafe && !window.confirm('The links are not downloaded and will be lost. Continue?')) return;
    setFile(null);
    setUpload(null);
    setResults({});
    setSettings(SETTINGS);
    setErrors({});
    setError('');
    setSaved(false);
  };

  return (
    <Page>
      <PageHeader title="Bulk candidate interviews"
        subtitle="Upload a candidate file, then schedule interviews for everyone added." />

      {jobsQuery.isError ? (
        <ErrorState error={jobsQuery.error} onRetry={() => jobsQuery.refetch()} />
      ) : !upload ? (
        <Card title="Upload candidates" className="mt-6">
          <form onSubmit={submitFile} className="space-y-4">
            <Select label="Job" value={jobId} onChange={(e) => setJobId(e.target.value)}>
              <option value="">{jobsQuery.isPending ? 'Loading jobs…' : 'Choose a job'}</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title} ({titleCase(j.status)})</option>
              ))}
            </Select>
            {job && !job.questions?.length && (
              <p className="text-sm text-warning-text">This job has no interview questions.</p>
            )}
            <Input label="Candidate file" type="file" accept=".csv,.xlsx"
              helper="CSV (UTF-8) or XLSX, up to 10 MB. Required columns: full_name and email."
              onChange={(e) => setFile(e.target.files[0] ?? null)} />
            {error && <p role="alert" className="text-sm text-error-text">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary"
                onClick={() => download('candidates-template.csv', [
                  ['full_name', 'email', 'phone', 'experience_years', 'skills', 'notes'],
                ])}>
                Download template
              </Button>
              <Button type="submit" loading={busy}>Upload candidates</Button>
            </div>
          </form>
        </Card>
      ) : (
        <>
          <p role="status" className="mt-6 text-sm text-ink">
            {upload.created_count} added, {upload.failed_count} failed, from {upload.total_rows} rows.
          </p>

          {upload.errors.length > 0 && (
            <Card title="Rows not added" className="mt-4">
              <ul className="max-h-48 space-y-1 overflow-y-auto text-sm text-error-text">
                {upload.errors.map((r) => (
                  <li key={r.row_number} className="whitespace-pre-line">
                    Row {r.row_number} ({r.email || 'no email'}): {r.error.split(' [type=')[0]}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {pending.length > 0 && (
            <Card title="Interview settings for all candidates" className="mt-4">
              <form onSubmit={schedule} noValidate className="grid gap-4 sm:grid-cols-2">
                <Input label="Date and time" type="datetime-local" helper="Your local time." {...field('scheduled_at')} />
                <Input label="Duration (minutes)" type="number" {...field('duration_minutes')} />
                <Input label="Interview type" maxLength={50} {...field('interview_type')} />
                <Input label="Link valid for (hours)" type="number" helper="Counted from now." {...field('expires_in_hours')} />
                <div className="sm:col-span-2">
                  <Button type="submit" loading={busy}>Schedule {pending.length} interview(s)</Button>
                </div>
              </form>
            </Card>
          )}

          {candidates.length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-card border border-line bg-surface">
              <table className="w-full">
                <thead>
                  <tr>{['Name', 'Email', 'Interview'].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {candidates.map((c) => (
                    <tr key={c.id}>
                      <td className={TD}>{c.full_name}</td>
                      <td className={TD}>{c.email}</td>
                      <td className={TD}>
                        {results[c.id]?.link ? 'Scheduled' : results[c.id]?.error ?? 'Not scheduled'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={reset}>Upload another file</Button>
            <Button disabled={busy || !invited.length} onClick={downloadLinks}>Download links</Button>
          </div>
        </>
      )}

      {blocker.state === 'blocked' && (
        <div role="alert" className="mt-4 rounded-lg bg-warning-bg p-4 text-sm text-warning-text">
          <p>Leaving now loses links you have not downloaded.</p>
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" onClick={() => blocker.reset()}>Stay</Button>
            <Button variant="destructive" disabled={busy} onClick={() => blocker.proceed()}>Leave</Button>
          </div>
        </div>
      )}
    </Page>
  );
}
