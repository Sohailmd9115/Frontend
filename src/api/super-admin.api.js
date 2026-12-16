import client from './client';
import { mockSuperAdminApi } from './mockSuperAdmin';

// Super Admin endpoints (Backend System Architecture Document, section 8.4).
// With VITE_USE_MOCKS=true the dashboard, candidates, billing and usage pages use in-memory mock data.
// Admin management always uses the real /users endpoints.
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
  put: (url, body) => client.put(url, body).then(unwrap),
  patch: (url, body) => client.patch(url, body).then(unwrap),
};

const live = {
  // Dashboard
  getDashboard: () => http.get('/dashboard/super-admin'),

  // Admins (users with role ADMIN) -> /users
  // NOTE: the list endpoint is assumed to be GET /users/ with search, status, role, page, page_size.
    listAdmins: async ({ status, search, page = 1, page_size = 10 } = {}) => {
    const res = await http.get('/users/', { page: 1, page_size: 100 });
    console.log('users list response', res); // temporary, remove after testing

    const rows = Array.isArray(res.data) ? res.data : res.data?.items ?? [];
    const q = (search ?? '').trim().toLowerCase();

    const filtered = rows.filter(
      (u) =>
        u.role === 'ADMIN' &&
        (!status || u.status === status) &&
        (!q || u.full_name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
    );

    const p = Number(page) || 1;
    const size = Number(page_size) || 10;
    return {
      data: filtered.slice((p - 1) * size, p * size),
      meta: { page: p, page_size: size, total: filtered.length },
    };
  },
  getAdmin: (userId) => http.get(`/users/${userId}`),
  createAdmin: (body) => http.post('/users/', { ...body, role: 'ADMIN' }),
  updateAdmin: (userId, body) => http.put(`/users/${userId}`, body),
  setAdminStatus: (userId, { status }) => http.patch(`/users/${userId}/status`, { status }),

  // Candidate results
   listCandidates: async ({ recruitment_status, final_decision, search, page = 1, page_size = 10 } = {}) => {
    // Backend has no total/meta, so fetch up to the max (200) and paginate here, same as listAdmins.
    const res = await http.get('/candidates/', {
      recruitment_status,
      final_decision,
      search,
      skip: 0,
      limit: 200,
    });
    const rows = Array.isArray(res.data) ? res.data : [];
    const p = Number(page) || 1;
    const size = Number(page_size) || 10;
    return {
      data: rows.slice((p - 1) * size, p * size),
      meta: { page: p, page_size: size, total: rows.length },
    };
  },
  getCandidate: (candidateId) => http.get(`/candidates/${candidateId}`),
  setCandidateDecision: (candidateId, body) => http.patch(`/candidates/${candidateId}/decision`, body),
  updateCandidateStatus: (candidateId, body) => http.patch(`/candidates/${candidateId}/status`, body),

  // Billing overview
  getBillingOverview: () => http.get('/analytics/billing'),

  // Plans (section 5.7). Master Admin creates them; Super Admin only reads. Inactive plans are included,
  // so the UI filters on is_active.
  getPlans: () => http.get('/subscriptions/plans'),
  getPlan: (planId) => http.get(`/subscriptions/plans/${planId}`),

  // Subscriptions (flat arrays, no pagination)
  listSubscriptions: () => http.get('/subscriptions/'),
  getSubscription: (subscriptionId) => http.get(`/subscriptions/${subscriptionId}`),
  createSubscription: (body) => http.post('/subscriptions/', body),
  cancelSubscription: (subscriptionId) => http.patch(`/subscriptions/${subscriptionId}/cancel`),

  // Payments & invoices
  listPayments: () => http.get('/billing/payments'),
  createPayment: (body) => http.post('/billing/payments', body),
  getPayment: (paymentId) => http.get(`/billing/payments/${paymentId}`),
  listInvoices: () => http.get('/billing/invoices'),
  getInvoice: (invoiceId) => http.get(`/billing/invoices/${invoiceId}`),
  generateInvoice: (paymentId) => http.post(`/billing/invoices/${paymentId}/generate`),
  getCreditBalance: () => http.get('/billing/credits/balance'),

  // Audit logs & activity feed (section 5.11). Company users are scoped to their own company by the backend.
  // The list returns { total, items } and pages with skip/limit, so convert to { data, meta } like the other lists.
  listAuditLogs: async ({ action, entity_type, date_from, date_to, page = 1, page_size = 20 } = {}) => {
    const p = Number(page) || 1;
    const size = Number(page_size) || 20;
    const res = await http.get('/audit/logs', {
      action,
      entity_type,
      date_from,
      date_to,
      skip: (p - 1) * size,
      limit: size,
    });
    return {
      data: res.data?.items ?? [],
      meta: { page: p, page_size: size, total: res.data?.total ?? 0 },
    };
  },
  recordAuditLog: (body) => http.post('/audit/logs', body),
  getActivityFeed: (limit = 10) => http.get('/audit/activity-feed', { limit }),

  // Jobs (section 5.2). The backend scopes them to the Super Admin's own company, so company_id is never sent.
  // The list has no total (skip/limit only), so the page asks for one extra row to detect a next page.
  listJobs: ({ status, search, skip = 0, limit = 50 } = {}) =>
    http.get('/jobs/', { status, search, skip, limit }),
  getJob: (jobId) => http.get(`/jobs/${jobId}`),
  createJob: (body) => http.post('/jobs/', body),
  updateJob: (jobId, body) => http.put(`/jobs/${jobId}`, body),
  setJobStatus: (jobId, status) => http.patch(`/jobs/${jobId}/status`, { status }),
  // Hard delete. The response has no data field, so it skips unwrap().
  deleteJob: (jobId) => client.delete(`/jobs/${jobId}`).then((res) => res.data),

  // ----- Interviews (section 5.4). The list has no total, so pages ask for one extra row. -----
  listInterviews: ({ job_id, candidate_id, status, skip = 0, limit = 50 } = {}) =>
    http.get('/interviews/', { job_id, candidate_id, status, skip, limit }),
  getInterview: (interviewId) => http.get(`/interviews/${interviewId}`),
  createInterview: (body) => http.post('/interviews/', body),
  updateInterview: (interviewId, body) => http.put(`/interviews/${interviewId}`, body),
  cancelInterview: (interviewId) => http.patch(`/interviews/${interviewId}/cancel`),
  // The invitation token is only returned here and on create. The database keeps a hash.
  generateInvitation: (interviewId, body = {}) => http.post(`/interviews/${interviewId}/invitation`, body),
  evaluateInterview: (interviewId, body) => http.patch(`/interviews/${interviewId}/evaluate`, body),

  // ----- Results (section 5.5) -----
  listResults: ({ job_id, recruitment_status, final_decision, interview_status, search, skip = 0, limit = 50 } = {}) =>
    http.get('/results/', { job_id, recruitment_status, final_decision, interview_status, search, skip, limit }),
  getCandidateResult: (candidateId) => http.get(`/results/candidates/${candidateId}`),

  // ----- AI evaluation and screening (section 5.6) -----
  getAiStatus: () => http.get('/ai/status'),
  aiEvaluateInterview: (interviewId, body = {}) => http.post(`/ai/evaluate-interview/${interviewId}`, body),
  aiScreenCandidate: (candidateId, body = {}) => http.post(`/ai/screen-candidate/${candidateId}`, body),
  // Questions are not saved by the backend; copy them into a job's questions to use them.
  generateQuestions: (body) => http.post('/ai/generate-questions', body),
  listAiEvaluations: ({
    job_id, candidate_id, interview_id, evaluation_type, recommendation, min_score, skip = 0, limit = 50,
  } = {}) =>
    http.get('/ai/evaluations', {
      job_id, candidate_id, interview_id, evaluation_type, recommendation, min_score, skip, limit,
    }),
  getAiEvaluation: (evaluationId) => http.get(`/ai/evaluations/${evaluationId}`),
  getCandidateAiEvaluations: (candidateId) => http.get(`/ai/candidates/${candidateId}/evaluations`),

  // ----- Notifications and reminders (section 5.10) -----
  // Returns { unread_count, items }, which is passed through as data.
  listNotifications: ({ unread_only, is_reminder, notification_type, skip = 0, limit = 50 } = {}) =>
    http.get('/notifications/', { unread_only, is_reminder, notification_type, skip, limit }),
  createNotification: (body) => http.post('/notifications/', body),
  markAllNotificationsRead: () => http.patch('/notifications/read-all'),
  markNotificationRead: (notificationId) => http.patch(`/notifications/${notificationId}/read`),
  dismissNotification: (notificationId) => http.patch(`/notifications/${notificationId}/dismiss`),
  generateReminders: (body = {}) => http.post('/notifications/reminders/generate', body),
  listDueReminders: () => http.get('/notifications/reminders/due'),

  // ----- Analytics and reports (section 5.12) and dashboard overview (5.13) -----
  getRecruitmentAnalytics: ({ job_id, date_from, date_to } = {}) =>
    http.get('/analytics/recruitment', { job_id, date_from, date_to }),
  getAiUsage: ({ date_from, date_to } = {}) => http.get('/analytics/ai-usage', { date_from, date_to }),
  getReportsSummary: ({ date_from, date_to } = {}) =>
    http.get('/analytics/reports/summary', { date_from, date_to }),
  // CSV comes back as a file, so fetch a blob. Resolves to { blob, filename }.
  exportReport: async ({ report_type = 'recruitment', format = 'csv' } = {}) => {
    try {
      const res = await client.get('/analytics/reports/export', {
        params: { report_type, format },
        responseType: 'blob',
      });
      return { blob: res.data, filename: `hireiq_${report_type}_report.${format}` };
    } catch (error) {
      // With responseType blob the error body is a Blob too; turn it back into JSON for apiErrorMessage.
      const blob = error?.response?.data;
      if (blob instanceof Blob) {
        try {
          error.response.data = JSON.parse(await blob.text());
        } catch {
          /* keep the original error */
        }
      }
      throw error;
    }
  },
  getOverview: () => http.get('/dashboard/overview'),

  // ----- Credits (section 5.9). Manual deduction. -----
  consumeCredits: (body) => http.post('/billing/credits/consume', body),

  
};

// Mock mode swaps every method except the admin ones, which are connected to the backend.
const ADMIN_METHODS = ['listAdmins', 'getAdmin', 'createAdmin', 'updateAdmin', 'setAdminStatus'];
const mockOtherPages = Object.fromEntries(
  Object.entries(mockSuperAdminApi).filter(([name]) => !ADMIN_METHODS.includes(name))
);

export const superAdminApi = USE_MOCKS ? { ...live, ...mockOtherPages } : live;

// Readable message from an axios error (or a mock error).
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const detail = error?.response?.data?.detail;
  // 422 responses return an array of { loc, msg } objects instead of a string.
  if (Array.isArray(detail)) {
    const text = detail.map((d) => d?.msg).filter(Boolean).join('. ');
    if (text) return text;
  }
  if (typeof detail === 'string') return detail;
  return error?.response?.data?.message ?? error?.message ?? fallback;
}