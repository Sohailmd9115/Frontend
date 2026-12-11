import { useMemo, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { aiErrorMessage } from '@/api/admin.api';
import {
  useAdminCandidates, useAdminInterviews, useApproveQuestions, useDetectDuplicates,
  useDifficultyPlan, useGenerateInterview, useInterviewQuestions, useJobs, useReferenceAnswer,
  useRegenerateQuestion,
} from '@/api/admin.hooks';
import { apiErrorMessage } from '@/api/super-admin.api';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, Textarea } from '../../super-admin/components/ui';
import { BlockSkeleton, ErrorState } from '../../super-admin/components/feedback';
import {
  DIFFICULTIES, DIFFICULTY_MODES, MODES, buildRequest, domainsFromJob, emptyForm, newDomain,
  newQuestion, skillsFromJob, totals, validate,
} from './questionConfig';

const errorText = (err) => aiErrorMessage(err) ?? apiErrorMessage(err);
const FAILED = ['generation_failed', 'validation_failed'];
const SOURCE = { ai: 'AI', manual: 'Recruiter', recruiter_domain: 'Recruiter', recruiter_personalised: 'Personalised' };
const utc = (v) => (v && !/(Z|[+-]\d\d:\d\d)$/.test(v) ? `${v}Z` : v);

// The stored list comes back as { questions, approval_status, version, engine_metadata }.
// approval_status arrives in capitals (PENDING_APPROVAL), so it is lower-cased before it is compared.
function readStored(data) {
  if (!data) return { questions: [], status: null, version: null };
  const questions = Array.isArray(data) ? data : (data.questions ?? []);
  const status = String(data.approval_status ?? data.status ?? '').toLowerCase();
  return {
    questions,
    status: status || null,
    version: Number.isInteger(data.version) ? data.version : null,
  };
}

// A resume summary built from the candidate's own profile, for runs that cover many candidates.
function profileSummary(c) {
  if (!c) return '';
  const parts = [];
  if (c.experience_years != null) parts.push(`${c.full_name} has ${c.experience_years} years of experience.`);
  if (c.skills?.length) parts.push(`Skills: ${c.skills.join(', ')}.`);
  if (c.notes?.trim()) parts.push(`Notes: ${c.notes.trim()}`);
  return parts.join(' ');
}

// The role being hired for: its title, description and the skills and requirements listed on the job.
function jobSummary(job) {
  if (!job) return '';
  const parts = [`Applying for: ${job.title}${job.experience_level ? ` (${job.experience_level})` : ''}.`];
  if (job.description?.trim()) parts.push(`Job description: ${job.description.trim()}`);
  if (job.requirements?.trim()) parts.push(`Required skills and requirements: ${job.requirements.trim()}`);
  return parts.join('\n');
}

// The text sent as the resume summary: the candidate's profile plus what the job asks for.
const composeSummary = (candidate, job) =>
  [profileSummary(candidate), jobSummary(job)].filter(Boolean).join('\n\n').slice(0, 12000);

// Errors from the API carry a response; errors thrown here are plain messages.
const failText = (err) => (err.response ? errorText(err) : err.message);

function QuestionRows({ rows, onChange }) {
  const set = (id, patch) => onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-start gap-2">
          <div className="min-w-[14rem] flex-1">
            <Input label="Question" value={r.question} maxLength={5000}
              onChange={(e) => set(r.id, { question: e.target.value })} />
          </div>
          <div className="w-32">
            <Select label="Difficulty" value={r.difficulty} onChange={(e) => set(r.id, { difficulty: e.target.value })}>
              {DIFFICULTIES.map((d) => <option key={d} value={d}>{titleCase(d)}</option>)}
            </Select>
          </div>
          <Button type="button" variant="secondary" className="mt-6 px-3" aria-label="Remove question"
            onClick={() => onChange(rows.filter((x) => x.id !== r.id))}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => onChange([...rows, newQuestion()])}>
        <Plus className="h-4 w-4" aria-hidden="true" /> Add question
      </Button>
    </div>
  );
}

