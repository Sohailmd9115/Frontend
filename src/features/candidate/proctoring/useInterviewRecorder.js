import { useCallback, useEffect, useRef, useState } from 'react';

const TYPES = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
const pickType = () => TYPES.find((t) => window.MediaRecorder?.isTypeSupported?.(t)) ?? '';

// Records the live camera and microphone stream with MediaRecorder.
// A page refresh or a lost device ends a recording; the next start() adds another part, and
// finish() returns every part as { blob, durationSeconds }.
export default function useInterviewRecorder() {
  const [status, setStatus] = useState('idle'); // idle | recording | error
  const [error, setError] = useState('');
  const recorder = useRef(null);
  const chunks = useRef([]);
  const parts = useRef([]);

  const start = useCallback((stream) => {
    if (!('MediaRecorder' in window)) {
      setError('This browser cannot record video.');
      setStatus('error');
      return;
    }
    try {
      const mimeType = pickType();
      const rec = new MediaRecorder(stream, {
        ...(mimeType && { mimeType }),
        videoBitsPerSecond: 500_000, // keeps a 30 minute interview near 110 MB
        audioBitsPerSecond: 64_000,
      });
      const startedAt = Date.now();
      chunks.current = [];
      rec.ondataavailable = (e) => e.data?.size && chunks.current.push(e.data);
      rec.onerror = () => {
        setError('Recording stopped unexpectedly.');
        setStatus('error');
      };
      rec.onstop = () => {
        if (chunks.current.length) {
          parts.current.push({
            blob: new Blob(chunks.current, { type: rec.mimeType || mimeType || 'video/webm' }),
            durationSeconds: Math.round((Date.now() - startedAt) / 1000),
          });
        }
        chunks.current = [];
        recorder.current = null;
        setStatus((s) => (s === 'error' ? s : 'idle'));
      };
      rec.start(5000); // hand over data every 5 s so little is lost on a crash
      recorder.current = rec;
      setError('');
      setStatus('recording');
    } catch {
      setError('Could not start recording on this browser.');
      setStatus('error');
    }
  }, []);

  // Stops any running recording and resolves with all recorded parts.
  const finish = useCallback(async () => {
    const rec = recorder.current;
    if (rec && rec.state !== 'inactive') {
      await new Promise((resolve) => {
        const previous = rec.onstop;
        rec.onstop = (e) => {
          previous?.(e);
          resolve();
        };
        rec.stop();
      });
    }
    return [...parts.current];
  }, []);

  useEffect(
    () => () => {
      if (recorder.current?.state && recorder.current.state !== 'inactive') recorder.current.stop();
    },
    []
  );

  return { status, error, start, finish };
}