import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import { adminLiveToken } from '@/api/livekit.api';
import { Track } from 'livekit-client';
import useLiveRoom from './useLiveRoom';

function Media({ track }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    track.attach(el);
    return () => track.detach(el);
  }, [track]);
  if (track.kind === 'audio') return <audio ref={ref} autoPlay />;
  if (track.source === Track.Source.ScreenShare) {
    return <video ref={ref} autoPlay playsInline muted title="Click for full screen" onClick={(e) => e.currentTarget.requestFullscreen?.()} className="my-2 w-full cursor-zoom-in rounded-lg bg-black object-contain" />;
  }
  return <video ref={ref} autoPlay playsInline muted className="aspect-video w-full rounded-lg bg-black object-cover" />;
}

const LABEL = {
  connecting: 'Connecting to live video…',
  reconnecting: 'Connection lost. Reconnecting…',
  disconnected: 'Live video disconnected.',
  error: 'Could not join live video.',
};

export function LiveStatus({ live }) {
  const failed = live.status === 'error' || live.status === 'disconnected';
  return (
    <div className="space-y-2 text-sm">
      {LABEL[live.status] && <p role="status" className="text-ink">{LABEL[live.status]}</p>}
      {live.mediaError && <p role="alert" className="text-error-text">{live.mediaError}</p>}
      {failed && <Button variant="secondary" onClick={live.retry}>Try again</Button>}
      {live.soundBlocked && <Button variant="secondary" onClick={live.startAudio}>Turn on sound</Button>}
    </div>
  );
}

// Other participants. `showLocal` adds your own picture.
export function LivePeople({ live, showLocal = false }) {
  return live.people
    .filter((p) => showLocal || !p.local)
    .map((p) => (
      <figure key={p.id} className={`w-full ${!p.local && p.tracks.some((t) => t.source === Track.Source.ScreenShare) ? 'sm:col-span-2' : ''}`}>
        {p.tracks.filter((t) => !(p.local && t.kind === 'audio')).map((t) => <Media key={t.sid} track={t} />)}
        <figcaption className="mt-1 text-xs text-ink-soft">{p.local ? 'You' : p.id.startsWith('candidate') ? 'Candidate' : 'Interviewer'}</figcaption>
      </figure>
    ));
}

export function AdminLiveCall({ interviewId, active }) {
  const [joined, setJoined] = useState(false);
  const fetchToken = useCallback(() => adminLiveToken(interviewId), [interviewId]);
  const live = useLiveRoom({ enabled: joined && active, fetchToken });

  if (!active) return null;
  if (!joined) return <Button onClick={() => setJoined(true)}>Join live video</Button>;
  return (
    <div className="space-y-3 rounded-card border border-line bg-surface p-4">
      <LiveStatus live={live} />
      <div className="grid gap-3 sm:grid-cols-2">
        <LivePeople live={live} showLocal />
      </div>
      {live.status === 'connected' && live.people.length === 1 && (
        <p className="text-sm text-ink-soft">Waiting for the candidate to connect…</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => live.toggle('mic')}>{live.micOn ? 'Mute microphone' : 'Unmute microphone'}</Button>
        <Button variant="secondary" onClick={() => live.toggle('cam')}>{live.camOn ? 'Turn camera off' : 'Turn camera on'}</Button>
        <Button onClick={() => setJoined(false)}>Leave</Button>
      </div>
    </div>
  );
}