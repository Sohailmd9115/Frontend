import client from './client';

// Admin job endpoints. Always calls the real backend (no mocks).
const JOBS = '/jobs/';
const body = (res) => res.data?.data;

// Drop empty filters so they are not sent as ?search=&status=
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const adminApi = {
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
