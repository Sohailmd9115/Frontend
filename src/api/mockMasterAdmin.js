// In-memory stand-in for the Master Admin endpoints. Same method names and { data, meta }
// shape as the real API, so pages do not change when VITE_USE_MOCKS is switched off.

const wait = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function paginate(items, { page = 1, page_size = 10 } = {}) {
  const p = Number(page) || 1;
  const size = Number(page_size) || 10;
  return {
    data: items.slice((p - 1) * size, p * size),
    meta: { page: p, page_size: size, total: items.length },
  };
}

const includes = (text, query) => String(text).toLowerCase().includes(query.trim().toLowerCase());

// ---------- Companies ----------
let companies = [
  { id: 'cmp_1001', name: 'Technova Solutions', legal_name: 'Technova Solutions Pvt Ltd', email: 'hr@technova.example', phone: '+91-80-12345678', status: 'ACTIVE', timezone: 'Asia/Kolkata', created_at: '2026-01-15T10:00:00Z', updated_at: '2026-11-20T14:30:00Z' },
  { id: 'cmp_1002', name: 'Apex Digital', legal_name: 'Apex Digital Technologies', email: 'hr@apex.example', phone: '+91-22-98765432', status: 'ACTIVE', timezone: 'Asia/Kolkata', created_at: '2026-03-22T09:00:00Z', updated_at: '2026-11-15T11:20:00Z' },
  { id: 'cmp_1003', name: 'Nexus Innovations', legal_name: 'Nexus Innovations LLP', email: 'hr@nexus.example', phone: '+91-40-55554444', status: 'SUSPENDED', timezone: 'Asia/Kolkata', created_at: '2026-06-10T14:00:00Z', updated_at: '2026-10-01T16:45:00Z' },
  { id: 'cmp_1004', name: 'Quantum Systems', legal_name: 'Quantum Systems Inc', email: 'hr@quantum.example', phone: '+91-80-33332222', status: 'INACTIVE', timezone: 'Asia/Kolkata', created_at: '2026-08-05T11:00:00Z', updated_at: '2026-09-30T10:15:00Z' },
];

