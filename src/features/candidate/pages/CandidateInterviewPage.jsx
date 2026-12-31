import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { sessionApi, sessionErrorMessage } from '@/api/candidate.api';
import useScreenShare from '../../live/useScreenShare';
import useInterviewMonitoring from '../useInterviewMonitoring';
import { LIVEKIT, PROCTORING, RECORDING } from '../proctoring/config';
import useCameraMic from '../proctoring/useCameraMic';
import useInterviewRecorder from '../proctoring/useInterviewRecorder';
import useRecordingUpload from '../proctoring/useRecordingUpload';
import { CameraGate, CameraPreview, DeviceCheck, UploadStatus } from '../proctoring/ProctoringUI';
import useLiveKitRoom from '../../live-video/useLiveKitRoom';
import { LiveDock } from '../../live-video/LiveVideo';

const utcMs = (v) => new Date(/(Z|[+-]\d\d:\d\d)$/.test(v) ? v : `${v}Z`).getTime();
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

function Shell({ children, wide }) {
  return (
    <div data-role="admin" className="min-h-screen bg-canvas px-4 py-8">
      <main className={`mx-auto ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
        <p className="mb-6 font-serif text-2xl font-bold text-primary">HireIQ</p>
        {children}
      </main>
    </div>
  );
}

// Candidates may not copy the question out or paste an answer in.
const block = (e) => e.preventDefault();

const Panel = ({ children }) => (
  <div className="rounded-card border border-line bg-surface p-6">{children}</div>
);

export default function CandidateInterviewPage() {
  const { token } = useParams();
  const [session, setSession] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState('loading'); // loading | intro | questions | review | done
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // question index -> text
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [agreed, setAgreed] = useState(false); // honesty pledge on the intro screen
  const [leaves, setLeaves] = useState(0); // times the candidate left this window during the questions
  const saved = useRef({}); // what the server already holds
  const submitting = useRef(false);

  const open = useCallback((data) => {
    const map = Object.fromEntries(data.submitted_responses.map((r) => [r.question_index, r.answer_text]));
    saved.current = map;
    setAnswers(map);
    setSession(data);
    setStep(data.interview.started_at ? 'questions' : 'intro');
  }, []);

  useEffect(() => {
    let ignore = false;
    sessionApi
      .load(token)
      .then((d) => !ignore && open(d))
      .catch((e) => !ignore && setLoadError(sessionErrorMessage(e)));
    return () => {
      ignore = true;
    };
  }, [token, open]);

  // Use the questions generated and approved for this interview, else the job's own list.
  // Only the question text is kept: reference answers and criteria are never shown to candidates.
  const questions = (session?.questions ?? session?.interview?.questions ?? session?.job.questions ?? [])
    .map((q) => ({ question: q.question ?? q.question_text ?? '' }));
  const dirty = Object.entries(answers).filter(([i, t]) => t.trim() && t !== saved.current[i]);
  const filled = Object.values(answers).filter((t) => t.trim()).length;
  const deadline = session?.interview.started_at
    ? utcMs(session.interview.started_at) + session.interview.duration_minutes * 60000
    : null;
  const remaining = deadline ? deadline - now : null;

  useEffect(() => {
    if (step !== 'questions' && step !== 'review') return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [step]);

  // Count each time the candidate switches tab or window while answering.
  useEffect(() => {
    if (step !== 'questions') return undefined;
    const away = () => setLeaves((n) => n + 1);
    window.addEventListener('blur', away);
    return () => window.removeEventListener('blur', away);
  }, [step]);

  // Report tab switches, copy/paste attempts and connection drops while the interview is running.
  const report = useInterviewMonitoring(token, step === 'questions' || step === 'review');

  // Camera, microphone and recording. A lost device is reported as CAMERA_/MICROPHONE_INTERRUPTED.
  const running = step === 'questions' || step === 'review';
  const cam = useCameraMic(PROCTORING ? report : undefined);
  const rec = useInterviewRecorder();
  const upload = useRecordingUpload(token);

  // The candidate must share their entire screen for the whole interview.
  const screen = useScreenShare();

  // Live video: join the interview's LiveKit room while the interview runs and share the camera,
  // microphone and screen. The room is left as soon as the interview is submitted. A failure here
  // never stops the interview.
  const live = useLiveKitRoom({
    enabled: LIVEKIT && running,
    fetchCredentials: () => sessionApi.getLivekitToken(token),
    stream: cam.stream,
    screen: screen.stream,
  });

  // Record while the interview runs. A new part starts if the camera comes back after an interruption.
  useEffect(() => {
    if (RECORDING && running && cam.stream && rec.status === 'idle') rec.start(cam.stream);
  }, [running, cam.stream, rec.status, rec.start]); // eslint-disable-line react-hooks/exhaustive-deps

  // Camera lost: close the current recording part now instead of relying on the browser to do it.
  useEffect(() => {
    if (RECORDING && !cam.stream && rec.status === 'recording') rec.finish();
  }, [cam.stream, rec.status]); // eslint-disable-line react-hooks/exhaustive-deps

  // After the answers are submitted: stop recording, switch the camera off and upload the video.
  const wrappedUp = useRef(false);
  useEffect(() => {
    if (step !== 'done' || wrappedUp.current) return;
    wrappedUp.current = true;
    (async () => {
      const parts = RECORDING ? await rec.finish() : [];
      cam.stop();
      screen.stop();
      if (parts.length) upload.start(parts);
    })();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // Do not let the page close while the recording is still uploading.
  useEffect(() => {
    if (!upload.busy) return undefined;
    const warn = (e) => (e.preventDefault(), (e.returnValue = ''));
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [upload.busy]);

  useEffect(() => {
    if (!dirty.length && step !== 'questions') return undefined;
    const warn = (e) => dirty.length && (e.preventDefault(), (e.returnValue = ''));
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  });

  // Saves changed answers. Blank answers are skipped: the API rejects empty text.
  const save = async (complete = false) => {
    const responses = dirty.map(([i, t]) => ({ question_index: Number(i), answer_text: t }));
    if (!responses.length) return complete ? sessionApi.complete(token) : null;
    const data = await sessionApi.save(token, responses, complete);
    saved.current = { ...saved.current, ...Object.fromEntries(dirty) };
    return data;
  };

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      return true;
    } catch (e) {
      if ([400, 404, 410].includes(e.response?.status)) setLoadError(sessionErrorMessage(e));
      else setError(`${sessionErrorMessage(e)} Your answers are still on this page.`);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const begin = () => run(async () => { open(await sessionApi.start(token)); setStep('questions'); });
  const go = async (to) => (await run(save)) && setIndex(to);
  const submit = async () => {
    if (submitting.current) return;
    submitting.current = true;
    if (await run(() => save(true))) setStep('done');
    submitting.current = false;
  };

  // The server does not enforce the duration, so submit when the time is up.
  useEffect(() => {
    if (remaining !== null && remaining <= 0 && (step === 'questions' || step === 'review')) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining <= 0, step]);

  if (loadError) return <Shell><Panel><h1 className="text-xl font-bold text-ink">Interview unavailable</h1><p role="alert" className="mt-2 text-sm text-ink-soft">{loadError}</p></Panel></Shell>;
  if (step === 'loading') return <Shell><p role="status" className="text-sm text-ink-soft">Loading your interview…</p></Shell>;
  if (step === 'done') return <Shell><Panel><h1 className="text-xl font-bold text-ink">Thank you, {session.candidate.full_name}</h1><p className="mt-2 text-sm text-ink-soft">Your answers have been submitted. The hiring team will be in touch.{upload.phase === 'idle' ? ' You can close this page.' : ''}</p><UploadStatus upload={upload} /></Panel></Shell>;

  const { job, interview, candidate } = session;

  if (step === 'intro') {
    return (
      <Shell>
        <Panel>
          <h1 className="text-xl font-bold text-ink">{job.title} interview</h1>
          <p className="mt-1 text-sm text-ink-soft">Hello {candidate.full_name}.{job.department ? ` ${job.department}.` : ''}</p>
          {job.description && <p className="mt-3 whitespace-pre-line text-sm text-ink">{job.description}</p>}
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink">
            <li>{questions.length} question(s), one at a time.</li>
            <li>You have {interview.duration_minutes} minutes once you start. Your answers are submitted automatically when time runs out.</li>
            <li>Answers are saved as you move between questions. Once you submit, you cannot change them.</li>
            <li>Stay on this page. Copying and pasting are turned off, and switching to another tab or window is not allowed.</li>
            <li>Tab switches, copy and paste attempts and connection drops are recorded and shown to the hiring team. No screenshots are collected.</li>
            {PROCTORING && <li>An interviewer may join to watch your camera and hear your microphone live, and may speak with you.</li>}
            {PROCTORING && <li>You must share your entire screen for the whole interview. An interviewer may watch it live. It is not recorded. Close anything private first.</li>}
            {PROCTORING && (
              <li>
                {RECORDING
                  ? 'Your camera and microphone are used during the interview. Video and audio are recorded and uploaded securely, and the hiring team can view the recording. If your camera or microphone disconnects, this is also reported.'
                  : 'Your camera and microphone must stay on during the interview, and a live preview is shown on screen. Video and audio are not recorded or stored. If your camera or microphone disconnects, this is reported to the hiring team.'}
              </li>
            )}
          </ul>
          {PROCTORING && <DeviceCheck cam={cam} />}
          {PROCTORING && (
            <div className="mt-4 text-sm">
              {screen.stream
                ? <p role="status" className="text-ink">Your screen is being shared.</p>
                : <Button variant="secondary" onClick={screen.request}>Share entire screen</Button>}
              {screen.error && <p role="alert" className="mt-2 text-error-text">{screen.error}</p>}
            </div>
          )}
          <label className="mt-4 flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            I will answer on my own, without help from other people, AI tools or notes.
          </label>
          {!questions.length && <p className="mt-3 text-sm text-error-text">This interview has no questions yet. Contact the recruiter.</p>}
          {error && <p role="alert" className="mt-3 text-sm text-error-text">{error}</p>}
          <div className="mt-6 flex justify-end"><Button onClick={begin} loading={busy} disabled={!questions.length || !agreed || (PROCTORING && (cam.status !== 'ready' || !screen.stream))}>Start interview</Button></div>
        </Panel>
      </Shell>
    );
  }

  const timer = remaining !== null && (
    <span role="timer" className={`text-sm font-medium ${remaining < 300000 ? 'text-error-text' : 'text-ink'}`}>{clock(remaining)}</span>
  );

  // No answering without the camera: after a refresh or a lost device the candidate must turn it back on.
  if (PROCTORING && running && !cam.stream) {
    return <Shell><CameraGate cam={cam} timer={timer} /></Shell>;
  }
  // No answering without the screen: the candidate must share it again if sharing stops.
  if (PROCTORING && running && !screen.stream) {
    return (
      <Shell>
        <Panel>
          <div className="flex items-center justify-between"><h1 className="text-xl font-bold text-ink">Share your screen to continue</h1>{timer}</div>
          <p className="mt-2 text-sm text-ink-soft">Screen sharing has stopped. Share your entire screen to return to your answers.</p>
          {screen.error && <p role="alert" className="mt-2 text-sm text-error-text">{screen.error}</p>}
          <div className="mt-4 flex justify-end"><Button onClick={screen.request}>Share entire screen</Button></div>
        </Panel>
      </Shell>
    );
  }
  const ownPreview = (
    <CameraPreview stream={cam.stream} recording={rec.status === 'recording'} className="aspect-video w-full" />
  );
  const preview = PROCTORING && (LIVEKIT ? (
    <LiveDock live={live}>{ownPreview}</LiveDock>
  ) : (
    <div className="fixed bottom-4 right-4 z-10 w-32 shadow-lg sm:w-40">{ownPreview}</div>
  ));

  if (step === 'review') {
    const missing = questions.length - filled;
    return (
      <Shell wide>
        {preview}
        <Panel>
          <div className="flex items-center justify-between"><h1 className="text-xl font-bold text-ink">Review and submit</h1>{timer}</div>
          <p className="mt-2 text-sm text-ink">{filled} of {questions.length} questions answered.</p>
          {missing > 0 && <p className="mt-1 text-sm text-warning-text">{missing} question(s) have no answer. They will be submitted blank.</p>}
          <ul className="mt-4 space-y-1 text-sm">
            {questions.map((q, i) => (
              <li key={i}><button type="button" className="text-left text-primary underline" onClick={() => { setIndex(i); setStep('questions'); }}>{i + 1}. {answers[i]?.trim() ? 'Answered' : 'Not answered'}</button></li>
            ))}
          </ul>
          {error && <p role="alert" className="mt-3 text-sm text-error-text">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => setStep('questions')}>Back</Button>
            <Button loading={busy} onClick={submit}>Submit interview</Button>
          </div>
        </Panel>
      </Shell>
    );
  }

  const last = index === questions.length - 1;
  return (
    <Shell wide>
      {preview}
      <Panel>
        <div className="flex items-center justify-between text-sm text-ink-soft">
          <span>Question {index + 1} of {questions.length}</span>{timer}
        </div>
        {leaves > 0 && (
          <p role="alert" className="mt-3 rounded-lg bg-warning-bg px-3 py-2 text-sm text-warning-text">
            You left this page {leaves} time{leaves > 1 ? 's' : ''}. Please stay on this page until you submit.
          </p>
        )}
        <h1 className="mt-3 select-none whitespace-pre-line text-lg font-semibold text-ink" onCopy={block} onCut={block} onContextMenu={block}>
          {questions[index].question}
        </h1>
        <label htmlFor="answer" className="sr-only">Your answer</label>
        <textarea
          id="answer" rows={10} value={answers[index] ?? ''} placeholder="Type your answer here"
          onChange={(e) => setAnswers((a) => ({ ...a, [index]: e.target.value }))}
          onBlur={() => run(save)}
          onPaste={block} onCopy={block} onCut={block} onDrop={block} onContextMenu={block}
          autoComplete="off"
          className="mt-4 w-full rounded-lg border border-slate-500 bg-surface px-3 py-2 text-sm text-ink"
        />
        <p className="mt-1 text-xs text-ink-soft">Pasting is turned off. Type your answer in your own words.</p>
        {error && <p role="alert" className="mt-2 text-sm text-error-text">{error}</p>}
        <div className="mt-4 flex justify-between gap-2">
          <Button variant="secondary" disabled={busy || index === 0} onClick={() => go(index - 1)}>Previous</Button>
          {last
            ? <Button loading={busy} onClick={async () => (await run(save)) && setStep('review')}>Review</Button>
            : <Button loading={busy} onClick={() => go(index + 1)}>Next</Button>}
        </div>
      </Panel>
    </Shell>
  );
}