import { useEffect, useRef } from 'react';
import { AlertCircle, Mic, MicOff, PhoneOff, Video, VideoOff, Volume2 } from 'lucide-react';
import { Track } from 'livekit-client';
import Button from '@/components/ui/Button';

const labelFor = (p) => (p.identity.startsWith('candidate') ? 'Candidate' : p.name || 'Interviewer');

// One person's camera picture. Shows their initial while the camera is off.
export function VideoTile({ participant, label, showName = true, className = '' }) {
  const ref = useRef(null);
  const cam = participant.getTrackPublication(Track.Source.Camera);
  const mic = participant.getTrackPublication(Track.Source.Microphone);
  const track = cam?.track ?? null;
  const camOff = !track || cam.isMuted;
  const micOff = !mic || mic.isMuted;
  const name = label ?? labelFor(participant);

  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return undefined;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);

  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-lg bg-black ${
        participant.isSpeaking ? 'ring-2 ring-primary' : ''
      } ${className}`}
    >
      <video
        ref={ref}
        autoPlay
        playsInline
        muted
        aria-label={`${name} camera`}
        className={`h-full w-full object-cover ${participant.isLocal ? '-scale-x-100' : ''} ${camOff ? 'invisible' : ''}`}
      />
      {camOff && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white/80">
          <VideoOff className="h-6 w-6" aria-hidden="true" />
          <span className="text-xs">Camera off</span>
        </div>
      )}
      {(showName || micOff) && (
        <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
          {micOff && <MicOff className="h-3 w-3 text-red-400" aria-label="Microphone off" />}
          {showName && name}
          {showName && participant.isLocal ? ' (you)' : ''}
        </span>
      )}
    </div>
  );
}

// The candidate's shared screen. Click it for full screen. Shows a note until the candidate shares.
export function ScreenTile({ participant, className = '' }) {
  const ref = useRef(null);
  const track = participant.getTrackPublication(Track.Source.ScreenShare)?.track ?? null;
  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return undefined;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  if (!track) {
    return (
      <div className={`flex aspect-video items-center justify-center rounded-lg border border-dashed border-line p-4 text-center text-sm text-ink-soft ${className}`}>
        {labelFor(participant)} has not shared their screen yet.
      </div>
    );
  }
  return (
    <div className={`overflow-hidden rounded-lg bg-black ${className}`}>
      <video
        ref={ref}
        autoPlay
        playsInline
        muted
        title="Click for full screen"
        aria-label={`${labelFor(participant)} screen`}
        onClick={(e) => e.currentTarget.requestFullscreen?.()}
        className="aspect-video w-full cursor-zoom-in object-contain"
      />
      <p className="bg-black/60 px-2 py-1 text-xs text-white">{labelFor(participant)} screen</p>
    </div>
  );
}

// Plays the other people's microphones. Your own microphone is never played back.
function AudioSink({ participant }) {
  const ref = useRef(null);
  const track = participant.getTrackPublication(Track.Source.Microphone)?.track ?? null;
  useEffect(() => {
    const el = ref.current;
    if (!track || !el) return undefined;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <audio ref={ref} autoPlay />;
}

export function RemoteAudio({ live }) {
  return live.remote.map((p) => <AudioSink key={p.identity} participant={p} />);
}

// Microphone, camera and leave buttons.
export function LiveControls({ live, compact = false }) {
  const connected = live.status === 'connected' || live.status === 'reconnecting';
  const round =
    'inline-flex items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-60 ' +
    (compact ? 'h-8 w-8' : 'h-10 w-10');
  const icon = compact ? 'h-4 w-4' : 'h-5 w-5';
  const tone = (on) =>
    on ? 'border-slate-500 bg-surface text-ink hover:bg-canvas' : 'border-error bg-error-bg text-error-text';
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={!connected}
        onClick={live.toggleMic}
        aria-pressed={live.micOn}
        aria-label={live.micOn ? 'Turn microphone off' : 'Turn microphone on'}
        className={`${round} ${tone(live.micOn)}`}
      >
        {live.micOn ? <Mic className={icon} aria-hidden="true" /> : <MicOff className={icon} aria-hidden="true" />}
      </button>
      <button
        type="button"
        disabled={!connected}
        onClick={live.toggleCam}
        aria-pressed={live.camOn}
        aria-label={live.camOn ? 'Turn camera off' : 'Turn camera on'}
        className={`${round} ${tone(live.camOn)}`}
      >
        {live.camOn ? <Video className={icon} aria-hidden="true" /> : <VideoOff className={icon} aria-hidden="true" />}
      </button>
      {live.leave && !compact && (
        <button
          type="button"
          disabled={!connected}
          onClick={live.leave}
          aria-label="Leave live video"
          className={`${round} border-error bg-error text-white hover:bg-error-text`}
        >
          <PhoneOff className={icon} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// One line about the connection, with the action that fits it.
export function LiveStatus({ live, quiet = false }) {
  const { status } = live;
  if (status === 'connected' && !live.audioBlocked && !live.mediaError) return null;
  return (
    <div aria-live="polite" className="space-y-2 text-sm">
      {status === 'connecting' && <p className="text-ink-soft">Connecting to live video…</p>}
      {status === 'reconnecting' && <p className="text-warning-text">Connection lost. Reconnecting…</p>}
      {status === 'ended' && (
        <p className="text-ink-soft">
          The live video ended.{' '}
          <button type="button" className="text-primary underline" onClick={live.retry}>Reconnect</button>
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="flex items-start gap-1.5 text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {live.error}
            {quiet ? ' Your interview continues.' : ''}{' '}
            <button type="button" className="text-primary underline" onClick={live.retry}>Try again</button>
          </span>
        </p>
      )}
      {live.mediaError && (
        <p role="alert" className="flex items-start gap-1.5 text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {live.mediaError}
        </p>
      )}
      {live.audioBlocked && (
        <button type="button" onClick={live.enableAudio} className="inline-flex items-center gap-1.5 text-primary underline">
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          Turn on sound
        </button>
      )}
    </div>
  );
}

// Interviewer view: everyone in the room, controls, and the connection status.
export function LiveVideoPanel({ live }) {
  if (live.left) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">You left the live video. The interview is still in progress.</p>
        <Button variant="secondary" onClick={live.join}>Join live video</Button>
      </div>
    );
  }
  const waiting = live.status === 'connected' && live.remote.length === 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          role="status"
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            live.status === 'connected' ? 'bg-success-bg text-success-text' : 'bg-line text-ink-soft'
          }`}
        >
          {live.status === 'connected' ? 'Live' : live.status === 'reconnecting' ? 'Reconnecting' : live.status === 'connecting' ? 'Connecting' : 'Not connected'}
        </span>
        <LiveControls live={live} />
      </div>
      <LiveStatus live={live} />
      {live.remote
        .filter((p) => p.identity.startsWith('candidate'))
        .map((p) => (
          <ScreenTile key={`screen-${p.identity}`} participant={p} />
        ))}
      <div className="grid gap-3 sm:grid-cols-2">
        {live.remote.map((p) => (
          <VideoTile key={p.identity} participant={p} />
        ))}
        {waiting && (
          <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-line p-4 text-center text-sm text-ink-soft">
            Waiting for the candidate&rsquo;s video…
          </div>
        )}
        {live.local && live.camOn && <VideoTile participant={live.local} />}
      </div>
      <RemoteAudio live={live} />
    </div>
  );
}

// Candidate view: a small dock in the corner. The candidate's own picture is passed as children.
// Live video never blocks the interview, so errors are shown quietly.
export function LiveDock({ live, children }) {
  const interviewer = live.remote.filter((p) => !p.identity.startsWith('candidate'));
  return (
    <div className="fixed bottom-4 right-4 z-10 flex w-40 flex-col items-end gap-2 sm:w-48">
      {interviewer.map((p) => (
        <VideoTile key={p.identity} participant={p} label="Interviewer" className="w-full shadow-lg" />
      ))}
      <div className="w-full shadow-lg">{children}</div>
      <div className="flex w-full flex-col items-end gap-1 rounded-lg bg-surface/90 p-1.5 text-xs">
        <LiveControls live={{ ...live, leave: null }} compact />
        <LiveStatus live={live} quiet />
      </div>
      <RemoteAudio live={live} />
    </div>
  );
}