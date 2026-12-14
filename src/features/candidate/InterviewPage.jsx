import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Logo from '@/components/common/Logo';
import FullPageLoader from '@/components/feedback/FullPageLoader';
import { candidateApi } from '@/api/candidate.api';

function describe(err) {
  const status = err?.response?.status;
  const detail = err?.response?.data?.detail;
  if (status === undefined) return 'Cannot reach the server. Check your connection and try again.';
  if (status === 404) {
    return 'This interview link is not valid. It may have been replaced by a newer invitation. Please contact the recruiter.';
  }
  if (status === 410) return 'This interview link has expired. Please contact the recruiter for a new one.';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const text = detail.map((d) => d?.msg).filter(Boolean).join('. ');
    if (text) return text;
  }
  return 'Something went wrong. Please try again.';
}

const isRetryable = (err) => err?.response?.status === undefined || err.response.status >= 500;

function Shell({ children }) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-2xl items-center px-4 py-3 sm:px-6">
          <Logo />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

function Panel({ children }) {
  return <div className="rounded-card border border-line bg-surface p-6 shadow-sm">{children}</div>;
}

export default function InterviewPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: 'loading' }); // loading | error | ready
  const [data, setData] = useState(null);
  const [phase, setPhase] = useState('intro'); // intro | questions | review | done
  const [answers, setAnswers] = useState([]);
  const [saved, setSaved] = useState([]);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const session = await candidateApi.getSession(token);
      const questions = session.job?.questions ?? [];
      const restored = questions.map(
        (_, i) => session.submitted_responses?.find((r) => r.question_index === i)?.answer_text ?? '',
      );
      setData(session);
      setAnswers(restored);
      setSaved(restored);
      setIndex(0);
      setPhase(session.interview.status === 'IN_PROGRESS' ? 'questions' : 'intro');
      setState({ status: 'ready' });
    } catch (err) {
      setState({ status: 'error', message: describe(err), retry: isRetryable(err) });
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const questions = data?.job?.questions ?? [];
  const unsaved = (i) => answers[i]?.trim() && answers[i] !== saved[i];
  const answered = answers.filter((a) => a.trim()).length;

  // Warn before leaving the page with typed answers that have not been saved yet.
  const hasUnsaved = phase !== 'done' && answers.some((_, i) => unsaved(i));
  useEffect(() => {
    if (!hasUnsaved) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsaved]);

  // Saves the given questions' new answers (empty answers are rejected by the backend, so skipped).
  const persist = async (indices, complete = false) => {
    const responses = indices
      .filter(unsaved)
      .map((i) => ({ question_index: i, answer_text: answers[i] }));
    if (!responses.length && !complete) return true;
    setBusy(true);
    setError('');
    try {
      if (responses.length) await candidateApi.submitResponses(token, responses, complete);
      else await candidateApi.complete(token);
      setSaved((s) => s.map((v, i) => (responses.some((r) => r.question_index === i) ? answers[i] : v)));
      return true;
    } catch (err) {
      setError(describe(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      await candidateApi.start(token);
      setPhase(questions.length ? 'questions' : 'review');
    } catch (err) {
      setError(describe(err));
    } finally {
      setBusy(false);
    }
  };

  const go = async (next) => {
    if (await persist([index])) setIndex(next);
  };
  const review = async () => {
    if (await persist([index])) setPhase('review');
  };
  const submit = async () => {
    if (await persist(answers.map((_, i) => i), true)) setPhase('done');
  };

  if (state.status === 'loading') return <FullPageLoader label="Loading interview" />;

  if (state.status === 'error') {
    return (
      <Shell>
        <Panel>
          <div role="alert" className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error-text" aria-hidden="true" />
            <div>
              <h1 className="text-lg font-semibold text-ink">Cannot open this interview</h1>
              <p className="mt-1 text-sm text-ink-soft">{state.message}</p>
              {state.retry && (
                <Button className="mt-4" onClick={load}>
                  Try again
                </Button>
              )}
            </div>
          </div>
        </Panel>
      </Shell>
    );
  }

  const { interview, candidate, job } = data;

  if (phase === 'done') {
    return (
      <Shell>
        <Panel>
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-primary" aria-hidden="true" />
            <h1 className="mt-3 text-xl font-semibold text-ink">Interview submitted</h1>
            <p className="mt-1 max-w-md text-sm text-ink-soft">
              Thank you, {candidate.full_name}. Your answers for {job.title} have been sent. The recruiting team
              will be in touch. You can close this page.
            </p>
          </div>
        </Panel>
      </Shell>
    );
  }

  const errorLine = error && (
    <p role="alert" className="mt-4 flex items-center gap-1.5 text-sm text-error-text">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {error}
    </p>
  );

  if (phase === 'intro') {
    return (
      <Shell>
        <Panel>
          <h1 className="text-xl font-semibold text-ink">Hi {candidate.full_name}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            You have been invited to a {interview.interview_type.toLowerCase()} interview for{' '}
            <span className="font-medium text-ink">{job.title}</span>
            {job.department ? ` (${job.department})` : ''}.
          </p>
          {job.description && <p className="mt-4 text-sm text-ink">{job.description}</p>}
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink">
            <li>{questions.length} question(s)</li>
            <li>Suggested time: {interview.duration_minutes} minutes (the interview is not timed)</li>
            <li>Your answers are saved when you move between questions</li>
          </ul>
          {errorLine}
          <div className="mt-6 flex justify-end">
            <Button onClick={start} loading={busy}>
              Start interview
            </Button>
          </div>
        </Panel>
      </Shell>
    );
  }

  if (phase === 'review') {
    return (
      <Shell>
        <Panel>
          <h1 className="text-xl font-semibold text-ink">Review and submit</h1>
          <p className="mt-1 text-sm text-ink-soft">
            You answered {answered} of {questions.length} question(s). You cannot change answers after submitting.
          </p>
          <ol className="mt-4 divide-y divide-line rounded-lg border border-line">
            {questions.map((q, i) => (
              <li key={i} className="flex items-start justify-between gap-3 px-4 py-3 text-sm">
                <span className="text-ink">{q.question}</span>
                <span className={`shrink-0 ${answers[i].trim() ? 'text-primary' : 'text-warning-text'}`}>
                  {answers[i].trim() ? 'Answered' : 'Not answered'}
                </span>
              </li>
            ))}
          </ol>
          {errorLine}
          <div className="mt-6 flex justify-end gap-2">
            <Button
              variant="secondary"
              disabled={busy || !questions.length}
              onClick={() => {
                setError('');
                setPhase('questions');
              }}
            >
              Back to questions
            </Button>
            <Button onClick={submit} loading={busy}>
              Submit interview
            </Button>
          </div>
        </Panel>
      </Shell>
    );
  }

  const last = index === questions.length - 1;
  return (
    <Shell>
      <Panel>
        <p className="text-xs font-medium text-ink-soft">
          Question {index + 1} of {questions.length}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
          <div className="h-full bg-primary" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>
        <label htmlFor="answer" className="mt-5 block text-base font-medium text-ink">
          {questions[index].question}
        </label>
        <textarea
          id="answer"
          rows={9}
          value={answers[index]}
          disabled={busy}
          onChange={(e) => setAnswers((a) => a.map((v, i) => (i === index ? e.target.value : v)))}
          className="mt-3 w-full rounded-lg border border-slate-500 bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Type your answer here"
        />
        {errorLine}
        <div className="mt-6 flex justify-between gap-2">
          <Button variant="secondary" disabled={busy || index === 0} onClick={() => go(index - 1)}>
            Previous
          </Button>
          {last ? (
            <Button onClick={review} loading={busy}>
              Review answers
            </Button>
          ) : (
            <Button onClick={() => go(index + 1)} loading={busy}>
              Next
            </Button>
          )}
        </div>
      </Panel>
    </Shell>
  );
}