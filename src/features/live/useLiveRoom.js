import { useEffect, useRef, useState } from 'react';
import { Room, RoomEvent, Track } from 'livekit-client';
import { describeMediaError } from '@/features/candidate/proctoring/useCameraMic';

// Only device errors get the camera wording. Anything else came from LiveKit, so show what it said.
const DEVICE_ERRORS = ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'OverconstrainedError', 'AbortError'];
const explain = (err) => {
  console.error('Live video:', err);
  return DEVICE_ERRORS.includes(err?.name)
    ? `${describeMediaError(err)} (${err.name})`
    : `Could not send your video. ${err?.name}: ${err?.message}`;
};

// Joins a LiveKit room while `enabled`. Pass `stream` to publish an existing camera/mic stream.
// `fetchToken` must be memoised by the caller.
export default function useLiveRoom({ enabled, fetchToken, stream, screen }) {
  const roomRef = useRef(null);
  const [state, setState] = useState({ status: 'idle', people: [] });
  const [mediaError, setMediaError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;
    const person = (p, local) => ({
      id: p.identity,
      local,
      tracks: [...p.trackPublications.values()].map((pub) => pub.track).filter(Boolean),
    });
    const sync = (status) => {
      if (cancelled) return;
      setState((s) => ({
        status: status ?? s.status,
        people: [person(room.localParticipant, true), ...[...room.remoteParticipants.values()].map((p) => person(p, false))],
        micOn: room.localParticipant.isMicrophoneEnabled,
        camOn: room.localParticipant.isCameraEnabled,
        soundBlocked: !room.canPlaybackAudio,
      }));
    };
    [
      RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected, RoomEvent.TrackSubscribed,
      RoomEvent.TrackUnsubscribed, RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished,
      RoomEvent.TrackMuted, RoomEvent.TrackUnmuted, RoomEvent.AudioPlaybackStatusChanged,
    ].forEach((e) => room.on(e, () => sync()));
    room.on(RoomEvent.Reconnecting, () => sync('reconnecting'));
    room.on(RoomEvent.Reconnected, () => sync('connected'));
    room.on(RoomEvent.Disconnected, () => sync('disconnected'));

    (async () => {
      setState({ status: 'connecting', people: [] });
      setMediaError('');
      try {
        const { server_url, participant_token } = await fetchToken();
        if (cancelled) return;
        await room.connect(server_url, participant_token);
        if (cancelled) return room.disconnect();
        sync('connected');
      } catch (err) {
        console.error('Live video connect:', err);
        if (!cancelled) setState({ status: 'error', people: [] });
        return;
      }
      try {
        if (stream) {
          // Publish copies, so leaving the room never stops the tracks being previewed and recorded.
          for (const t of stream.getTracks()) {
            await room.localParticipant.publishTrack(t.clone(), {
              source: t.kind === 'video' ? Track.Source.Camera : Track.Source.Microphone,
            });
          }
        } else {
          await room.localParticipant.enableCameraAndMicrophone();
        }
        if (screen) {
          await room.localParticipant.publishTrack(screen.getVideoTracks()[0].clone(), { source: Track.Source.ScreenShare });
        }
      } catch (err) {
        if (!cancelled) setMediaError(explain(err));
      }
    })();

    return () => {
      cancelled = true;
      room.disconnect();
      setState({ status: 'idle', people: [] });
    };
  }, [enabled, fetchToken, stream, screen, attempt]);

  const toggle = async (kind) => {
    const me = roomRef.current?.localParticipant;
    if (!me) return;
    try {
      if (kind === 'mic') await me.setMicrophoneEnabled(!me.isMicrophoneEnabled);
      else await me.setCameraEnabled(!me.isCameraEnabled);
      setMediaError('');
    } catch (err) {
      setMediaError(explain(err));
    }
  };

  return {
    ...state,
    mediaError,
    toggle,
    retry: () => setAttempt((n) => n + 1),
    startAudio: () => roomRef.current?.startAudio(),
  };
}