import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useEvaluateInterview } from '@/api/super-admin.hooks';
import { Modal, Textarea } from '../components/ui';
import { InlineError } from '../components/ai';

const validScore = (v) => v === '' || (Number(v) >= 0 && Number(v) <= 100);

function EvaluateForm({ interview, onClose, onSaved }) {
  const responses = interview.responses ?? [];
  const [overall, setOverall] = useState(interview.overall_score ?? '');
  const [summary, setSummary] = useState(interview.summary ?? '');
  const [rows, setRows] = useState(() =>
    responses.map((r) => ({ score: r.score ?? '', evaluation_notes: r.evaluation_notes ?? '' }))
  );
  const [error, setError] = useState('');
  const mutation = useEvaluateInterview();

  const setRow = (i, patch) => setRows((list) => list.map((r, n) => (n === i ? { ...r, ...patch } : r)));

  const submit = async (e) => {
    e.preventDefault();
    if (!validScore(overall) || rows.some((r) => !validScore(r.score)))
      return setError('Scores must be between 0 and 100.');
    setError('');

    const response_evaluations = responses
      .map((r, i) => ({ question_index: r.question_index, ...rows[i] }))
      .filter((r) => r.score !== '' || r.evaluation_notes.trim())
      .map((r) => ({
        question_index: r.question_index,
        ...(r.score !== '' ? { score: Number(r.score) } : {}),
        ...(r.evaluation_notes.trim() ? { evaluation_notes: r.evaluation_notes.trim() } : {}),
      }));

    try {
      await mutation.mutateAsync({
        interviewId: interview.id,
        // Leaving the overall score empty lets the backend average the answer scores.
        ...(overall !== '' ? { overall_score: Number(overall) } : {}),
        ...(summary.trim() ? { summary: summary.trim() } : {}),
        response_evaluations,
      });
      onSaved('Evaluation saved');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {responses.length === 0 ? (
        <p className="rounded-lg bg-canvas px-3 py-2.5 text-sm text-ink-soft">
          The candidate has not submitted any answers yet. You can still save an overall score and summary.
        </p>
      ) : (
        <div className="space-y-4">
          {responses.map((r, i) => (
            <fieldset key={r.id} className="space-y-2 rounded-lg border border-line p-4">
              <legend className="px-1 text-sm font-medium text-ink">Question {r.question_index + 1}</legend>
              <p className="text-sm text-ink">{r.question_text}</p>
              <p className="whitespace-pre-wrap rounded bg-canvas px-3 py-2 text-sm text-ink-soft">{r.answer_text}</p>
              <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                <Input
                  label="Score (0–100)"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={rows[i].score}
                  onChange={(e) => setRow(i, { score: e.target.value })}
                />
                <Input
                  label="Notes"
                  value={rows[i].evaluation_notes}
                  onChange={(e) => setRow(i, { evaluation_notes: e.target.value })}
                />
              </div>
            </fieldset>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
        <Input
          label="Overall score"
          type="number"
          min="0"
          max="100"
          step="any"
          helper="Empty = average of answers"
          value={overall}
          onChange={(e) => setOverall(e.target.value)}
        />
        <Textarea label="Summary" value={summary} onChange={(e) => setSummary(e.target.value)} />
      </div>

      <InlineError>{error}</InlineError>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Save evaluation
        </Button>
      </div>
    </form>
  );
}

// Takes a full interview (with responses) from GET /interviews/{id}.
export default function InterviewEvaluateModal({ interview, onClose, onSaved }) {
  return (
    <Modal
      open={Boolean(interview)}
      onClose={onClose}
      title="Manual evaluation"
      description="Scores are on a 0–100 scale. This does not change the candidate's status or decision."
      size="lg"
    >
      {interview && <EvaluateForm interview={interview} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}
