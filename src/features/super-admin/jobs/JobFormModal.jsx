import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCreateJob, useUpdateJob } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Modal, Select, Textarea } from '../components/ui';
import { JOB_STATUSES } from './constants';

// name, label, max length
const TEXT_FIELDS = [
  ['title', 'Title', 200],
  ['department', 'Department', 100],
  ['location', 'Location', 150],
  ['employment_type', 'Employment type', 50],
  ['experience_level', 'Experience level', 100],
];
const NAMES = [...TEXT_FIELDS.map(([name]) => name), 'description', 'requirements'];

function JobForm({ job, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(NAMES.map((n) => [n, job?.[n] ?? ''])),
    status: job?.status ?? 'OPEN',
  }));
  const [questions, setQuestions] = useState(() =>
    (job?.questions ?? []).map((q) => ({ question: q.question, max_score: q.max_score }))
  );
  const [error, setError] = useState('');
  const create = useCreateJob();
  const update = useUpdateJob();
  const saving = create.isPending || update.isPending;

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const setQuestion = (index, patch) =>
    setQuestions((list) => list.map((q, i) => (i === index ? { ...q, ...patch } : q)));

  const submit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    // Blank rows are dropped. Order is kept because it defines question_index.
    const list = questions
      .map((q) => ({ question: q.question.trim(), max_score: Number(q.max_score) }))
      .filter((q) => q.question);

    if (title.length < 2) return setError('Title needs at least 2 characters.');
    if (list.some((q) => q.question.length < 2 || !(q.max_score > 0)))
      return setError('Each question needs 2 or more characters and a max score above 0.');

    setError('');
    // company_id is not sent: the backend uses the Super Admin's own company.
    const payload = { ...form, title, questions: list };
    try {
      if (job) await update.mutateAsync({ jobId: job.id, ...payload });
      else await create.mutateAsync(payload);
      onSaved(job ? 'Job updated' : 'Job created');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {TEXT_FIELDS.map(([name, label, max]) => (
          <Input key={name} label={label} maxLength={max} value={form[name]} onChange={set(name)} />
        ))}
        <Select label="Status" value={form.status} onChange={set('status')}>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
      </div>

      <Textarea label="Description" value={form.description} onChange={set('description')} />
      <Textarea
        label="Requirements"
        helper="Used for AI keyword matching."
        value={form.requirements}
        onChange={set('requirements')}
      />

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-medium text-ink">Interview questions</legend>
        {questions.map((q, i) => (
          <div key={i} className="flex flex-wrap items-end gap-2">
            <div className="min-w-48 flex-1">
              <Input
                label={`Question ${i + 1}`}
                maxLength={2000}
                value={q.question}
                onChange={(e) => setQuestion(i, { question: e.target.value })}
              />
            </div>
            <div className="w-24">
              <Input
                label="Max score"
                type="number"
                min="0"
                step="any"
                value={q.max_score}
                onChange={(e) => setQuestion(i, { max_score: e.target.value })}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              aria-label={`Remove question ${i + 1}`}
              onClick={() => setQuestions((list) => list.filter((_, n) => n !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() => setQuestions((list) => [...list, { question: '', max_score: 10 }])}
        >
          Add question
        </Button>
        <p className="text-xs text-ink-soft">
          The order of questions is used to match candidate answers and evaluation.
          {job && ' Editing questions does not change answers already recorded.'}
        </p>
      </fieldset>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {job ? 'Save changes' : 'Create job'}
        </Button>
      </div>
    </form>
  );
}

// `job` = null creates, a job object edits. The form mounts only while open, so its state resets each time.
export default function JobFormModal({ open, job, onClose, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title={job ? 'Edit job' : 'Create job'} size="lg">
      {open && <JobForm job={job} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}