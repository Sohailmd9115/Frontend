
import axios from 'axios';

// Separate Axios client for public candidate interview endpoints.
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Helper functions
const unwrap = (res) => res.data?.data;

const path = (token) =>
  `/interviews/session/${encodeURIComponent(token)}`;

// Interview session API
export const sessionApi = {
  load: (token) =>
    http.get(path(token)).then(unwrap),

  start: (token) =>
    http.post(`${path(token)}/start`).then(unwrap),

  save: (token, responses, complete = false) =>
    http.post(`${path(token)}/responses`, {
      responses,
      complete_interview: complete,
    }).then(unwrap),

  complete: (token) =>
    http.post(`${path(token)}/complete`).then(unwrap),
};

// Backward compatibility with candidateApi
export const candidateApi = {
  getSession: sessionApi.load,
  start: sessionApi.start,
  submitResponses: sessionApi.save,
  complete: sessionApi.complete,
};

// Error handling
export function sessionErrorMessage(err) {
  const status = err.response?.status;

  if (status === 404)
    return 'This interview link is not valid. Ask the recruiter for a new one.';

  if (status === 410)
    return 'This interview link has expired. Ask the recruiter for a new one.';

  if (status === 400)
    return err.response?.data?.detail ??
      'This interview cannot be opened.';

  if (!err.response)
    return 'Could not reach the server. Check your connection and try again.';

  return 'Something went wrong. Please try again.';
}
