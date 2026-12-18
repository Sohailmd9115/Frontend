import { useCallback, useRef, useState } from 'react';
import { recordingApi, sessionErrorMessage } from '@/api/candidate.api';

// Uploads the recorded parts: backend gives a pre-signed S3 URL, the browser sends the video
// straight to S3, then the backend is told the upload finished. Failures keep the video in memory
// so retry() carries on from the part that failed.
export default function useRecordingUpload(token) {
  const [state, setState] = useState({ phase: 'idle', progress: 0, error: '' }); // idle | uploading | done | error
  const parts = useRef([]);
  const next = useRef(0);
  const running = useRef(false);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    const total = parts.current.length;
    setState({ phase: 'uploading', progress: next.current / total, error: '' });
    try {
      while (next.current < total) {
        const index = next.current;
        const { blob, durationSeconds } = parts.current[index];
        const contentType = blob.type.split(';')[0]; // 'video/webm;codecs=vp9,opus' -> 'video/webm'
        const target = await recordingApi.requestUploadUrl(token, contentType);
        await recordingApi.upload(target, blob, (p) =>
          setState((s) => ({ ...s, progress: (index + p) / total }))
        );
        await recordingApi.complete(token, target.recording_id, durationSeconds);
        next.current = index + 1;
      }
      setState({ phase: 'done', progress: 1, error: '' });
    } catch (err) {
      setState((s) => ({ ...s, phase: 'error', error: err.userMessage ?? sessionErrorMessage(err) }));
    } finally {
      running.current = false;
    }
  }, [token]);

  const start = useCallback(
    (recorded) => {
      parts.current = recorded;
      next.current = 0;
      run();
    },
    [run]
  );

  return { ...state, busy: state.phase === 'uploading', start, retry: run };
}