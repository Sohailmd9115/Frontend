import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ConnectionState, LocalAudioTrack, LocalVideoTrack, Room, RoomEvent, Track,
} from 'livekit-client';
import { describeMediaError } from '../candidate/proctoring/useCameraMic';

// Connects to the interview's LiveKit room.
//   enabled           connect while true, disconnect when it turns false or the page closes
//   fetchCredentials  () => Promise<{ server_url, participant_token, ... }> (candidate or admin endpoint)
//   screen            optional MediaStream from getDisplayMedia (candidate). Published as the screen share.
//   stream            optional MediaStream from useCameraMic (candidate). Its camera and microphone
//                     tracks are published instead of opening the devices a second time. Leave it
//                     undefined (interviewer) to join without publishing until a control is used.
// status: idle | connecting | connected | reconnecting | ended | error

export function liveErrorMessage(err) {
  if (err?.userMessage) return err.userMessage;
  const status = err?.response?.status;
  if (status === 401) return 'Your session has expired. Sign in again to watch the interview.';
  if (status === 403) return 'You do not have access to this interview.';
  if (status === 404) return 'This interview link is not valid.';
  if (status === 409 || status === 400) return 'Live video is only available while the interview is in progress.';
  if (err?.response) return 'The server could not start live video. Please try again.';
  if (err?.response === undefined && err?.request) return 'Could not reach the server. Check your connection.';
  return 'Could not connect to the video server. Please try again.';
}

const REFRESH_EVENTS = [
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.TrackPublished,
  RoomEvent.TrackUnpublished,
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ActiveSpeakersChanged,
  RoomEvent.AudioPlaybackStatusChanged,
];

export default function useLiveKitRoom({ enabled, fetchCredentials, stream, screen }) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [left, setLeft] = useState(false); // the person pressed "Leave"
  const [attempt, setAttempt] = useState(0); // bumped by retry()
  const [, setTick] = useState(0); // re-render when the room changes
  const roomRef = useRef(null);
  const fetchRef = useRef(fetchCredentials);

  useEffect(() => {
    fetchRef.current = fetchCredentials;
  });

  const refresh = useCallback(() => setTick((n) => n + 1), []);
  const active = Boolean(enabled) && !left;

  // A new interview (or the end of this one) clears an earlier "Leave".
  useEffect(() => {
    if (!enabled) setLeft(false);
  }, [enabled]);

  // Connect while active; always disconnect on cleanup (interview ended, Leave, page closed).
  useEffect(() => {
    if (!active) {
      setStatus('idle');
      return undefined;
    }
    let cancelled = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    roomRef.current = room;
    setStatus('connecting');
    setError('');
    setMediaError('');

    REFRESH_EVENTS.forEach((ev) => room.on(ev, () => !cancelled && refresh()));
    room.on(RoomEvent.ConnectionStateChanged, (state) => {
      if (cancelled) return;
      if (state === ConnectionState.Connected) setStatus('connected');
      else if (state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting) setStatus('reconnecting');
      refresh();
    });
    // The server closed the room (for example the interview ended) or reconnecting gave up.
    room.on(RoomEvent.Disconnected, () => {
      if (cancelled) return;
      setStatus('ended');
      refresh();
    });
    room.on(RoomEvent.MediaDevicesError, (e) => !cancelled && setMediaError(describeMediaError(e)));

    (async () => {
      try {
        const creds = await fetchRef.current();
        if (cancelled) return;
        if (!creds?.server_url || !creds?.participant_token) {
          throw Object.assign(new Error('Missing LiveKit details'), {
            userMessage: 'The server did not return the details needed for live video.',
          });
        }
        await room.connect(creds.server_url, creds.participant_token);
        if (cancelled) {
          room.disconnect();
          return;
        }
        setStatus('connected');
        refresh();
      } catch (err) {
        if (cancelled) return;
        room.disconnect().catch(() => {});
        setError(liveErrorMessage(err));
        setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
      room.removeAllListeners();
      room.disconnect().catch(() => {});
      if (roomRef.current === room) roomRef.current = null;
      setStatus('idle');
    };
  }, [active, attempt, refresh]);

  // Candidate: publish the camera and microphone from the existing stream, and unpublish a track
  // when its device is lost. This keeps one capture of each device, shared with the recorder.
  useEffect(() => {
    const room = roomRef.current;
    if (stream === undefined || status !== 'connected' || !room) return undefined;
    let stale = false;
    (async () => {
      const me = room.localParticipant;
      const kinds = [['video', Track.Source.Camera], ['audio', Track.Source.Microphone]];
      for (const [kind, source] of kinds) {
        if (stale) return;
        const next = stream?.getTracks().find((t) => t.kind === kind && t.readyState === 'live') ?? null;
        const pub = me.getTrackPublication(source);
        if ((pub?.track?.mediaStreamTrack ?? null) === next) continue;
        try {
          if (pub?.track) await me.unpublishTrack(pub.track, false); // false: the stream's owner stops it
          if (next && !stale) {
            const local = kind === 'video' ? new LocalVideoTrack(next) : new LocalAudioTrack(next);
            await me.publishTrack(local, { source });
          }
        } catch {
          setMediaError('Your camera or microphone could not be shared in the live video.');
        }
      }
      refresh();
    })();
    return () => {
      stale = true;
    };
  }, [stream, status, refresh]);

  // Candidate: publish the shared screen. It is unpublished when the candidate stops sharing.
  useEffect(() => {
    const room = roomRef.current;
    if (screen === undefined || status !== 'connected' || !room) return undefined;
    let stale = false;
    (async () => {
      const me = room.localParticipant;
      const next = screen?.getVideoTracks().find((t) => t.readyState === 'live') ?? null;
      const pub = me.getTrackPublication(Track.Source.ScreenShare);
      if ((pub?.track?.mediaStreamTrack ?? null) === next) return;
      try {
        if (pub?.track) await me.unpublishTrack(pub.track, false);
        if (next && !stale) await me.publishTrack(new LocalVideoTrack(next), { source: Track.Source.ScreenShare });
      } catch {
        setMediaError('Your screen could not be shared in the live video.');
      }
      refresh();
    })();
    return () => {
      stale = true;
    };
  }, [screen, status, refresh]);

  // Turn the camera or microphone on or off. Asks for permission the first time (interviewer).
  const setDevice = useCallback(
    async (kind, on) => {
      const me = roomRef.current?.localParticipant;
      if (!me) return;
      setMediaError('');
      try {
        if (kind === 'camera') await me.setCameraEnabled(on);
        else await me.setMicrophoneEnabled(on);
      } catch (err) {
        setMediaError(describeMediaError(err));
      }
      refresh();
    },
    [refresh]
  );

  const room = roomRef.current;
  const me = room?.localParticipant;
  return {
    status,
    error,
    mediaError,
    local: me ?? null,
    remote: room ? [...room.remoteParticipants.values()] : [],
    micOn: Boolean(me?.isMicrophoneEnabled),
    camOn: Boolean(me?.isCameraEnabled),
    audioBlocked: Boolean(room) && !room.canPlaybackAudio,
    toggleMic: () => setDevice('microphone', !me?.isMicrophoneEnabled),
    toggleCam: () => setDevice('camera', !me?.isCameraEnabled),
    enableAudio: () => room?.startAudio().then(refresh).catch(() => {}),
    leave: () => setLeft(true),
    join: () => setLeft(false),
    retry: () => setAttempt((n) => n + 1),
    left,
  };
}