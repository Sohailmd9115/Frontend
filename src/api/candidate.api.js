import axios from 'axios';
import { MONITORING_ENDPOINTS as MON, RECORDING_ENDPOINTS as REC } from './endpoints';

// Candidates have no account. A separate client keeps the admin Authorization header and the
// token-refresh logic out of these calls: the link's token is the only credential.
// Endpoints: Backend API reference, section 6.2 (candidate interview session).
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
});

const unwrap = (res) => res.data?.data;
// Monitoring responses are shown as bare objects in the contract; accept the { success, data } wrapper too.
const bare = (res) => (res.data && 'success' in res.data && 'data' in res.data ? res.data.data : res.data);
const path = (token) => `/interviews/session/${encodeURIComponent(token)}`;

export const sessionApi = {
  load: (token) => http.get(path(token)).then(unwrap),
  start: (token) => http.post(`${path(token)}/start`).then(unwrap),
  save: (token, responses, complete = false) =>
    http.post(`${path(token)}/responses`, { responses, complete_interview: complete }).then(unwrap),
  complete: (token) => http.post(`${path(token)}/complete`).then(unwrap),
  // Monitoring events (contract sections 4 and 5). Metadata only: never images, video or frames.
  // Only accepted while the interview is IN_PROGRESS (409 otherwise).
  reportEvent: (token, event) => http.post(MON.sessionEvents(token), event).then(bare),
  listEvents: (token) => http.get(MON.sessionEvents(token)).then(bare),
  // POST /monitoring/session/{token}/livekit-token
  // -> { server_url, room_name, participant_identity, participant_token, expires_in }
  getLivekitToken: (token) => http.post(MON.livekitSession(token)).then(bare),
};

// Recording upload. The backend gives a pre-signed URL, the browser sends the video straight to
// storage, then the backend is told how long it was. No AWS keys are ever in the browser.
const VIDEO_TYPES = ['video/webm', 'video/mp4'];
export const recordingApi = {
  // POST /monitoring/session/{token}/recordings/upload-url -> 201 { recording_id, upload_url, expires_in }
  async requestUploadUrl(token, contentType) {
    if (!VIDEO_TYPES.includes(contentType)) {
      throw Object.assign(new Error('Unsupported type'), { userMessage: 'This browser recorded a video format the server does not accept.' });
    }
    const d = await http.post(REC.uploadUrl(token), { content_type: contentType }).then(bare);
    if (!d?.upload_url || d.recording_id == null) {
      throw Object.assign(new Error('No upload URL'), { userMessage: 'The server did not return an upload link.' });
    }
    console.log('Recording ID:', d.recording_id);
    return {
      url: d.upload_url,
      recording_id: d.recording_id,
      contentType,
      method: d.method, // the contract does not say; PUT is used when absent
      headers: d.headers,
      fields: d.fields,
    };
  },

  // Plain axios (not `http`): the storage URL must not get our base URL or the ngrok header, and
  // Content-Type must match the type the upload link was created for.
  async upload(target, blob, onProgress) {
    const onUploadProgress = (e) => e.total && onProgress?.(e.loaded / e.total);
    try {
      if (target.fields) {
        const form = new FormData(); // pre-signed POST: fields first, file last
        Object.entries(target.fields).forEach(([k, v]) => form.append(k, v));
        form.append('file', blob);
        await axios.post(target.url, form, { onUploadProgress });
      } else {
        await axios.request({
          url: target.url,
          method: (target.method || 'PUT').toUpperCase(),
          data: blob,
          headers: target.headers ?? { 'Content-Type': target.contentType },
          onUploadProgress,
        });
      }
    } catch (err) {
      const status = err.response?.status;
      throw Object.assign(err, {
        userMessage: status
          ? `The upload was rejected (status ${status}). The link may have expired.`
          : 'The upload was interrupted. Check your connection.',
      });
    }
  },

  // POST /monitoring/session/{token}/recordings/{recording_id}/complete { duration_seconds: 1-14400 }
  complete: (token, recordingId, durationSeconds) =>
    http
      .post(REC.complete(token, recordingId), {
        duration_seconds: Math.min(14400, Math.max(1, Math.round(durationSeconds))),
      })
      .then(bare),
};

export function sessionErrorMessage(err) {
  const status = err.response?.status;
  if (status === 404) return 'This interview link is not valid. Ask the recruiter for a new one.';
  if (status === 410) return 'This interview link has expired. Ask the recruiter for a new one.';
  if (status === 400) return err.response?.data?.detail ?? 'This interview cannot be opened.';
  if (!err.response) return 'Could not reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}