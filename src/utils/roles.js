export const ROLE_CONFIG = {
  MASTER_ADMIN: { theme: 'master', label: 'Master Admin', home: '/master/dashboard' },
  SUPER_ADMIN: { theme: 'super-admin', label: 'Super Admin', home: '/super-admin/dashboard' },
  ADMIN: { theme: 'admin', label: 'Admin', home: '/admin/dashboard' },
};

// UI permissions per role. The login token carries no permission list, so this stands in
// until the backend sends one. The backend still enforces access on every request.
export const ROLE_PERMISSIONS = {
  MASTER_ADMIN: ['dashboard.read', 'companies.manage', 'users.manage', 'plans.manage', 'audit.read'],
  SUPER_ADMIN: ['dashboard.read', 'admins.manage', 'results.read', 'results.decide', 'billing.read'],
  ADMIN: ['dashboard.read', 'jobs.read', 'jobs.create', 'interviews.create', 'results.read', 'results.decide'],
};
