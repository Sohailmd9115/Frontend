export const DEMO_COMPANIES = {
  cmp_1001: {
    id: 'cmp_1001',
    name: 'Technova Solutions',
    email: 'hr@technova.example',
    status: 'ACTIVE',
  },
};

export const DEMO_USERS = [
  {
    id: 'usr_0001',
    full_name: 'Meera Iyer',
    email: 'master@hireiq.example',
    password: 'Master@123',
    role: 'MASTER_ADMIN',
    company_id: null,
    status: 'ACTIVE',
    permissions: ['dashboard.read', 'companies.manage', 'users.manage', 'plans.manage', 'audit.read'],
  },
  {
    id: 'usr_1000',
    full_name: 'Rohan Kapoor',
    email: 'superadmin@technova.example',
    password: 'Super@123',
    role: 'SUPER_ADMIN',
    company_id: 'cmp_1001',
    status: 'ACTIVE',
    permissions: ['dashboard.read', 'admins.manage', 'results.read', 'results.decide', 'billing.read'],
  },
  {
    id: 'usr_1001',
    full_name: 'Aarav Mehta',
    email: 'admin@technova.example',
    password: 'Admin@123',
    role: 'ADMIN',
    company_id: 'cmp_1001',
    status: 'ACTIVE',
    permissions: ['dashboard.read', 'jobs.read', 'jobs.create', 'interviews.create', 'results.read', 'results.decide'],
  },
];