function PlanSummary({ plan }) {
  const d = plan.difficulty_distribution ?? {};
  return (
    <Card title="Difficulty plan" className="mt-6">
      <DetailList
        items={[
          { label: 'Questions', value: `${plan.total_questions} (${plan.ai_question_count} AI, ${plan.manual_question_count} yours)` },
          { label: 'Mix', value: `${d.easy ?? 0} easy, ${d.medium ?? 0} medium, ${d.hard ?? 0} hard` },
          { label: 'Estimated time', value: `${plan.estimated_duration_minutes} minutes` },
        ]}
      />
      {plan.domain_plans?.length > 0 && (
        <ul className="mt-4 space-y-1 text-sm text-ink">
          {plan.domain_plans.map((p) => (
            <li key={p.domain}>
              <span className="font-medium">{p.domain}:</span> {p.difficulty_distribution.easy} easy,{' '}
              {p.difficulty_distribution.medium} medium, {p.difficulty_distribution.hard} hard
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function AiQuestionsPage() {
  const [interviewId, setInterviewId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [problems, setProblems] = useState([]);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null);
  const [lastRun, setLastRun] = useState(null); // response of the latest generate call
  const [duplicates, setDuplicates] = useState(null);
  const [instructions, setInstructions] = useState('');
  const [busy, setBusy] = useState(''); // which per-question action is running
  const [actionError, setActionError] = useState('');
  const [bulk, setBulk] = useState(false); // one interview, or several in a row
  const [picked, setPicked] = useState([]); // interview ids ticked for a bulk run
  const [bulkResults, setBulkResults] = useState({}); // id -> { state, message }
  const [bulkRunning, setBulkRunning] = useState(false);
  const [autoDomains, setAutoDomains] = useState(true); // bulk: pick domains from each interview's job
  const stopRef = useRef(false);

  const interviews = useAdminInterviews();
  const candidates = useAdminCandidates();
  const jobs = useJobs({ limit: 200 });
  const stored = useInterviewQuestions(interviewId);
  const difficulty = useDifficultyPlan();
  const generate = useGenerateInterview();
  const regenerate = useRegenerateQuestion();
  const dupes = useDetectDuplicates();
  const reference = useReferenceAnswer();
  const approve = useApproveQuestions();

  const candidateById = useMemo(() => Object.fromEntries((candidates.data ?? []).map((c) => [c.id, c])), [candidates.data]);
  const jobById = useMemo(() => Object.fromEntries((jobs.data ?? []).map((j) => [j.id, j])), [jobs.data]);
  const options = (interviews.data ?? []).filter((i) => !['CANCELLED', 'EXPIRED'].includes(i.status));

  const { questions, status, version } = readStored(stored.data);
  const noneYet = stored.isError && stored.error?.response?.status === 404;
  const locked = ['approved', 'locked'].includes(status);

  const labelFor = (i) =>
    `${candidateById[i.candidate_id]?.full_name ?? `Candidate #${i.candidate_id}`} – ${jobById[i.job_id]?.title ?? `Job #${i.job_id}`} – ${formatDateTime(utc(i.scheduled_at))}`;

  const auto = bulk && autoDomains;
  const selectedJob = bulk ? null : jobById[options.find((i) => String(i.id) === interviewId)?.job_id];

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const setDomain = (id, patch) =>
    setForm((f) => ({ ...f, domains: f.domains.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));

  const pickInterview = (e) => {
    const picked = options.find((i) => String(i.id) === e.target.value);
    // Fill the summary from the candidate's profile and the job's description and requirements,
    // and the domains and focus skills from the job's requirements.
    const job = jobById[picked?.job_id];
    setForm((f) => ({
      ...f,
      resume_summary: picked ? composeSummary(candidateById[picked.candidate_id], job) : '',
      ...(job && { domains: domainsFromJob(job), focus_skills: skillsFromJob(job).join(', ') }),
    }));
    setInterviewId(e.target.value);
    setPlan(null);
    setLastRun(null);
    setDuplicates(null);
    setError('');
    setActionError('');
  };

  // Validates, then builds the request body. Returns null when the form is not valid.
  const prepare = () => {
    const found = validate(form);
    setProblems(found);
    setError('');
    return found.length ? null : buildRequest(form);
  };

  const preview = async () => {
    const payload = prepare();
    if (!payload) return;
    try {
      setPlan(await difficulty.mutateAsync({ interviewId, payload }));
    } catch (err) {
      setPlan(null);
      setError(errorText(err));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = prepare();
    if (!payload) return;
    setLastRun(null);
    setDuplicates(null);
    setActionError('');
    try {
      setLastRun(await generate.mutateAsync({ interviewId, payload }));
    } catch (err) {
      setError(errorText(err));
    }
  };

  // Generates for each ticked interview, one after another, with the same setup.
  // Each candidate's resume summary comes from their profile, plus any shared context typed above.
  const runBulk = async (e) => {
    e.preventDefault();
    const found = auto ? [] : validate({ ...form, resume_summary: 'x', personalised: [] });
    setProblems(found);
    if (found.length || !picked.length) return;
    stopRef.current = false;
    setBulkRunning(true);
    setBulkResults(Object.fromEntries(picked.map((id) => [id, { state: 'queued' }])));
    const mark = (id, result) => setBulkResults((prev) => ({ ...prev, [id]: result }));
    for (const id of picked) {
      if (stopRef.current) {
        mark(id, { state: 'skipped', message: 'Stopped before this one.' });
        continue;
      }
      const interview = options.find((i) => i.id === id);
      const summary = [composeSummary(candidateById[interview?.candidate_id], jobById[interview?.job_id]), form.resume_summary.trim()]
        .filter(Boolean).join('\n\n').slice(0, 12000);
      if (!summary) {
        mark(id, { state: 'skipped', message: 'No candidate or job details found. Add them, or write shared context above.' });
        continue;
      }
      mark(id, { state: 'running' });
      // With auto domains, each interview gets its own setup from its job.
      const job = jobById[interview?.job_id];
      const runForm = auto
        ? { ...form, generation_mode: 'ai', domains: domainsFromJob(job), focus_skills: skillsFromJob(job).join(', ') }
        : form;
      try {
        const res = await generate.mutateAsync({
          interviewId: id,
          payload: buildRequest({ ...runForm, resume_summary: summary, personalised: [] }),
        });
        const m = res?.engine_metadata;
        if (res?.success === false || FAILED.includes(String(m?.status).toLowerCase())) {
          throw new Error([...(m?.errors ?? []), ...(m?.warnings ?? [])].join(' ') || 'Generation did not finish.');
        }
        mark(id, { state: 'done' });
      } catch (err) {
        mark(id, { state: 'failed', message: failText(err) });
      }
    }
    setBulkRunning(false);
  };

  // The summary box is one candidate's summary in single mode and shared context in bulk, so it is cleared.
  const switchMode = (toBulk) => {
    setBulk(toBulk);
    setProblems([]);
    setForm((f) => ({ ...f, resume_summary: '' }));
  };

  const reviewOne = (id) => {
    setBulk(false);
    setBulkResults({});
    setInterviewId(String(id));
  };

  // One place for the small per-question actions: show which one is running and report errors.
  const act = async (key, fn) => {
    setBusy(key);
    setActionError('');
    try {
      await fn();
    } catch (err) {
      setActionError(errorText(err));
    } finally {
      setBusy('');
    }
  };

  const replaceQuestion = (index) =>
    act(`regen-${index}`, async () => {
      const payload = {
        ...(instructions.trim() && { custom_instructions: instructions.trim() }),
        ...(version && { expected_version: version }),
      };
      const res = await regenerate.mutateAsync({ interviewId, index, payload });
      if (res?.success === false) throw new Error(res.warnings?.join(' ') || 'Could not replace that question.');
      setDuplicates(null);
    });
  const addReference = (index) => act(`ref-${index}`, () => reference.mutateAsync({ interviewId, index }));
  const checkDuplicates = () => act('dupes', async () => setDuplicates(await dupes.mutateAsync(interviewId)));
  const approveAll = () =>
    act('approve', () => approve.mutateAsync({ interviewId, payload: { approved: true, ...(version && { expected_version: version }) } }));

  // Notes from the engine: from the run just made, else from what is stored for this interview.
  const meta = (lastRun ?? stored.data)?.engine_metadata ?? lastRun ?? null;
  const failed = Boolean(lastRun) && (lastRun.success === false || FAILED.includes(String(meta?.status).toLowerCase()));
  const flagged = meta && (meta.semantic_review_required || meta.reference_review_required || meta.quality_review_required);
  const notes = [...(meta?.errors ?? []), ...(meta?.warnings ?? [])].map(String);

  return (
    <Page>
      <PageHeader title="AI interview questions"
        subtitle="Pick an interview, set up the questions, generate them and refine them before approving." />

      <Card className="mt-6" title="Interview">
        <div className="mb-4 flex gap-2">
          <Button type="button" variant={bulk ? 'secondary' : undefined} disabled={bulkRunning} onClick={() => switchMode(false)}>
            One interview
          </Button>
          <Button type="button" variant={bulk ? undefined : 'secondary'} disabled={bulkRunning} onClick={() => switchMode(true)}>
            Several interviews
          </Button>
        </div>
        {interviews.isPending ? (
          <BlockSkeleton rows={1} />
        ) : interviews.isError ? (
          <ErrorState error={interviews.error} onRetry={() => interviews.refetch()} />
        ) : !options.length ? (
          <p className="text-sm text-ink">There are no interviews yet. Schedule one first.</p>
        ) : bulk ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink-soft">{picked.length} selected</span>
              <span className="flex gap-3">
                <button type="button" className="text-primary underline" disabled={bulkRunning}
                  onClick={() => setPicked(options.map((i) => i.id))}>Select all</button>
                <button type="button" className="text-primary underline" disabled={bulkRunning}
                  onClick={() => setPicked([])}>Clear</button>
              </span>
            </div>
            <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-lg border border-line">
              {options.map((i) => (
                <li key={i.id}>
                  <label className="flex items-center gap-3 px-3 py-2 text-sm text-ink">
                    <input type="checkbox" checked={picked.includes(i.id)} disabled={bulkRunning}
                      onChange={() => setPicked((p) => (p.includes(i.id) ? p.filter((x) => x !== i.id) : [...p, i.id]))} />
                    <span>{labelFor(i)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Select label="Interview" value={interviewId} onChange={pickInterview}>
            <option value="">Choose an interview</option>
            {options.map((i) => <option key={i.id} value={i.id}>{labelFor(i)}</option>)}
          </Select>
        )}
      </Card>

      {(bulk ? picked.length > 0 : interviewId) && (
        <>
          <form onSubmit={bulk ? runBulk : submit} noValidate className="mt-6 space-y-6">
            <Card title="Candidate and setup">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Textarea
                    label={bulk ? 'Shared context for every candidate (optional)' : 'Resume summary'}
                    rows={4} value={form.resume_summary} onChange={set('resume_summary')}
                    helper={bulk
                      ? "Each job's description and requirements, and each candidate's profile, are included automatically."
                      : "Filled from the candidate's profile and the job's description and requirements. Edit it if needed. The AI does not read resume files."} />
                </div>
                {!auto && (
                  <>
                    <Select label="Question source" value={form.generation_mode} onChange={set('generation_mode')}>
                      {MODES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </Select>
                    <Input label="Focus skills (optional)" helper="Separate with commas." value={form.focus_skills} onChange={set('focus_skills')} />
                  </>
                )}
              </div>
              <label className="mt-4 flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={form.include_reference_answers}
                  onChange={(e) => setForm((f) => ({ ...f, include_reference_answers: e.target.checked }))} />
                Include reference answers
              </label>
              {bulk && (
                <label className="mt-3 flex items-start gap-2 text-sm text-ink">
                  <input type="checkbox" className="mt-1" checked={autoDomains}
                    onChange={(e) => setAutoDomains(e.target.checked)} />
                  Choose the domains for each interview from its job's requirements (up to 3 domains of 3 questions,
                  AI only). Untick to use one setup you write below for everyone.
                </label>
              )}
            </Card>

            {selectedJob && (
              <p className="text-sm text-ink-soft">
                Domains and focus skills were filled in from the job “{selectedJob.title}”. Edit them as needed.
              </p>
            )}
            {!auto && form.domains.map((d, i) => (
              <Card key={d.id} title={`Domain ${i + 1}`}
                action={form.domains.length > 1 && (
                  <Button type="button" variant="secondary"
                    onClick={() => setForm((f) => ({ ...f, domains: f.domains.filter((x) => x.id !== d.id) }))}>
                    Remove
                  </Button>
                )}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input label="Domain name" maxLength={150} value={d.domain_name}
                    onChange={(e) => setDomain(d.id, { domain_name: e.target.value })} />
                  <Input label="Questions in this domain" type="number" value={d.total_questions}
                    onChange={(e) => setDomain(d.id, { total_questions: e.target.value })} />
                  <Select label="Difficulty" value={d.difficulty_mode}
                    onChange={(e) => setDomain(d.id, { difficulty_mode: e.target.value })}>
                    {DIFFICULTY_MODES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </Select>
                  <Input label="Focus skills (optional)" value={d.focus_skills}
                    onChange={(e) => setDomain(d.id, { focus_skills: e.target.value })} />
                  {d.difficulty_mode !== 'automatic' && (
                    <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                      {DIFFICULTIES.map((k) => (
                        <Input key={k} label={`${titleCase(k)}${d.difficulty_mode === 'hybrid' ? ' (min)' : ''}`}
                          type="number" value={d[k]} onChange={(e) => setDomain(d.id, { [k]: e.target.value })} />
                      ))}
                    </div>
                  )}
                </div>
                {form.generation_mode !== 'ai' && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-medium text-ink">Your questions for this domain</p>
                    <QuestionRows rows={d.mandatory} onChange={(rows) => setDomain(d.id, { mandatory: rows })} />
                  </div>
                )}
              </Card>
            ))}
            {!auto && (
              <Button type="button" variant="secondary"
                onClick={() => setForm((f) => ({ ...f, domains: [...f.domains, newDomain()] }))}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Add domain
              </Button>
            )}

            {form.generation_mode !== 'ai' && !bulk && (
              <Card title="Personalised questions">
                <QuestionRows rows={form.personalised} onChange={(rows) => setForm((f) => ({ ...f, personalised: rows }))} />
              </Card>
            )}

            {problems.length > 0 && (
              <ul role="alert" className="list-disc space-y-1 rounded-lg bg-warning-bg px-8 py-3 text-sm text-warning-text">
                {problems.map((p) => <li key={p}>{p}</li>)}
              </ul>
            )}
            {error && <p role="alert" className="text-sm text-error-text">{error}</p>}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="mr-auto text-sm text-ink-soft">{auto ? 'Domains come from each job' : `${totals(form)} questions in total`}</span>
              {!bulk && (
                <Button type="button" variant="secondary" onClick={preview} loading={difficulty.isPending} disabled={generate.isPending}>
                  Preview difficulty
                </Button>
              )}
              <Button type="submit" loading={bulk ? bulkRunning : generate.isPending}
                disabled={difficulty.isPending || (!bulk && locked)}>
                {bulk ? `Generate for ${picked.length} interview${picked.length > 1 ? 's' : ''}` : 'Generate questions'}
              </Button>
            </div>
            {!bulk && generate.isPending && (
              <p role="status" className="text-right text-sm text-ink-soft">
                Generating can take a minute or two. Keep this page open.
              </p>
            )}
          </form>

          {bulk && Object.keys(bulkResults).length > 0 && (
            <Card title="Progress" className="mt-6"
              action={bulkRunning && (
                <Button type="button" variant="secondary" onClick={() => { stopRef.current = true; }}>
                  Stop after current
                </Button>
              )}>
              <p className="text-sm text-ink-soft">
                {picked.filter((id) => bulkResults[id]?.state === 'done').length} of {picked.length} done.
                Each takes about a minute. Keep this page open. Open each set to review it, then approve.
              </p>
              <ul className="mt-3 divide-y divide-line text-sm">
                {picked.map((id) => {
                  const r = bulkResults[id] ?? { state: 'queued' };
                  const i = options.find((o) => o.id === id);
                  return (
                    <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div>
                        <p className="text-ink">{i ? labelFor(i) : `Interview #${id}`}</p>
                        {r.message && <p role={r.state === 'failed' ? 'alert' : undefined}
                          className={`text-xs ${r.state === 'failed' ? 'text-error-text' : 'text-ink-soft'}`}>{r.message}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={r.state === 'failed' ? 'text-error-text' : r.state === 'done' ? 'text-primary' : 'text-ink-soft'}>
                          {{ queued: 'Waiting', running: 'Generating…', done: 'Done', failed: 'Failed', skipped: 'Skipped' }[r.state]}
                        </span>
                        {r.state === 'done' && (
                          <Button type="button" variant="secondary" className="h-8 px-3" onClick={() => reviewOne(id)}>Review</Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          {!bulk && plan && <PlanSummary plan={plan} />}

          {!bulk && failed && (
            <Card title="Generation did not finish" className="mt-6">
              <div role="alert" className="space-y-2 text-sm text-error-text">
                <p>{titleCase(String(meta?.status ?? 'failed').toLowerCase())}. Nothing was saved, so change the setup and try again.</p>
                {notes.map((m, i) => <p key={i}>{m}</p>)}
              </div>
            </Card>
          )}

          {!bulk && (
          <Card title="Questions for this interview" className="mt-6"
            action={questions.length > 0 && (
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={checkDuplicates} loading={busy === 'dupes'}
                  disabled={Boolean(busy)}>
                  Check duplicates
                </Button>
                {status === 'pending_approval' && (
                  <Button type="button" onClick={approveAll} loading={busy === 'approve'} disabled={Boolean(busy)}>
                    Approve
                  </Button>
                )}
              </div>
            )}>
            {stored.isPending ? (
              <BlockSkeleton rows={2} />
            ) : stored.isError && !noneYet ? (
              <ErrorState error={stored.error} onRetry={() => stored.refetch()} />
            ) : !questions.length ? (
              <p className="text-sm text-ink-soft">No questions yet. Fill in the setup above and generate them.</p>
            ) : (
              <>
                <p className="text-sm text-ink-soft">
                  {questions.length} questions{status ? `. Status: ${titleCase(status)}` : ''}.
                  {status === 'pending_approval' && ' Review them, then approve.'}
                </p>
                {flagged && (
                  <p className="mt-2 rounded-lg bg-warning-bg px-4 py-2 text-sm text-warning-text">
                    The automatic quality checks could not fully confirm these questions. Read each question and
                    reference answer before approving.
                  </p>
                )}
                {notes.length > 0 && (
                  <details className="mt-2 text-sm text-ink-soft">
                    <summary className="cursor-pointer">Notes from the AI ({notes.length})</summary>
                    <ul className="mt-2 list-disc pl-5">
                      {notes.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </details>
                )}
                {!locked && (
                  <div className="mt-4 max-w-xl">
                    <Input label="Instructions for replacements (optional)" maxLength={3000} value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      helper="Used when you press Replace, for example: use a practical scenario." />
                  </div>
                )}
                {actionError && <p role="alert" className="mt-3 text-sm text-error-text">{actionError}</p>}

                <ol className="mt-4 space-y-3">
                  {questions.map((q, i) => {
                    const text = q.question ?? q.question_text ?? '';
                    return (
                      <li key={`${i}-${text}`} className="rounded-lg border border-line p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                          <span className="font-semibold text-ink">Q{i + 1}</span>
                          {q.domain && <span>{q.domain}</span>}
                          {q.difficulty && <span className="rounded-full bg-canvas px-2 py-0.5">{titleCase(q.difficulty)}</span>}
                          {q.source && <span className="rounded-full bg-canvas px-2 py-0.5">{SOURCE[q.source] ?? titleCase(q.source)}</span>}
                          {q.mandatory && <span className="rounded-full bg-canvas px-2 py-0.5">Mandatory</span>}
                        </div>
                        <p className="mt-2 whitespace-pre-line text-sm text-ink">{text}</p>
                        {q.reference_answer && (
                          <details className="mt-2 text-sm text-ink">
                            <summary className="cursor-pointer text-primary">Reference answer (recruiter only)</summary>
                            <p className="mt-2 whitespace-pre-wrap">{q.reference_answer}</p>
                            {q.expected_keywords?.length > 0 && (
                              <p className="mt-2 text-ink-soft">Keywords: {q.expected_keywords.join(', ')}</p>
                            )}
                            {q.evaluation_criteria?.length > 0 && (
                              <ul className="mt-2 list-disc pl-5 text-ink-soft">
                                {q.evaluation_criteria.map((c, n) => <li key={n}>{c}</li>)}
                              </ul>
                            )}
                          </details>
                        )}
                        {!locked && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {q.source === 'ai' && !q.mandatory && (
                              <Button type="button" variant="secondary" className="h-8 px-3"
                                disabled={Boolean(busy)} loading={busy === `regen-${i}`} onClick={() => replaceQuestion(i)}>
                                Replace
                              </Button>
                            )}
                            {!q.reference_answer && (
                              <Button type="button" variant="secondary" className="h-8 px-3"
                                disabled={Boolean(busy)} loading={busy === `ref-${i}`} onClick={() => addReference(i)}>
                                Add reference answer
                              </Button>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>

                {duplicates && (
                  <div className="mt-4 text-sm text-ink">
                    <p className="font-medium">
                      {duplicates.matches?.length
                        ? `${duplicates.matches.length} similar pair(s) found`
                        : 'No duplicate or overlapping questions found.'}
                    </p>
                    {duplicates.status === 'degraded' && (
                      <p className="text-ink-soft">Only exact repeats were checked; similarity checking is unavailable right now.</p>
                    )}
                    <ul className="mt-2 space-y-1">
                      {(duplicates.matches ?? []).map((m) => (
                        <li key={`${m.first_index}-${m.second_index}`}>
                          Q{m.first_index + 1} and Q{m.second_index + 1}: {titleCase(m.classification)}
                          {' '}({Math.round(m.similarity * 100)}% similar)
                          {m.action === 'regenerate_ai_question' && ' – replace one of them'}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </Card>
          )}
        </>
      )}
    </Page>
  );
}