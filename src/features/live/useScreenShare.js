import { useCallback, useEffect, useRef, useState } from 'react';

// Asks the candidate to share their whole screen. Must be called from a click.
export default function useScreenShare() {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const current = useRef(null);

  const stop = useCallback(() => {
    current.current?.getTracks().forEach((t) => t.stop());
    current.current = null;
    setStream(null);
  }, []);

  const request = useCallback(async () => {
    setError('');
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError('This browser cannot share the screen. Use a desktop version of Chrome or Edge.');
      return;
    }
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor' }, audio: false });
      const track = media.getVideoTracks()[0];
      const surface = track.getSettings().displaySurface;
      if (surface && surface !== 'monitor') {
        track.stop();
        setError('Choose "Entire screen", not a tab or window.');
        return;
      }
      track.onended = stop; // the candidate pressed "Stop sharing"
      current.current = media;
      setStream(media);
    } catch {
      setError('Screen sharing was not allowed. Click the button and choose your entire screen.');
    }
  }, [stop]);

  useEffect(() => stop, [stop]);

  return { stream, error, request, stop };
}