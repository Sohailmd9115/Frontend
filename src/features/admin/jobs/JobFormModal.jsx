import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useCreateJob, useUpdateJob } from '@/api/admin.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { titleCase } from '@/utils/formatters';
import { Select, Textarea } from '../../super-admin/components/ui';
import Modal from './Modal';
import { STATUSES } from './constants';

// name, label, max length
const TEXT_FIELDS = [
  ['title', 'Title', 200],
  ['department', 'Department', 100],
  ['location', 'Location', 150],
  ['employment_type', 'Employment type', 50],
  ['experience_level', 'Experience level', 100],
];
const NAMES = [...TEXT_FIELDS.map(([name]) => name), 'description', 'requirements'];

export default function JobFormModal({ job, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries(NAMES.map((n) => [n, job?.[n] ?? ''])),
    status: job?.status ?? 'OPEN',
  }));
  const [questions, setQuestions] = useState(job?.questions ?? []);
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
    <Modal title={job ? 'Edit job' : 'Create job'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map(([name, label, max]) => (
            <Input key={name} label={label} maxLength={max} value={form[name]} onChange={set(name)} />
          ))}
          <Select label="Status" value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{titleCase(s)}</option>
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
                <Input label={`Question ${i + 1}`} maxLength={2000} value={q.question}
                  onChange={(e) => setQuestion(i, { question: e.target.value })} />
              </div>
              <div className="w-24">
                <Input label="Max score" type="number" min="0" step="any" value={q.max_score}
                  onChange={(e) => setQuestion(i, { max_score: e.target.value })} />
              </div>
              <Button type="button" variant="secondary" aria-label={`Remove question ${i + 1}`}
                onClick={() => setQuestions((list) => list.filter((_, n) => n !== i))}>
                Remove
              </Button>
            </div>
          ))}
          <Button type="button" variant="secondary"
            onClick={() => setQuestions((list) => [...list, { question: '', max_score: 10 }])}>
            Add question
          </Button>
        </fieldset>

        {error && <p role="alert" className="text-sm text-error-text">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{job ? 'Save changes' : 'Create job'}</Button>
        </div>
      </form>
    </Modal>
  );
}
