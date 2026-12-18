import { useCallback, useEffect, useRef, useState } from 'react';

export function describeMediaError(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'Camera or microphone access was blocked. Click the camera icon in the address bar, allow both, then try again.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera or microphone was found. Connect one and try again.';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'Your camera or microphone is being used by another app. Close it (for example Zoom or Teams) and try again.';
    case 'OverconstrainedError':
      return 'Your camera does not support the required settings. Try a different camera.';
    default:
      return 'Could not start your camera and microphone. Check your devices and try again.';
  }
}

// Camera and microphone access for the interview.
// onInterrupted('CAMERA_INTERRUPTED' | 'MICROPHONE_INTERRUPTED', { message }) is called when a
// device is unplugged, taken by another app or muted while the stream is live.
export default function useCameraMic(onInterrupted) {
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | requesting | ready | error
  const [error, setError] = useState('');
  const current = useRef(null);
  const callback = useRef(onInterrupted);

  useEffect(() => {
    callback.current = onInterrupted;
  });

  const release = useCallback(() => {
    current.current?.getTracks().forEach((t) => t.stop());
    current.current = null;
    setStream(null);
  }, []);

  const stop = useCallback(() => {
    release();
    setStatus('idle');
  }, [release]);

  const request = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot use the camera here. Use a current Chrome, Edge, Firefox or Safari over a secure (HTTPS) connection.');
      setStatus('error');
      return false;
    }
    release();
    setError('');
    setStatus('requesting');
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      current.current = media;
      media.getTracks().forEach((track) => {
        const device = track.kind === 'video' ? 'CAMERA' : 'MICROPHONE';
        const label = track.kind === 'video' ? 'Camera' : 'Microphone';
        const alive = () => current.current === media;
        track.addEventListener('mute', () => alive() && callback.current?.(`${device}_INTERRUPTED`, { message: `${label} stream muted` }));
        track.addEventListener('ended', () => {
          if (!alive()) return; // stop() was called by us, not a real interruption
          callback.current?.(`${device}_INTERRUPTED`, { message: `${label} stream ended` });
          release();
          setError(`${label} was disconnected. Reconnect it and turn it back on.`);
          setStatus('error');
        });
      });
      setStream(media);
      setStatus('ready');
      return true;
    } catch (err) {
      setError(describeMediaError(err));
      setStatus('error');
      return false;
    }
  }, [release]);

  // Always switch the camera off when the page closes.
  useEffect(() => release, [release]);

  return { stream, status, error, request, stop };
}