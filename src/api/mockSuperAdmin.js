// In-memory stand-in for the Super Admin endpoints. Same method names and { data, meta }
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

// ---------- Admins ----------
let admins = [
  { id: 'usr_1001', full_name: 'Aarav Mehta', email: 'aarav@technova.example', phone: '+91-9876543210', role: 'ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['PYTHON_DEVELOPER', 'BACKEND_DEVELOPER'] },
  { id: 'usr_1002', full_name: 'Priya Nair', email: 'priya@technova.example', phone: '+91-9888888888', role: 'ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['PYTHON_DEVELOPER', 'DATA_ANALYST'] },
  { id: 'usr_1003', full_name: 'Karthik Reddy', email: 'karthik@technova.example', phone: '+91-9000011122', role: 'ADMIN', company_id: 'cmp_1001', status: 'ACTIVE', responsibilities: ['FRONTEND_DEVELOPER'] },
  { id: 'usr_1004', full_name: 'Sneha Kulkarni', email: 'sneha@technova.example', phone: '+91-9123400011', role: 'ADMIN', company_id: 'cmp_1001', status: 'INVITED', responsibilities: ['QA_ENGINEER'] },
  { id: 'usr_1005', full_name: 'Vikram Singh', email: 'vikram@technova.example', phone: '+91-9345678901', role: 'ADMIN', company_id: 'cmp_1001', status: 'INACTIVE', responsibilities: ['DEVOPS_ENGINEER'] },
  { id: 'usr_1006', full_name: 'Ananya Das', email: 'ananya@technova.example', phone: '+91-9456123780', role: 'ADMIN', company_id: 'cmp_1001', status: 'LOCKED', responsibilities: ['DATA_ANALYST'] },
];

// ---------- Candidates ----------
const PEOPLE = [
  ['Rahul Sharma', 'Hyderabad', 2], ['Meghana Rao', 'Bengaluru', 4], ['Arjun Patel', 'Pune', 1],
  ['Divya Menon', 'Chennai', 3], ['Sahil Khan', 'Mumbai', 5], ['Nisha Verma', 'Delhi', 2],
  ['Tarun Joshi', 'Hyderabad', 6], ['Lakshmi Iyer', 'Kochi', 1], ['Rohit Das', 'Kolkata', 3],
  ['Pooja Gupta', 'Noida', 2], ['Imran Sheikh', 'Hyderabad', 4], ['Kavya Reddy', 'Bengaluru', 0],
];
const JOBS = [
  { id: 'job_1001', title: 'Python Developer' },
  { id: 'job_1002', title: 'Frontend Engineer' },
  { id: 'job_1003', title: 'Data Analyst' },
];
const SCORES = [82, 91, 58, 76, 34, 88, 69, 45, null, 73, null, 95];
const RECRUITMENT = [
  'UNDER_REVIEW', 'QUALIFIED', 'REJECTED', 'UNDER_REVIEW', 'REJECTED', 'QUALIFIED',
  'ON_HOLD', 'REJECTED', 'PENDING', 'UNDER_REVIEW', 'PENDING', 'QUALIFIED',
];

const recommendationFor = (score) => {
  if (score == null) return null;
  if (score >= 85) return 'QUALIFIED';
  if (score >= 60) return 'REVIEW_REQUIRED';
  return 'NOT_QUALIFIED';
};

let candidates = PEOPLE.map(([full_name, location, experience_years], i) => {
  const score = SCORES[i];
  const recruitment_status = RECRUITMENT[i];
  const decided = recruitment_status === 'QUALIFIED' || recruitment_status === 'REJECTED';
  return {
    candidate_job_id: `cj_${1001 + i}`,
    candidate: {
      id: `can_${1001 + i}`,
      full_name,
      email: `${full_name.split(' ')[0].toLowerCase()}@example.com`,
      phone: `+91-9${String(100000000 + i * 7654321).slice(0, 9)}`,
      location,
      experience_years,
    },
    job: JOBS[i % JOBS.length],
    interview: { id: `int_${1001 + i}`, status: score == null ? 'IN_PROGRESS' : 'EVALUATED' },
    evaluation: {
      status: score == null ? (i % 2 ? 'PENDING' : 'PROCESSING') : 'COMPLETED',
      overall_score: score,
      recommendation: recommendationFor(score),
    },
    recruitment_status,
    decision_source: decided ? 'SUPER_ADMIN_DECISION' : 'AI_RECOMMENDATION',
    reason: decided ? 'Decision recorded after reviewing the interview evaluation.' : null,
    decided_at: decided ? '2026-12-02T10:30:00Z' : null,
    updated_at: new Date(Date.UTC(2026, 11, 1 + i)).toISOString(),
  };
});

// ---------- Billing & usage ----------
const plans = [
  { id: 'plan_00', name: 'Starter', price: 4999, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 200, features: ['AI_INTERVIEWS'] },
  { id: 'plan_01', name: 'Growth', price: 9999, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 500, features: ['AI_INTERVIEWS', 'AI_CALLING'] },
  { id: 'plan_02', name: 'Enterprise', price: 24999, currency: 'INR', billing_period: 'MONTHLY', credit_limit: 2000, features: ['AI_INTERVIEWS', 'AI_CALLING', 'LIVE_VIDEO_MONITORING'] },
];

const subscriptions = [
  { id: 'sub_1001', company_id: 'cmp_1001', plan_id: 'plan_01', status: 'ACTIVE',
    starts_at: '2026-12-01T00:00:00Z', ends_at: '2027-01-01T00:00:00Z',
    credits_total: 500, credits_remaining: 420, created_at: '2026-11-01T10:00:00Z' },
  { id: 'sub_0901', company_id: 'cmp_1001', plan_id: 'plan_00', status: 'EXPIRED',
    starts_at: '2026-11-01T00:00:00Z', ends_at: '2026-12-01T00:00:00Z',
    created_at: '2026-10-01T10:00:00Z' },
  { id: 'sub_0801', company_id: 'cmp_1001', plan_id: 'plan_00', status: 'EXPIRED',
    starts_at: '2026-10-01T00:00:00Z', ends_at: '2026-11-01T00:00:00Z',
    created_at: '2026-09-01T10:00:00Z' },
];

const payments = [
  { id: 'pay_1005', amount: 9999, currency: 'INR', status: 'SUCCESS', gateway: 'RAZORPAY', invoice_url: 'https://files.example/invoices/pay_1005.pdf' },
  { id: 'pay_1004', amount: 4999, currency: 'INR', status: 'SUCCESS', gateway: 'RAZORPAY', invoice_url: 'https://files.example/invoices/pay_1004.pdf' },
  { id: 'pay_1003', amount: 4999, currency: 'INR', status: 'FAILED', gateway: 'RAZORPAY', invoice_url: null },
  { id: 'pay_1002', amount: 4999, currency: 'INR', status: 'SUCCESS', gateway: 'RAZORPAY', invoice_url: 'https://files.example/invoices/pay_1002.pdf' },
  { id: 'pay_1001', amount: 2000, currency: 'INR', status: 'REFUNDED', gateway: 'RAZORPAY', invoice_url: 'https://files.example/invoices/pay_1001.pdf' },
];

export const mockSuperAdminApi = {
  async getDashboard() {
    await wait();
    return {
      data: {
        company: { id: 'cmp_1001', name: 'Technova Solutions', email: 'hr@technova.example', status: 'ACTIVE' },
        admins: admins.length,
        candidates: 420,
        interviews: { total: 310, completed: 260, ongoing: 8 },
        subscription: { plan: 'Growth', status: 'ACTIVE', expires_at: '2027-01-01T00:00:00Z' },
        credits: { total: 500, remaining: 420 },
      },
      meta: null,
    };
  },

  async listAdmins({ status, search = '', page, page_size } = {}) {
    await wait();
    const filtered = admins.filter(
      (a) =>
        (!status || a.status === status) &&
        (!search || includes(a.full_name, search) || includes(a.email, search))
    );
    return paginate(filtered, { page, page_size });
  },

  async getAdmin(userId) {
    await wait(250);
    const found = admins.find((a) => a.id === userId);
    if (!found) throw httpError(404, 'Admin not found');
    return { data: found, meta: null };
  },

  async createAdmin(body) {
    await wait();
    if (admins.some((a) => a.email.toLowerCase() === body.email.toLowerCase())) {
      throw httpError(409, 'An account with this email already exists');
    }
    const created = {
      id: `usr_${2000 + admins.length + 1}`,
      role: 'ADMIN',
      company_id: 'cmp_1001',
      status: 'INVITED',
      phone: '',
      responsibilities: [],
      ...body,
    };
    admins = [created, ...admins];
    return { data: created, meta: null };
  },

  async updateAdmin(userId, body) {
    await wait();
    const found = admins.find((a) => a.id === userId);
    if (!found) throw httpError(404, 'Admin not found');
    Object.assign(found, body);
    return { data: { ...found }, meta: null };
  },

  async setAdminStatus(userId, { status, reason }) {
    await wait();
    const found = admins.find((a) => a.id === userId);
    if (!found) throw httpError(404, 'Admin not found');
    found.status = status;
    return { data: { user_id: userId, status, reason }, meta: null };
  },

  async listCandidates({ recruitment_status, evaluation_status, job_id, search = '', from, to, page, page_size } = {}) {
    await wait();
    const filtered = candidates.filter(
      (c) =>
        (!recruitment_status || c.recruitment_status === recruitment_status) &&
        (!evaluation_status || c.evaluation.status === evaluation_status) &&
        (!job_id || c.job.id === job_id) &&
        (!from || c.updated_at >= new Date(from).toISOString()) &&
        (!to || c.updated_at <= new Date(`${to}T23:59:59Z`).toISOString()) &&
        (!search ||
          includes(c.candidate.full_name, search) ||
          includes(c.candidate.email, search) ||
          includes(c.job.title, search))
    );
    return paginate(filtered, { page, page_size });
  },

  async getCandidate(candidateJobId) {
    await wait(300);
    const found = candidates.find((c) => c.candidate_job_id === candidateJobId);
    if (!found) throw httpError(404, 'Candidate result not found');
    return { data: found, meta: null };
  },

  async setCandidateDecision(candidateJobId, { recruitment_status, reason }) {
    await wait();
    const found = candidates.find((c) => c.candidate_job_id === candidateJobId);
    if (!found) throw httpError(404, 'Candidate result not found');
    Object.assign(found, {
      recruitment_status,
      reason,
      decision_source: 'SUPER_ADMIN_DECISION',
      decided_at: new Date().toISOString(),
    });
    return {
      data: {
        candidate_job_id: candidateJobId,
        recruitment_status,
        decision_source: 'SUPER_ADMIN_DECISION',
        reason,
        decided_at: found.decided_at,
      },
      meta: null,
    };
  },

  async getBillingOverview() {
    await wait();
    const currentSub = subscriptions[0];
    const plan = plans.find((p) => p.id === currentSub.plan_id);
    return {
      data: {
        current_subscription: {
          id: currentSub.id, plan_name: plan?.name ?? 'Unknown', plan_id: currentSub.plan_id,
          status: currentSub.status, ends_at: currentSub.ends_at,
        },
        credit_balance: 420,
        monthly_usage: 80,
        next_renewal_amount: 9999,
        currency: 'INR',
      },
      meta: null,
    };
  },

  async getPlans() {
    await wait();
    return { data: plans, meta: null };
  },

  async listSubscriptions() {
    await wait();
    return { data: subscriptions, meta: null };
  },

  async getSubscription(subscriptionId) {
    await wait();
    const found = subscriptions.find((s) => s.id === subscriptionId);
    if (!found) throw httpError(404, 'Subscription not found');
    return { data: found, meta: null };
  },

  async getPayments({ page, page_size } = {}) {
    await wait();
    return paginate(payments, { page, page_size });
  },

  async getUsage() {
    await wait();
    return {
      data: {
        credits: { total: 500, used: 80, remaining: 420 },
        interviews: { total: 45, completed: 40, ongoing: 2 },
        ai_calls: { total: 32, successful: 30, failed: 2 },
      },
      meta: null,
    };
  },
};