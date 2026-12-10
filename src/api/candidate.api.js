import axios from 'axios';

// Candidate endpoints are public: the invitation token in the URL is the only credential.
// A separate axios instance is used so the admin Authorization header and 401 refresh logic
// from the shared client never apply here.
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    // Stops ngrok's free-tier "visit site" interstitial page from replacing JSON responses.
    'ngrok-skip-browser-warning': 'true',
  },
});

const body = (res) => res.data?.data;
const session = (token) => `/interviews/session/${encodeURIComponent(token)}`;

export const candidateApi = {
  getSession: (token) => http.get(session(token)).then(body),
  start: (token) => http.post(`${session(token)}/start`).then(body),
  // Re-sending a question_index overwrites the earlier answer. answer_text must not be empty.
  submitResponses: (token, responses, complete = false) =>
    http.post(`${session(token)}/responses`, { responses, complete_interview: complete }).then(body),
  complete: (token) => http.post(`${session(token)}/complete`).then(body),
};