import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { adminApi } from '@/api/admin.api';
import { useInviteCandidate, useJobs } from '@/api/admin.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, Textarea } from '../../super-admin/components/ui';
import { BlockSkeleton, ErrorState } from '../../super-admin/components/feedback';
import { utc, validate } from './interviewForm';

const EMPTY = {
  job_id: '', full_name: '', email: '', phone: '', experience_years: '', skills: '',
  resume_url: '', notes: '', scheduled_at: '', duration_minutes: '30',
  interview_type: 'TECHNICAL', expires_in_hours: '72',
};

export default function SingleInterviewPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [candidate, setCandidate] = useState(null); // saved record, reused on retry
  const [duplicate, setDuplicate] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState('');
  const jobsQuery = useJobs({ limit: 200 });
  const invite = useInviteCandidate();

  const jobs = (jobsQuery.data ?? []).filter((j) => j.status !== 'CLOSED');
  const job = jobs.find((j) => String(j.id) === form.job_id);

  const field = (name) => ({
    value: form[name],
    error: errors[name],
    onChange: (e) => {
      setForm((f) => ({ ...f, [name]: e.target.value }));
      // A different job or email means a different candidate record.
      if (name === 'job_id' || name === 'email') {
        setCandidate(null);
        setDuplicate(false);
      }
    },
  });
  // Details of a saved candidate cannot be edited from this page.
  const locked = (name) => ({ ...field(name), disabled: Boolean(candidate) });

  const reset = () => {
    setForm(EMPTY);
    setErrors({});
    setError('');
    setCandidate(null);
    setDuplicate(false);
    setDone(null);
    setCopied('');
    invite.reset();
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form, Boolean(candidate));
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;

    const text = (name) => form[name].trim() || undefined;
    try {
      const result = await invite.mutateAsync({
        existing: candidate,
        onCandidate: setCandidate,
        candidate: {
          job_id: Number(form.job_id),
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: text('phone'),
          resume_url: text('resume_url'),
          notes: text('notes'),
          experience_years:
            form.experience_years === '' ? undefined : Number(form.experience_years),
          skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        },
        interview: {
          scheduled_at: new Date(form.scheduled_at).toISOString(),
          duration_minutes: Number(form.duration_minutes),
          interview_type: form.interview_type.trim(),
          expires_in_hours: Number(form.expires_in_hours),
        },
      });
      setDone(result);
    } catch (err) {
      if (err.response?.status === 409) {
        const match = await adminApi
          .findCandidate(Number(form.job_id), form.email.trim())
          .catch(() => null);
        if (match) {
          setCandidate(match);
          setDuplicate(true);
          return;
        }
      }
      setError(apiErrorMessage(err));
    }
  };

  if (done) {
    const token = done.interview.invitation?.invitation_token;
    // invitation_url from the API is a backend path, so build the page link here.
    const link = token ? `${window.location.origin}/interview/${token}` : '';
    const copy = () =>
      Promise.resolve()
        .then(() => navigator.clipboard.writeText(link))
        .then(() => setCopied('Link copied.'))
        .catch(() => setCopied('Could not copy. Select the link and copy it.'));
    return (
      <Page>
        <PageHeader title="Interview scheduled" subtitle="The link is not emailed automatically." />
        <Card className="mt-6">
          <DetailList
            items={[
              { label: 'Candidate', value: `${done.candidate.full_name} (${done.candidate.email})` },
              { label: 'Starts', value: formatDateTime(utc(done.interview.scheduled_at)) },
              { label: 'Link expires', value: formatDateTime(utc(done.interview.invitation?.expires_at)) },
            ]}
          />
          <div className="mt-4">
            <Input label="Invitation link" readOnly value={link} onFocus={(e) => e.target.select()}
              helper="Copy it now. It cannot be shown again after you leave this page." />
          </div>
          <p role="status" className="mt-2 text-sm text-ink-soft">{copied}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={reset}>Schedule another</Button>
            <Button onClick={copy}>Copy link</Button>
          </div>
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title="Single candidate interview"
        subtitle="Add one candidate, schedule the interview and get their invitation link." />
      {jobsQuery.isPending ? (
        <BlockSkeleton />
      ) : jobsQuery.isError ? (
        <ErrorState error={jobsQuery.error} onRetry={() => jobsQuery.refetch()} />
      ) : !jobs.length ? (
        <p className="mt-6 text-sm text-ink">
          There are no jobs accepting candidates.{' '}
          <Link to="/admin/jobs" className="font-medium text-primary underline">Create a job</Link>
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-6">
          <Card title="Job">
            <Select label="Job" {...field('job_id')}>
              <option value="">Choose a job</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title} ({titleCase(j.status)})</option>
              ))}
            </Select>
            {job && !job.questions?.length && (
              <p className="mt-2 text-sm text-warning-text">
                This job has no interview questions. Add them in Job Management first.
              </p>
            )}
          </Card>

          <Card title="Candidate">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" maxLength={150} {...locked('full_name')} />
              <Input label="Email" type="email" {...field('email')} />
              <Input label="Phone (optional)" maxLength={30} {...locked('phone')} />
              <Input label="Years of experience (optional)" type="number" step="any" {...locked('experience_years')} />
              <Input label="Skills (optional)" helper="Separate with commas." {...locked('skills')} />
              <Input label="Resume URL (optional)" type="url" maxLength={500} {...locked('resume_url')} />
              <div className="sm:col-span-2">
                <Textarea label="Notes (optional)" {...locked('notes')} />
              </div>
            </div>
          </Card>

          <Card title="Interview">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Date and time" type="datetime-local" helper="Your local time." {...field('scheduled_at')} />
              <Input label="Duration (minutes)" type="number" {...field('duration_minutes')} />
              <Input label="Interview type" maxLength={50} {...field('interview_type')} />
              <Input label="Link valid for (hours)" type="number" helper="Counted from now." {...field('expires_in_hours')} />
            </div>
          </Card>

          {duplicate ? (
            <p role="alert" className="rounded-lg bg-warning-bg px-4 py-3 text-sm text-warning-text">
              {candidate.full_name} is already a candidate for this job. Their saved details stay
              unchanged. They may already have an interview; scheduling creates another one.
            </p>
          ) : candidate && error ? (
            <p className="text-sm text-ink">The candidate was saved. Try scheduling again.</p>
          ) : null}
          {error && <p role="alert" className="text-sm text-error-text">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={reset} disabled={invite.isPending}>Clear</Button>
            <Button type="submit" loading={invite.isPending}>
              {candidate ? 'Schedule interview' : 'Add candidate and schedule'}
            </Button>
          </div>
        </form>
      )}
    </Page>
  );
}
