import client from './client';

// Master Admin endpoints, as documented in the HireIQ API Reference (sections 3, 4.2, 4.3 and the
// shared endpoints in 5). Paths are used exactly as documented, trailing slashes included, because the
// other form returns a 307 redirect that drops the Authorization header.
//
// Most of these lists are not paginated and take no filters (companies, users, plans, subscriptions,
// payments, credit accounts), so the pages filter and paginate the full list with `paginate` below.

// Drop empty filters so they are not sent as ?company_id=&status=
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

// Backend envelope: { success, message, data } -> { data, meta }
function unwrap(res) {
  const body = res.data;
  if (!body || typeof body !== 'object' || !('data' in body)) {
    console.error(
      'Unexpected API response (expected { success, message, data }). Check VITE_API_BASE_URL.',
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

// Date input value (YYYY-MM-DD) -> inclusive UTC bounds for date_from / date_to.
export const dayStart = (date) => (date ? `${date}T00:00:00Z` : '');
export const dayEnd = (date) => (date ? `${date}T23:59:59Z` : '');

// Client-side paging for the endpoints that return the full list.
export function paginate(rows, page = 1, pageSize = 10) {
  const p = Number(page) || 1;
  return {
    data: rows.slice((p - 1) * pageSize, p * pageSize),
    meta: { page: p, page_size: pageSize, total: rows.length },
  };
}

export const masterAdminApi = {
  // Dashboard (3.5)
  getDashboard: () => http.get('/dashboard/master-admin'),

  // Companies (3.2)
  listCompanies: () => http.get('/companies/'),
  getCompany: (companyId) => http.get(`/companies/${companyId}`),
  createCompany: (body) => http.post('/companies/', body),
  updateCompany: (companyId, body) => http.put(`/companies/${companyId}`, body),
  setCompanyStatus: (companyId, { status }) => http.patch(`/companies/${companyId}/status`, { status }),

  // Users (4.2). MASTER_ADMIN sees every user, all roles.
  listUsers: () => http.get('/users/'),
  getUser: (userId) => http.get(`/users/${userId}`),
  createUser: ({ full_name, email, password, role, company_id }) =>
    http.post('/users/', { full_name, email, password, role, company_id: Number(company_id) }),
  updateUser: (userId, { full_name, email }) => http.put(`/users/${userId}`, { full_name, email }),
  setUserStatus: (userId, { status }) => http.patch(`/users/${userId}/status`, { status }),

  // Plans (3.3 write, 5.7 read). The list includes inactive plans.
  listPlans: () => http.get('/subscriptions/plans'),
  createPlan: (body) => http.post('/subscriptions/plans', body),
  updatePlan: (planId, body) => http.patch(`/subscriptions/plans/${planId}`, body),

  // Subscriptions (5.7). Only company_id is supported; plan details are not embedded.
  listSubscriptions: ({ company_id } = {}) => http.get('/subscriptions/', { company_id }),

  // Payments (5.8). Only company_id is supported.
  listPayments: ({ company_id } = {}) => http.get('/billing/payments', { company_id }),
  // Verify a payment (5.8). SUCCESS activates the subscription, grants the plan's credits and creates an
  // invoice; FAILED leaves the subscription in PENDING_PAYMENT.
  verifyPayment: (paymentId, body) => http.post(`/billing/payments/${paymentId}/verify`, body),

  // Credits (3.4, 5.9)
  listCreditAccounts: () => http.get('/billing/credits/accounts'),
  listCreditTransactions: ({ company_id, transaction_type, page = 1, page_size = 20 } = {}) => {
    // No total count: ask for one extra row to know whether a next page exists.
    const skip = (page - 1) * page_size;
    return http
      .get('/billing/credits/transactions', { company_id, transaction_type, skip, limit: page_size + 1 })
      .then(({ data }) => ({
        data: data.slice(0, page_size),
        meta: { page, page_size, has_next: data.length > page_size },
      }));
  },
  adjustCredits: (body) => http.post('/billing/credits/adjust', body),

  // AI evaluations and usage (5.6, 5.12)
  listAiEvaluations: ({ page = 1, page_size = 20, ...filters } = {}) => {
    const skip = (page - 1) * page_size;
    return http
      .get('/ai/evaluations', { ...filters, skip, limit: page_size + 1 })
      .then(({ data }) => ({
        data: data.slice(0, page_size),
        meta: { page, page_size, has_next: data.length > page_size },
      }));
  },
  getAiUsage: (params) => http.get('/analytics/ai-usage', params),

  // Reports (5.12)
  getSummaryReport: (params) => http.get('/analytics/reports/summary', params),
  // CSV export is a file download, not the JSON envelope.
  exportReport: ({ report_type, company_id }) =>
    client
      .get('/analytics/reports/export', {
        params: clean({ report_type, company_id, format: 'csv' }),
        responseType: 'blob',
      })
      .then((res) => res.data),

  // Audit logs (5.11). The only list with a total count (data.total).
  listAuditLogs: ({ page = 1, page_size = 20, ...filters } = {}) =>
    http
      .get('/audit/logs', { ...filters, skip: (page - 1) * page_size, limit: page_size })
      .then(({ data }) => ({
        data: data?.items ?? [],
        meta: { page, page_size, total: data?.total ?? 0 },
      })),

  // Demo bookings submitted from the home page (limit max 100, offset based).
  // The response has no total, so ask for one extra row to know whether a next page exists.
  listDemoBookings: ({ page = 1, page_size = 20 } = {}) =>
    http
      .get('/master-admin/demo-bookings', { limit: page_size + 1, offset: (page - 1) * page_size })
      .then(({ data }) => ({
        data: data.slice(0, page_size),
        meta: { page, page_size, has_next: data.length > page_size },
      })),
};

// Readable message from an axios error. FastAPI errors use `detail`, which is a string or,
// for validation errors (422), an array of { msg }.
export function apiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    const text = detail.map((d) => d?.msg).filter(Boolean).join('. ');
    if (text) return text;
  }
  if (typeof detail === 'string') return detail;
  return error?.response?.data?.message ?? error?.message ?? fallback;
}