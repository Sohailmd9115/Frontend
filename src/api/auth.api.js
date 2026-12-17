import client from './client';
import { tokenStorage } from './tokenStorage';
import { AUTH_ENDPOINTS } from './endpoints';
import { ROLE_CONFIG, ROLE_PERMISSIONS } from '@/utils/roles';

// Backend errors look like { detail: "..." } (FastAPI). 422 validation errors send detail as an array.
function toApiError(error) {
  const detail = error.response?.data?.detail;
  // 422 validation errors send detail as an array of { msg }.
  const detailText = Array.isArray(detail)
    ? detail.map((d) => d?.msg).filter(Boolean).join('. ')
    : typeof detail === 'string' && detail;
  const message = detailText || error.response?.data?.message || error.message;
  const err = new Error(message);
  err.status = error.response?.status; // undefined when the server could not be reached
  return err;
}

// POST /auth/login -> { access_token, refresh_token, token_type }
export async function login({ email, password }) {
  try {
    const res = await client.post(
      AUTH_ENDPOINTS.login,
      { email: email.trim(), password },
      { _skipAuthRetry: true }
    );
    const tokens = res.data?.data;
    if (!tokens?.access_token) {
      throw new Error('Unexpected response from the server. Check VITE_API_BASE_URL.');
    }
    return tokens;
  } catch (error) {
    throw toApiError(error);
  }
}

// GET /auth/me -> { id, full_name, email, role, company_id, status } (returned without the envelope)
export async function getMe() {
  try {
    const res = await client.get(AUTH_ENDPOINTS.me);
    const user = res.data?.data ?? res.data;
    if (!user?.role) throw new Error('Unexpected response from the server.');
    return user;
  } catch (error) {
    throw toApiError(error);
  }
}

// POST /auth/logout revokes the refresh token on the server. Callers clear local state regardless.
export async function logout() {
  const refresh_token = tokenStorage.getRefreshToken();
  if (!refresh_token) return;
  await client.post(AUTH_ENDPOINTS.logout, { refresh_token }, { _skipAuthRetry: true });
}

// POST /auth/forgot-password -> { success, message }. The answer is the same whether or not the email
// has an account, so callers must not reveal which one it was.
export async function forgotPassword({ email }) {
  try {
    const res = await client.post(
      AUTH_ENDPOINTS.forgotPassword,
      { email: email.trim() },
      { _skipAuthRetry: true }
    );
    return res.data;
  } catch (error) {
    throw toApiError(error);
  }
}

// POST /auth/reset-password -> { success, message }. The token comes from the emailed link
// (/reset-password?token=...), is valid for 15 minutes and can be used once.
export async function resetPassword({ token, new_password }) {
  try {
    const res = await client.post(
      AUTH_ENDPOINTS.resetPassword,
      { token, new_password },
      { _skipAuthRetry: true }
    );
    return res.data;
  } catch (error) {
    throw toApiError(error);
  }
}

// Turns the /auth/me user into the session the app uses. null = this user may not sign in.
export function buildSession(user) {
  if (!user || !ROLE_CONFIG[user.role] || user.status !== 'ACTIVE') return null;
  return {
    user,
    company: null, // TODO: load company details when an endpoint for it is available
    permissions: ROLE_PERMISSIONS[user.role] ?? [],
  };
}