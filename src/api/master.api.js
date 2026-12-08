import client from './client';
import { mockMasterAdminApi } from './mockMasterAdmin';

// Master Admin endpoints (Backend System Architecture Document, section 8.3).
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
  getDashboard: () => http.get('/master/dashboard'),

  // Companies
  listCompanies: (params) => http.get('/master/companies', params),
  getCompany: (companyId) => http.get(`/master/companies/${companyId}`),
  updateCompany: (companyId, body) => http.patch(`/master/companies/${companyId}`, body),
  setCompanyStatus: (companyId, body) => http.post(`/master/companies/${companyId}/status`, body),

  // Users (Super Admins / Admins)
  listUsers: (params) => http.get('/master/users', params),
  getUser: (userId) => http.get(`/master/users/${userId}`),
  createUser: (body) => http.post('/master/users', body),
  updateUser: (userId, body) => http.patch(`/master/users/${userId}`, body),

  // Plans
  listPlans: (params) => http.get('/master/plans', params),
  getPlan: (planId) => http.get(`/master/plans/${planId}`),
  createPlan: (body) => http.post('/master/plans', body),
  updatePlan: (planId, body) => http.patch(`/master/plans/${planId}`, body),

  // Subscriptions
  listSubscriptions: (params) => http.get('/master/subscriptions', params),

  // Payments
  listPayments: (params) => http.get('/master/payments', params),

  // Credits
  getCreditLedger: (companyId, params) => http.get(`/master/companies/${companyId}/credits/adjustments`, params),
  adjustCredits: (companyId, body) => http.post(`/master/companies/${companyId}/credits/adjustments`, body),

  // AI Calling
  getAiCalls: (params) => http.get('/master/ai-calls', params),

  // Interviews (cross-company)
  getInterviews: (params) => http.get('/master/interviews', params),

  // Reports
  getReports: (params) => http.get('/master/reports', params),

  // Audit Logs
  getAuditLogs: (params) => http.get('/master/audit-logs', params),
};

export const masterAdminApi = USE_MOCKS ? mockMasterAdminApi : live;

// Readable message from an axios error (or a mock error).
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message ?? error?.message ?? fallback;
}