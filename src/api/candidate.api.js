
import axios from 'axios';
import { MONITORING_ENDPOINTS as MON } from './endpoints';

// Candidates have no account. A separate client keeps the admin Authorization header and the
// token-refresh logic out of these calls: the link's token is the only credential.
// Endpoints: Backend API reference, section 6.2 (candidate interview session).
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
});

const unwrap = (res) => res.data?.data;
// Monitoring responses are shown as bare objects in the contract; accept the { success, data } wrapper too.
const bare = (res) => (res.data && 'success' in res.data && 'data' in res.data ? res.data.data : res.data);
const path = (token) => `/interviews/session/${encodeURIComponent(token)}`;

export const sessionApi = {
  load: (token) => http.get(path(token)).then(unwrap),
  start: (token) => http.post(`${path(token)}/start`).then(unwrap),
  save: (token, responses, complete = false) =>
    http.post(`${path(token)}/responses`, { responses, complete_interview: complete }).then(unwrap),
  complete: (token) => http.post(`${path(token)}/complete`).then(unwrap),
  // Monitoring events (contract sections 4 and 5). Metadata only: never images, video or frames.
  // Only accepted while the interview is IN_PROGRESS (409 otherwise).
  reportEvent: (token, event) => http.post(MON.sessionEvents(token), event).then(bare),
  listEvents: (token) => http.get(MON.sessionEvents(token)).then(bare),
};

export function sessionErrorMessage(err) {
  const status = err.response?.status;
  if (status === 404) return 'This interview link is not valid. Ask the recruiter for a new one.';
  if (status === 410) return 'This interview link has expired. Ask the recruiter for a new one.';
  if (status === 400) return err.response?.data?.detail ?? 'This interview cannot be opened.';
  if (!err.response) return 'Could not reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}