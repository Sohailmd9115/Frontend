import { useCallback, useEffect, useRef } from 'react';
import { sessionApi } from '@/api/candidate.api';

// Sends browser-detectable events to POST /monitoring/session/{token}/events.
// Metadata only: no screenshots, video or camera frames (contract section 10).
// A failed report is ignored so monitoring never interrupts the candidate.
// Face, phone, camera and microphone events need a detection layer. Call the returned report()
// with the exact event_type string once that exists, e.g. report('FACE_NOT_DETECTED', { confidence: 0.9 }).

const DEDUPE_MS = 1500; // blur and visibilitychange both fire on one tab switch

export default function useInterviewMonitoring(token, active) {
  const lastSent = useRef({});

  const report = useCallback(
    (eventType, { confidence, ...details } = {}) => {
      const now = Date.now();
      if (now - (lastSent.current[eventType] ?? 0) < DEDUPE_MS) return;
      lastSent.current[eventType] = now;
      const body = { event_type: eventType, details: { source: 'frontend', ...details } };
      if (confidence != null) body.confidence = confidence;
      sessionApi.reportEvent(token, body).catch(() => {});
    },
    [token]
  );

  useEffect(() => {
    if (!active) return undefined;
    let offlineAt = navigator.onLine ? null : Date.now();

    const onHidden = () =>
      document.visibilityState === 'hidden' && report('TAB_SWITCH', { message: 'Tab hidden' });
    const onBlur = () => report('TAB_SWITCH', { message: 'Window lost focus' });
    const onCopy = () => report('COPY_ATTEMPT', { message: 'Copy attempted' });
    const onPaste = () => report('PASTE_ATTEMPT', { message: 'Paste attempted' });
    const onOffline = () => {
      offlineAt = Date.now();
    };
    // A report cannot be sent while offline, so both events go out once the connection is back.
    const onOnline = () => {
      const seconds = offlineAt ? Math.round((Date.now() - offlineAt) / 1000) : null;
      offlineAt = null;
      report('CONNECTION_LOST', { message: 'Connection lost', offline_seconds: seconds });
      report('CONNECTION_RESTORED', { message: 'Connection restored' });
    };

    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('blur', onBlur);
    document.addEventListener('copy', onCopy, true);
    document.addEventListener('paste', onPaste, true);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('copy', onCopy, true);
      document.removeEventListener('paste', onPaste, true);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [active, report]);

  return report;
}