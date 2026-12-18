import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Mic, Video } from 'lucide-react';
import Button from '@/components/ui/Button';

// Live camera picture. Muted so the candidate does not hear themselves.
export function CameraPreview({ stream, recording, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <div className={`relative overflow-hidden rounded-lg bg-black ${className}`}>
      <video ref={ref} autoPlay muted playsInline className="h-full w-full -scale-x-100 object-cover" aria-label="Your camera preview" />
      {recording && (
        <span role="status" className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
          Recording
        </span>
      )}
    </div>
  );
}

// Bar that moves when the microphone hears sound.
export function MicMeter({ stream }) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!stream || !Ctx || !stream.getAudioTracks().length) return undefined;
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf;
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      const peak = data.reduce((m, v) => Math.max(m, Math.abs(v - 128)), 0);
      setLevel(Math.min(1, peak / 64));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ctx.close().catch(() => {});
    };
  }, [stream]);
  return (
    <div className="flex items-center gap-2 text-xs text-ink-soft">
      <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="h-2 flex-1 overflow-hidden rounded bg-canvas" role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
        <div className="h-full bg-primary transition-[width] duration-75" style={{ width: `${level * 100}%` }} />
      </div>
    </div>
  );
}

// Intro screen: ask for access, show the preview and the microphone meter.
export function DeviceCheck({ cam }) {
  const ready = cam.status === 'ready';
  return (
    <div className="mt-4 rounded-lg border border-line p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <Video className="h-4 w-4" aria-hidden="true" />
        Camera and microphone check
      </p>
      {ready ? (
        <div className="mt-3 space-y-3">
          <CameraPreview stream={cam.stream} className="aspect-video w-full max-w-xs" />
          <MicMeter stream={cam.stream} />
          <p className="flex items-center gap-1.5 text-xs text-ink-soft">
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
            Speak to check the bar moves. Your camera and microphone are working.
          </p>
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-sm text-ink-soft">You must allow camera and microphone access before you can start.</p>
          {cam.error && (
            <p role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-error-text">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {cam.error}
            </p>
          )}
          <Button className="mt-3" variant="secondary" loading={cam.status === 'requesting'} onClick={cam.request}>
            {cam.error ? 'Try again' : 'Allow camera and microphone'}
          </Button>
        </div>
      )}
    </div>
  );
}

// Replaces the questions when the camera or microphone is not available (for example after a
// page refresh), so no answer is typed without the camera on.
export function CameraGate({ cam, timer }) {
  return (
    <div className="rounded-card border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink">Turn your camera back on</h1>
        {timer}
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        The interview needs your camera and microphone. Your answers are saved and the timer keeps running.
      </p>
      {cam.error && (
        <p role="alert" className="mt-3 flex items-start gap-1.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {cam.error}
        </p>
      )}
      <Button className="mt-4" loading={cam.status === 'requesting'} onClick={cam.request}>
        Allow camera and microphone
      </Button>
    </div>
  );
}

// Shown on the final screen while the recording goes to S3.
export function UploadStatus({ upload }) {
  if (upload.phase === 'idle') return null;
  const pct = Math.round(upload.progress * 100);
  return (
    <div className="mt-4 rounded-lg border border-line p-4" aria-live="polite">
      {upload.phase === 'uploading' && (
        <>
          <p className="text-sm font-medium text-ink">Uploading your recording… {pct}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded bg-canvas" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <div className="h-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink-soft">Keep this page open until the upload finishes.</p>
        </>
      )}
      {upload.phase === 'done' && (
        <p className="flex items-center gap-1.5 text-sm text-ink">
          <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
          Your recording was uploaded. You can close this page.
        </p>
      )}
      {upload.phase === 'error' && (
        <>
          <p role="alert" className="flex items-start gap-1.5 text-sm text-error-text">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {upload.error} Your answers were submitted, but the recording is not uploaded yet.
          </p>
          <Button className="mt-3" variant="secondary" onClick={upload.retry}>Retry upload</Button>
          <p className="mt-2 text-xs text-ink-soft">Keep this page open. The recording is lost if you close it.</p>
        </>
      )}
    </div>
  );
}