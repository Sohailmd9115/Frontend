import client from './client';
import { mockSuperAdminApi } from './mockSuperAdmin';

// Super Admin endpoints (Backend System Architecture Document, section 8.4).
// With VITE_USE_MOCKS=true the in-memory mock below is used, so pages work without a backend.
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

// Drop empty filters so they are not sent as ?search=&status=
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

// Backend envelope: { success, message, data, meta } -> { data, meta }
function unwrap(res) {
  const body = res.data;
  if (!body || typeof body !== 'object' || !('data' in body)) {
    console.error(
      'Unexpected API response (expected { success, message, data, meta }). ' +
        'Check VITE_API_BASE_URL, or set VITE_USE_MOCKS=true to use mock data.',
      res.config?.url,
      body
    );
    throw new Error('Unexpected response from the server.');
  }
  return { data: body.data, meta: body.meta ?? null };
}

const http = {
  get: (url, params) => client.get(url, { params: clean(params) }).then(unwrap),
  post: (url, body) => client.post(url, body).then(unwrap),
  patch: (url, body) => client.patch(url, body).then(unwrap),
};

const live = {
  // Dashboard
  getDashboard: () => http.get('/super-admin/dashboard'),

  // Admins
  listAdmins: (params) => http.get('/super-admin/admins', params),
  getAdmin: (userId) => http.get(`/super-admin/admins/${userId}`),
  createAdmin: (body) => http.post('/super-admin/admins', body),
  updateAdmin: (userId, body) => http.patch(`/super-admin/admins/${userId}`, body),
  setAdminStatus: (userId, body) => http.post(`/super-admin/admins/${userId}/status`, body),

  // Candidate results
  listCandidates: (params) => http.get('/super-admin/candidates', params),
  getCandidate: (candidateJobId) => http.get(`/super-admin/candidates/${candidateJobId}`),
  setCandidateDecision: (candidateJobId, body) =>
    http.post(`/super-admin/candidates/${candidateJobId}/decision`, body),

  // Billing & plans
  getBillingOverview: () => http.get('/super-admin/billing/overview'),
  getPlans: () => http.get('/super-admin/billing/plans'),
  getSubscription: () => http.get('/super-admin/billing/subscription'),
  getPayments: (params) => http.get('/super-admin/billing/payments', params),

  // Usage
  getUsage: () => http.get('/super-admin/usage'),
};

export const superAdminApi = USE_MOCKS ? mockSuperAdminApi : live;

// Readable message from an axios error (or a mock error).
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message ?? error?.message ?? fallback;
}