// ---------- Users (Super Admins / Admins) ----------
let users = [
  { id: 'usr_1000', full_name: 'Rohan Kapoor', email: 'superadmin@technova.example', phone: '+91-9876543210', role: 'SUPER_ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['COMPANY_ADMIN', 'RECRUITMENT'], created_at: '2026-02-01T10:00:00Z', updated_at: '2026-11-20T14:30:00Z' },
  { id: 'usr_1001', full_name: 'Aarav Mehta', email: 'admin@technova.example', phone: '+91-9888888888', role: 'ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['PYTHON_DEVELOPER', 'BACKEND_DEVELOPER'], created_at: '2026-02-15T10:00:00Z', updated_at: '2026-11-20T14:30:00Z' },
  { id: 'usr_1002', full_name: 'Priya Nair', email: 'priya@technova.example', phone: '+91-9000011122', role: 'ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['PYTHON_DEVELOPER', 'DATA_ANALYST'], created_at: '2026-03-01T10:00:00Z', updated_at: '2026-11-20T14:30:00Z' },
  { id: 'usr_1003', full_name: 'Karthik Reddy', email: 'karthik@technova.example', phone: '+91-9123400011', role: 'ADMIN', company_id: 'cmp_1001', status: 'INVITED', responsibilities: ['FRONTEND_DEVELOPER'], created_at: '2026-04-10T10:00:00Z', updated_at: '2026-11-20T14:30:00Z' },
  { id: 'usr_1004', full_name: 'Sneha Kulkarni', email: 'sneha@apex.example', phone: '+91-9345678901', role: 'ADMIN', company_id: 'cmp_1002', status: 'ACTIVE', responsibilities: ['QA_ENGINEER'], created_at: '2026-05-20T10:00:00Z', updated_at: '2026-11-15T11:20:00Z' },
  { id: 'usr_1005', full_name: 'Vikram Singh', email: 'vikram@nexus.example', phone: '+91-9456123780', role: 'SUPER_ADMIN', company_id: 'cmp_1003', status: 'INACTIVE', responsibilities: ['DEVOPS_ENGINEER'], created_at: '2026-07-01T10:00:00Z', updated_at: '2026-10-01T16:45:00Z' },
];

// ---------- Plans ----------
let plans = [
  { id: 'plan_00', code: 'starter', name: 'Starter', description: 'Perfect for small teams getting started with AI interviews', price_minor: 499900, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 200, entitlements_json: { ai_interviews: true, ai_calling: false, live_video_monitoring: false }, trial_days: 14, active: true, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
  { id: 'plan_01', code: 'growth', name: 'Growth', description: 'For growing companies needing AI calling and more credits', price_minor: 999900, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 500, entitlements_json: { ai_interviews: true, ai_calling: true, live_video_monitoring: false }, trial_days: 14, active: true, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
  { id: 'plan_02', code: 'enterprise', name: 'Enterprise', description: 'Full platform access with live video monitoring', price_minor: 2499900, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 2000, entitlements_json: { ai_interviews: true, ai_calling: true, live_video_monitoring: true }, trial_days: 30, active: true, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
];

// ---------- Subscriptions ----------
let subscriptions = [
  { id: 'sub_1001', company_id: 'cmp_1001', plan_id: 'plan_01', plan_name: 'Growth', status: 'ACTIVE', starts_at: '2026-12-01T00:00:00Z', expires_at: '2027-01-01T00:00:00Z', renewal_at: '2027-01-01T00:00:00Z', created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z' },
  { id: 'sub_1002', company_id: 'cmp_1002', plan_id: 'plan_00', plan_name: 'Starter', status: 'ACTIVE', starts_at: '2026-11-01T00:00:00Z', expires_at: '2026-12-01T00:00:00Z', renewal_at: '2026-12-01T00:00:00Z', created_at: '2026-11-01T00:00:00Z', updated_at: '2026-11-01T00:00:00Z' },
  { id: 'sub_1003', company_id: 'cmp_1003', plan_id: 'plan_02', plan_name: 'Enterprise', status: 'SUSPENDED', starts_at: '2026-09-01T00:00:00Z', expires_at: '2026-10-01T00:00:00Z', renewal_at: null, created_at: '2026-09-01T00:00:00Z', updated_at: '2026-10-01T16:45:00Z' },
  { id: 'sub_0901', company_id: 'cmp_1001', plan_id: 'plan_00', plan_name: 'Starter', status: 'EXPIRED', starts_at: '2026-11-01T00:00:00Z', expires_at: '2026-12-01T00:00:00Z', renewal_at: null, created_at: '2026-11-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z' },
  { id: 'sub_0801', company_id: 'cmp_1001', plan_id: 'plan_00', plan_name: 'Starter', status: 'EXPIRED', starts_at: '2026-10-01T00:00:00Z', expires_at: '2026-11-01T00:00:00Z', renewal_at: null, created_at: '2026-10-01T00:00:00Z', updated_at: '2026-11-01T00:00:00Z' },
];

// ---------- Payments ----------
let payments = [
  { id: 'pay_1005', company_id: 'cmp_1001', subscription_id: 'sub_1001', provider: 'RAZORPAY', provider_payment_ref: 'pay_RZP1005', amount_minor: 999900, currency: 'INR', status: 'SUCCEEDED', paid_at: '2026-12-01T10:00:00Z', created_at: '2026-12-01T10:00:00Z' },
  { id: 'pay_1004', company_id: 'cmp_1002', subscription_id: 'sub_1002', provider: 'RAZORPAY', provider_payment_ref: 'pay_RZP1004', amount_minor: 499900, currency: 'INR', status: 'SUCCEEDED', paid_at: '2026-11-01T10:00:00Z', created_at: '2026-11-01T10:00:00Z' },
  { id: 'pay_1003', company_id: 'cmp_1001', subscription_id: 'sub_0901', provider: 'RAZORPAY', provider_payment_ref: 'pay_RZP1003', amount_minor: 499900, currency: 'INR', status: 'FAILED', paid_at: null, created_at: '2026-11-01T10:00:00Z' },
  { id: 'pay_1002', company_id: 'cmp_1001', subscription_id: 'sub_0901', provider: 'RAZORPAY', provider_payment_ref: 'pay_RZP1002', amount_minor: 499900, currency: 'INR', status: 'SUCCEEDED', paid_at: '2026-10-01T10:00:00Z', created_at: '2026-10-01T10:00:00Z' },
  { id: 'pay_1001', company_id: 'cmp_1001', subscription_id: 'sub_0801', provider: 'RAZORPAY', provider_payment_ref: 'pay_RZP1001', amount_minor: 200000, currency: 'INR', status: 'REFUNDED', paid_at: '2026-09-01T10:00:00Z', created_at: '2026-09-01T10:00:00Z' },
];

// ---------- Credit Transactions ----------
let creditTransactions = [
  { id: 'ctx_1001', company_id: 'cmp_1001', transaction_type: 'CREDIT', amount: 500, balance_after: 500, reason: 'Monthly credit grant (Growth plan)', reference_type: 'SUBSCRIPTION', reference_id: 'sub_1001', created_by: 'usr_0001', created_at: '2026-12-01T00:00:00Z' },
  { id: 'ctx_1002', company_id: 'cmp_1001', transaction_type: 'DEBIT', amount: -80, balance_after: 420, reason: 'Interview evaluations', reference_type: 'INTERVIEW_EVALUATION', reference_id: 'int_batch_12', created_by: null, created_at: '2026-12-05T14:30:00Z' },
  { id: 'ctx_1003', company_id: 'cmp_1001', transaction_type: 'DEBIT', amount: -15, balance_after: 405, reason: 'AI calling minutes', reference_type: 'AI_CALL', reference_id: 'call_345', created_by: null, created_at: '2026-12-06T09:15:00Z' },
  { id: 'ctx_1004', company_id: 'cmp_1001', transaction_type: 'ADJUSTMENT', amount: 25, balance_after: 430, reason: 'Goodwill adjustment for service issue', reference_type: 'MANUAL', reference_id: null, created_by: 'usr_0001', created_at: '2026-12-06T16:45:00Z' },
  { id: 'ctx_1005', company_id: 'cmp_1002', transaction_type: 'CREDIT', amount: 200, balance_after: 200, reason: 'Monthly credit grant (Starter plan)', reference_type: 'SUBSCRIPTION', reference_id: 'sub_1002', created_by: null, created_at: '2026-11-01T00:00:00Z' },
];

// ---------- AI Calls ----------
let aiCalls = [
  { id: 'call_1001', company_id: 'cmp_1001', agent_id: 'agent_001', candidate_id: 'can_1001', interview_id: 'int_1001', provider_call_ref: 'call_RZP_001', status: 'COMPLETED', duration_seconds: 420, started_at: '2026-12-05T10:00:00Z', ended_at: '2026-12-05T10:07:00Z', error_code: null, usage_json: { tokens: 1250, cost_minor: 1500 }, created_at: '2026-12-05T10:07:00Z' },
  { id: 'call_1002', company_id: 'cmp_1001', agent_id: 'agent_001', candidate_id: 'can_1002', interview_id: 'int_1002', provider_call_ref: 'call_RZP_002', status: 'COMPLETED', duration_seconds: 380, started_at: '2026-12-05T14:30:00Z', ended_at: '2026-12-05T14:36:20Z', error_code: null, usage_json: { tokens: 1100, cost_minor: 1320 }, created_at: '2026-12-05T14:36:20Z' },
  { id: 'call_1003', company_id: 'cmp_1001', agent_id: 'agent_002', candidate_id: 'can_1003', interview_id: 'int_1003', provider_call_ref: 'call_RZP_003', status: 'FAILED', duration_seconds: 45, started_at: '2026-12-06T09:00:00Z', ended_at: '2026-12-06T09:00:45Z', error_code: 'PROVIDER_TIMEOUT', usage_json: null, created_at: '2026-12-06T09:00:45Z' },
];

// ---------- Interviews (cross-company) ----------
let interviews = [
  { id: 'int_1001', company_id: 'cmp_1001', candidate_job_id: 'cj_1001', created_by: 'usr_1001', interview_type: 'AI_INTERVIEW', scheduled_at: '2026-12-05T10:00:00Z', status: 'EVALUATED', created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-05T10:07:00Z' },
  { id: 'int_1002', company_id: 'cmp_1001', candidate_job_id: 'cj_1002', created_by: 'usr_1001', interview_type: 'AI_INTERVIEW', scheduled_at: '2026-12-05T14:30:00Z', status: 'EVALUATED', created_at: '2026-12-01T14:00:00Z', updated_at: '2026-12-05T14:36:20Z' },
  { id: 'int_1003', company_id: 'cmp_1001', candidate_job_id: 'cj_1003', created_by: 'usr_1001', interview_type: 'AI_INTERVIEW', scheduled_at: '2026-12-06T09:00:00Z', status: 'FAILED', created_at: '2026-12-02T09:00:00Z', updated_at: '2026-12-06T09:00:45Z' },
  { id: 'int_1004', company_id: 'cmp_1002', candidate_job_id: 'cj_2001', created_by: 'usr_1004', interview_type: 'AI_INTERVIEW', scheduled_at: '2026-12-04T11:00:00Z', status: 'EVALUATED', created_at: '2026-11-28T11:00:00Z', updated_at: '2026-12-04T11:45:00Z' },
];

// ---------- Reports ----------
let reports = [
  { id: 'rpt_001', name: 'Platform Overview', type: 'PLATFORM_KPI', description: 'Monthly platform KPIs across all companies', generated_at: '2026-12-01T00:00:00Z', format: 'PDF', size_bytes: 2457600 },
  { id: 'rpt_002', name: 'Company Utilization', type: 'COMPANY_UTILIZATION', description: 'Credit and interview utilization by company', generated_at: '2026-12-01T00:00:00Z', format: 'CSV', size_bytes: 512000 },
  { id: 'rpt_003', name: 'Revenue & Billing', type: 'REVENUE_BILLING', description: 'Monthly revenue, payments, and subscription changes', generated_at: '2026-12-01T00:00:00Z', format: 'PDF', size_bytes: 1024000 },
];

// ---------- Audit Logs ----------
let auditLogs = [
  { id: 'aud_1001', actor_user_id: 'usr_0001', company_id: null, action: 'COMPANY_CREATE', resource_type: 'COMPANY', resource_id: 'cmp_1004', outcome: 'SUCCESS', ip_address: '203.0.113.10', user_agent: 'Mozilla/5.0...', metadata_json: { name: 'Quantum Systems' }, created_at: '2026-08-05T11:00:00Z' },
  { id: 'aud_1002', actor_user_id: 'usr_0001', company_id: 'cmp_1003', action: 'COMPANY_STATUS_CHANGE', resource_type: 'COMPANY', resource_id: 'cmp_1003', outcome: 'SUCCESS', ip_address: '203.0.113.10', user_agent: 'Mozilla/5.0...', metadata_json: { from: 'ACTIVE', to: 'SUSPENDED', reason: 'Payment overdue' }, created_at: '2026-10-01T16:45:00Z' },
  { id: 'aud_1003', actor_user_id: 'usr_0001', company_id: 'cmp_1001', action: 'PLAN_CREATE', resource_type: 'PLAN', resource_id: 'plan_02', outcome: 'SUCCESS', ip_address: '203.0.113.10', user_agent: 'Mozilla/5.0...', metadata_json: { name: 'Enterprise', price: 2499900 }, created_at: '2026-01-01T00:00:00Z' },
  { id: 'aud_1004', actor_user_id: 'usr_1000', company_id: 'cmp_1001', action: 'USER_CREATE', resource_type: 'USER', resource_id: 'usr_1003', outcome: 'SUCCESS', ip_address: '198.51.100.45', user_agent: 'Mozilla/5.0...', metadata_json: { email: 'karthik@technova.example', role: 'ADMIN' }, created_at: '2026-04-10T10:00:00Z' },
  { id: 'aud_1005', actor_user_id: 'usr_1001', company_id: 'cmp_1001', action: 'INTERVIEW_CREATE', resource_type: 'INTERVIEW', resource_id: 'int_1001', outcome: 'SUCCESS', ip_address: '198.51.100.45', user_agent: 'Mozilla/5.0...', metadata_json: { candidate_job_id: 'cj_1001', type: 'AI_INTERVIEW' }, created_at: '2026-12-01T10:00:00Z' },
];

export const mockMasterAdminApi = {
  // Dashboard
  async getDashboard() {
    await wait();
    return {
      data: {
        totalCompanies: 4,
        activeCompanies: 2,
        suspendedCompanies: 1,
        inactiveCompanies: 1,
        totalUsers: 6,
        totalInterviews: 4,
        completedInterviews: 3,
        failedInterviews: 1,
        totalRevenueMinor: 2199600,
        monthlyRevenueMinor: 1499800,
        platformCredits: { total: 2700, used: 295, remaining: 2405 },
      },
      meta: null,
    };
  },

  // Companies
  async listCompanies({ status, search = '', page, page_size } = {}) {
    await wait();
    const filtered = companies.filter(
      (c) =>
        (!status || c.status === status) &&
        (!search || includes(c.name, search) || includes(c.email, search))
    );
    return paginate(filtered, { page, page_size });
  },

  async getCompany(companyId) {
    await wait(250);
    const found = companies.find((c) => c.id === companyId);
    if (!found) throw httpError(404, 'Company not found');
    return { data: found, meta: null };
  },

  async updateCompany(companyId, body) {
    await wait();
    const found = companies.find((c) => c.id === companyId);
    if (!found) throw httpError(404, 'Company not found');
    Object.assign(found, body, { updated_at: new Date().toISOString() });
    return { data: { ...found }, meta: null };
  },

  async setCompanyStatus(companyId, { status, reason }) {
    await wait();
    const found = companies.find((c) => c.id === companyId);
    if (!found) throw httpError(404, 'Company not found');
    const validStatuses = ['ACTIVE', 'SUSPENDED', 'INACTIVE'];
    if (!validStatuses.includes(status)) {
      throw httpError(400, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    found.status = status;
    found.updated_at = new Date().toISOString();
    return { data: { company_id: companyId, status, reason, updated_at: found.updated_at }, meta: null };
  },

  // Users
  async listUsers({ role, company_id, status, search = '', page, page_size } = {}) {
    await wait();
    const filtered = users.filter(
      (u) =>
        (!role || u.role === role) &&
        (!company_id || u.company_id === company_id) &&
        (!status || u.status === status) &&
        (!search || includes(u.full_name, search) || includes(u.email, search))
    );
    return paginate(filtered, { page, page_size });
  },

  async getUser(userId) {
    await wait(250);
    const found = users.find((u) => u.id === userId);
    if (!found) throw httpError(404, 'User not found');
    return { data: found, meta: null };
  },

  async createUser(body) {
    await wait();
    if (users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
      throw httpError(409, 'An account with this email already exists');
    }
    const validRoles = ['SUPER_ADMIN', 'ADMIN'];
    if (body.role && !validRoles.includes(body.role)) {
      throw httpError(400, `Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }
    const created = {
      id: `usr_${2000 + users.length + 1}`,
      role: body.role || 'ADMIN',
      company_id: body.company_id || null,
      status: 'INVITED',
      phone: '',
      responsibilities: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...body,
    };
    users = [created, ...users];
    return { data: created, meta: null };
  },

  async updateUser(userId, body) {
    await wait();
    const found = users.find((u) => u.id === userId);
    if (!found) throw httpError(404, 'User not found');
    // Prevent changing role of Master Admin
    if (found.role === 'MASTER_ADMIN' && body.role && body.role !== 'MASTER_ADMIN') {
      throw httpError(403, 'Cannot change Master Admin role');
    }
    Object.assign(found, body, { updated_at: new Date().toISOString() });
    return { data: { ...found }, meta: null };
  },

  // Plans
  async listPlans({ active, search = '', page, page_size } = {}) {
    await wait();
    const filtered = plans.filter(
      (p) =>
        (active === undefined || p.active === (active === 'true' || active === true)) &&
        (!search || includes(p.name, search) || includes(p.code, search))
    );
    return paginate(filtered, { page, page_size });
  },

  async getPlan(planId) {
    await wait(250);
    const found = plans.find((p) => p.id === planId);
    if (!found) throw httpError(404, 'Plan not found');
    return { data: found, meta: null };
  },

  async createPlan(body) {
    await wait();
    if (plans.some((p) => p.code.toLowerCase() === body.code.toLowerCase())) {
      throw httpError(409, 'A plan with this code already exists');
    }
    const created = {
      id: `plan_${String(plans.length).padStart(2, '0')}`,
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...body,
    };
    plans = [created, ...plans];
    return { data: created, meta: null };
  },

  async updatePlan(planId, body) {
    await wait();
    const found = plans.find((p) => p.id === planId);
    if (!found) throw httpError(404, 'Plan not found');
    Object.assign(found, body, { updated_at: new Date().toISOString() });
    return { data: { ...found }, meta: null };
  },

  // Subscriptions
  async listSubscriptions({ company_id, plan_id, status, page, page_size } = {}) {
    await wait();
    const filtered = subscriptions.filter(
      (s) =>
        (!company_id || s.company_id === company_id) &&
        (!plan_id || s.plan_id === plan_id) &&
        (!status || s.status === status)
    );
    return paginate(filtered, { page, page_size });
  },

  // Payments
  async listPayments({ company_id, subscription_id, status, provider, from, to, page, page_size } = {}) {
    await wait();
    const filtered = payments.filter(
      (p) =>
        (!company_id || p.company_id === company_id) &&
        (!subscription_id || p.subscription_id === subscription_id) &&
        (!status || p.status === status) &&
        (!provider || p.provider === provider) &&
        (!from || p.created_at >= new Date(from).toISOString()) &&
        (!to || p.created_at <= new Date(`${to}T23:59:59Z`).toISOString())
    );
    return paginate(filtered, { page, page_size });
  },

  // Credits
  async getCreditLedger(companyId, { type, from, to, page, page_size } = {}) {
    await wait();
    const filtered = creditTransactions.filter(
      (t) =>
        t.company_id === companyId &&
        (!type || t.transaction_type === type) &&
        (!from || t.created_at >= new Date(from).toISOString()) &&
        (!to || t.created_at <= new Date(`${to}T23:59:59Z`).toISOString())
    );
    // Sort by created_at descending
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return paginate(filtered, { page, page_size });
  },

  async adjustCredits(companyId, { transaction_type, amount, reason, reference_type, reference_id }) {
    await wait();
    const company = companies.find((c) => c.id === companyId);
    if (!company) throw httpError(404, 'Company not found');

    const validTypes = ['CREDIT', 'DEBIT', 'ADJUSTMENT'];
    if (!validTypes.includes(transaction_type)) {
      throw httpError(400, `Invalid transaction type. Must be one of: ${validTypes.join(', ')}`);
    }

    // Find current balance
    const companyTransactions = creditTransactions.filter((t) => t.company_id === companyId);
    const currentBalance = companyTransactions.reduce((sum, t) => sum + t.amount, 0);
    const balanceAfter = currentBalance + amount;

    const created = {
      id: `ctx_${creditTransactions.length + 1000}`,
      company_id: companyId,
      transaction_type,
      amount,
      balance_after: balanceAfter,
      reason,
      reference_type: reference_type || 'MANUAL',
      reference_id: reference_id || null,
      created_by: 'usr_0001', // Current master admin
      created_at: new Date().toISOString(),
    };
    creditTransactions = [created, ...creditTransactions];
    return { data: created, meta: null };
  },

  // AI Calling
  async getAiCalls({ company_id, agent_id, status, candidate_id, interview_id, from, to, page, page_size } = {}) {
    await wait();
    const filtered = aiCalls.filter(
      (c) =>
        (!company_id || c.company_id === company_id) &&
        (!agent_id || c.agent_id === agent_id) &&
        (!status || c.status === status) &&
        (!candidate_id || c.candidate_id === candidate_id) &&
        (!interview_id || c.interview_id === interview_id) &&
        (!from || c.started_at >= new Date(from).toISOString()) &&
        (!to || c.started_at <= new Date(`${to}T23:59:59Z`).toISOString())
    );
    return paginate(filtered, { page, page_size });
  },

  // Interviews
  async getInterviews({ company_id, status, interview_type, from, to, page, page_size } = {}) {
    await wait();
    const filtered = interviews.filter(
      (i) =>
        (!company_id || i.company_id === company_id) &&
        (!status || i.status === status) &&
        (!interview_type || i.interview_type === interview_type) &&
        (!from || i.scheduled_at >= new Date(from).toISOString()) &&
        (!to || i.scheduled_at <= new Date(`${to}T23:59:59Z`).toISOString())
    );
    return paginate(filtered, { page, page_size });
  },

  // Reports
  async getReports({ type, page, page_size } = {}) {
    await wait();
    const filtered = reports.filter(
      (r) => !type || r.type === type
    );
    return paginate(filtered, { page, page_size });
  },

  // Audit Logs
  async getAuditLogs({ actor_user_id, company_id, action, resource_type, from, to, page, page_size } = {}) {
    await wait();
    const filtered = auditLogs.filter(
      (a) =>
        (!actor_user_id || a.actor_user_id === actor_user_id) &&
        (!company_id || a.company_id === company_id) &&
        (!action || a.action === action) &&
        (!resource_type || a.resource_type === resource_type) &&
        (!from || a.created_at >= new Date(from).toISOString()) &&
        (!to || a.created_at <= new Date(`${to}T23:59:59Z`).toISOString())
    );
    // Sort by created_at descending
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return paginate(filtered, { page, page_size });
  },
};