import { DEMO_USERS, DEMO_COMPANIES } from '@/mocks/demoUsers';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function buildSession(demoUser) {
  // eslint-disable-next-line no-unused-vars
  const { password, permissions, ...user } = demoUser;
  return {
    user,
    company: user.company_id ? DEMO_COMPANIES[user.company_id] : null,
    permissions,
  };
}

export const mockAuthApi = {
  async login({ email, password }) {
    await wait(600);
    const found = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found || found.password !== password) {
      throw httpError(401, 'Invalid email or password');
    }
    if (found.status !== 'ACTIVE') {
      throw httpError(403, 'This account is not active. Contact your administrator.');
    }
    return buildSession(found);
  },

  async logout() {
    await wait(300);
  },

  // Used to restore the session after a page reload.
  getSession(userId) {
    const found = DEMO_USERS.find((u) => u.id === userId);
    return found ? buildSession(found) : null;
  },
};