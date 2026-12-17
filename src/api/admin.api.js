import client from './client';
import { AI_QUESTION_ENDPOINTS as AI, MONITORING_ENDPOINTS as MON } from './endpoints';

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
  // ----- Live monitoring (contract section 6). Company scope is enforced by the backend. -----
  listActiveInterviews: (params = {}) => client.get(MON.active, { params: clean(params) }).then(monitorBody),
  getInterviewEvents: (interviewId) => client.get(MON.events(interviewId)).then(monitorBody),
  getInterviewSummary: (interviewId) => client.get(MON.summary(interviewId)).then(monitorBody),
};