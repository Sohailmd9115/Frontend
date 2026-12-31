// Auth endpoints (Backend System Architecture Document, section 8). Relative to VITE_API_BASE_URL.
// Same endpoints for every role.
export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
};

// Interview recordings (S3). Candidate routes use the session token; the last two need an admin Bearer token.
const enc = encodeURIComponent;
export const RECORDING_ENDPOINTS = {
  uploadUrl: (token) => `/monitoring/session/${enc(token)}/recordings/upload-url`,
  complete: (token, recordingId) => `/monitoring/session/${enc(token)}/recordings/${recordingId}/complete`,
  list: (interviewId) => `/monitoring/interviews/${interviewId}/recordings`,
  playback: (interviewId, recordingId) => `/monitoring/interviews/${interviewId}/recordings/${recordingId}/playback`,
};

// Notifications (Admin Notifications API). Same paths for every role; the backend scopes them to the signed-in user.
export const NOTIFICATION_ENDPOINTS = {
  list: '/notifications/',
  readAll: '/notifications/read-all',
  read: (id) => `/notifications/${id}/read`,
  dismiss: (id) => `/notifications/${id}/dismiss`,
  generateReminders: '/notifications/reminders/generate',
  dueReminders: '/notifications/reminders/due',
};

// AI interview question endpoints (Interview AI Engine). All work on one interview, by id.
const ENGINE = '/ai/interview-engine/interviews';
export const AI_QUESTION_ENDPOINTS = {
  questions: (id) => `${ENGINE}/${id}/questions`,
  generate: (id) => `${ENGINE}/${id}/generate`,
  difficulty: (id) => `${ENGINE}/${id}/difficulty`,
  regenerate: (id, index) => `${ENGINE}/${id}/regenerate/${index}`,
  duplicates: (id) => `${ENGINE}/${id}/duplicates`,
  referenceAnswer: (id, index) => `${ENGINE}/${id}/reference-answer/${index}`,
  approve: (id) => `${ENGINE}/${id}/approve`,
};

// Interview live monitoring (Interview Live Monitoring API Contract v1.0).
// sessionEvents uses the candidate's interview token (in the path); the rest need an admin Bearer token.
export const MONITORING_ENDPOINTS = {
  sessionEvents: (token) => `/monitoring/session/${encodeURIComponent(token)}/events`,
  active: '/monitoring/active',
  events: (id) => `/monitoring/interviews/${id}/events`,
  summary: (id) => `/monitoring/interviews/${id}/summary`,
  // LiveKit live video. Candidate: invitation token in the path. Admin: Bearer token, by interview id.
  livekitSession: (token) => `/monitoring/session/${encodeURIComponent(token)}/livekit-token`,
  livekitInterview: (id) => `/monitoring/interviews/${id}/livekit-token`,
};