import client from './client';

// Admin job endpoints. Always calls the real backend (no mocks).
const JOBS = '/jobs/';
const body = (res) => res.data?.data;

// Drop empty filters so they are not sent as ?search=&status=
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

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
};