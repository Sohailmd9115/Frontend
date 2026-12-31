import client from './client';
import { AI_QUESTION_ENDPOINTS as AI, MONITORING_ENDPOINTS as MON, NOTIFICATION_ENDPOINTS as NOTIF, RECORDING_ENDPOINTS as REC } from './endpoints';

// Admin job endpoints. Always calls the real backend (no mocks).
const JOBS = '/jobs/';
const body = (res) => res.data?.data;

// Drop empty filters so they are not sent as ?search=&status=
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

// Monitoring routes are shown as bare arrays/objects in the contract; accept the { success, data } wrapper too.
const monitorBody = (res) =>
  res.data && !Array.isArray(res.data) && 'success' in res.data && 'data' in res.data
    ? res.data.data
    : res.data;

// The AI routes may answer with the engine's body or wrap it as { data }. Accept both.
const aiBody = (res) => (res.data?.data && typeof res.data.data === 'object' ? res.data.data : res.data);
// Generation can take over a minute. It is never retried automatically: each run returns different questions.
const AI_REQUEST = { timeout: 180000 };

// Turns an AI engine 422 ({ message, details }) into one readable line. Returns null for other errors.
export function aiErrorMessage(error) {
  const data = error?.response?.data;
  if (Array.isArray(data?.details) && data.details.length) {
    return `${data.message || 'Invalid request'}: ${data.details.join('; ')}`;
  }
  if (error?.code === 'ECONNABORTED') return 'The AI service took too long to answer. Try again.';
  return null;
}

// The notification response schemas are not documented yet, so accept the likely shapes:
// { data: { items, unread_count } }, { data: [...] } or { notifications: [...] }.
const unwrap = (res) => res.data?.data ?? res.data;
const asList = (raw) =>
  Array.isArray(raw) ? raw : raw?.items ?? raw?.notifications ?? raw?.reminders ?? [];
function notificationList(res) {
  const raw = unwrap(res);
  const items = asList(raw);
  return { items, unread_count: raw?.unread_count ?? items.filter((n) => !n.is_read).length };
}

// The playback response has no documented schema, so look for the link under the usual names.
const URL_KEYS = ['playback_url', 'url', 'signed_url', 'presigned_url', 'download_url', 'video_url'];
function playbackUrl(res) {
  const body = monitorBody(res);
  if (typeof body === 'string') return body;
  const found = URL_KEYS.map((k) => body?.[k]).find((v) => typeof v === 'string')
    ?? Object.values(body ?? {}).find((v) => typeof v === 'string' && /^https?:/.test(v));
  if (!found) throw new Error('No playback URL in the response');
  return found;
}

export const adminApi = {
  // The multipart header overrides the client's JSON default; the browser adds the boundary.
  bulkUpload: (jobId, file) => {
    const form = new FormData();
    form.append('job_id', jobId);
    form.append('file', file);
    return client
      .post('/candidates/bulk-upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(body);
  },
  createCandidate: (payload) => client.post('/candidates/', payload).then(body),
  // search is a partial match, so pick the exact email.
  findCandidate: (job_id, email) =>
    client
      .get('/candidates/', { params: { job_id, search: email, limit: 200 } })
      .then((res) => body(res)?.find((c) => c.email === email.toLowerCase())),
  scheduleInterview: (payload) => client.post('/interviews/', payload).then(body),
  // GET /dashboard/admin -> { success, message, data }
  getDashboard: () =>
    client.get('/dashboard/admin').then((res) => {
      if (!res.data?.data?.jobs) throw new Error('Unexpected response from the server.');
      return res.data.data;
    }),
  listJobs: (params = {}) =>
    client.get(JOBS, { params: clean(params) }).then((res) => {
      if (!Array.isArray(res.data?.data)) throw new Error('Unexpected response from the server.');
      return res.data.data;
    }),
  getJob: (jobId) => client.get(`${JOBS}${jobId}`).then(body),
  createJob: (payload) => client.post(JOBS, payload).then(body),
  updateJob: (jobId, payload) => client.put(`${JOBS}${jobId}`, payload).then(body),
  setJobStatus: (jobId, status) => client.patch(`${JOBS}${jobId}/status`, { status }).then(body),
  // The delete response has no data field.
  deleteJob: (jobId) => client.delete(`${JOBS}${jobId}`).then((res) => res.data),

  // Lists for the interview picker.
  listInterviews: (params = {}) => client.get('/interviews/', { params: clean(params) }).then(body),
  listCandidates: (params = {}) => client.get('/candidates/', { params: clean(params) }).then(body),

  // ----- AI interview questions (per interview) -----
  getInterviewQuestions: (id) => client.get(AI.questions(id)).then(aiBody),
  generateInterview: (id, payload) => client.post(AI.generate(id), payload, AI_REQUEST).then(aiBody),
  getDifficultyPlan: (id, payload) => client.post(AI.difficulty(id), payload, AI_REQUEST).then(aiBody),
  regenerateQuestion: (id, index, payload = {}) =>
    client.post(AI.regenerate(id, index), payload, AI_REQUEST).then(aiBody),
  detectDuplicates: (id) => client.post(AI.duplicates(id), undefined, AI_REQUEST).then(aiBody),
  generateReferenceAnswer: (id, index, payload = { language: 'en' }) =>
    client.post(AI.referenceAnswer(id, index), payload, AI_REQUEST).then(aiBody),
  approveQuestions: (id, payload = { approved: true }) =>
    client.post(AI.approve(id), payload, AI_REQUEST).then(aiBody),
  // ----- Notifications (Admin Notifications API) -----
  // params: unread_only, is_reminder, notification_type, skip, limit. company_id is left to the backend.
  listNotifications: (params = {}) =>
    client.get(NOTIF.list, { params: clean(params) }).then(notificationList),
  createNotification: (payload) => client.post(NOTIF.list, payload).then(unwrap),
  markAllNotificationsRead: () => client.patch(NOTIF.readAll).then(unwrap),
  markNotificationRead: (id) => client.patch(NOTIF.read(id)).then(unwrap),
  dismissNotification: (id) => client.patch(NOTIF.dismiss(id)).then(unwrap),
  generateReminders: (payload = {}) => client.post(NOTIF.generateReminders, payload).then(unwrap),
  listDueReminders: (params = {}) =>
    client.get(NOTIF.dueReminders, { params: clean(params) }).then((res) => asList(unwrap(res))),

  // ----- Live monitoring (contract section 6). Company scope is enforced by the backend. -----
  listActiveInterviews: (params = {}) => client.get(MON.active, { params: clean(params) }).then(monitorBody),
  getInterviewEvents: (interviewId) => client.get(MON.events(interviewId)).then(monitorBody),
  getInterviewSummary: (interviewId) => client.get(MON.summary(interviewId)).then(monitorBody),
  // POST /monitoring/interviews/{id}/livekit-token (admin Bearer token, added by `client`)
  // -> { server_url, room_name, participant_identity, participant_token, expires_in }
  getLivekitToken: (interviewId) => client.post(MON.livekitInterview(interviewId)).then(monitorBody),
  // Recordings (admin Bearer token). The playback link is temporary, so it is fetched on demand.
  listInterviewRecordings: (interviewId) => client.get(REC.list(interviewId)).then(monitorBody),
  getRecordingPlayback: (interviewId, recordingId) =>
    client.get(REC.playback(interviewId, recordingId)).then((res) => ({ url: playbackUrl(res) })),
};