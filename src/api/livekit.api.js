import axios from 'axios';
import client from './client';

// The candidate has no account: the invitation token in the path is the only credential.
const open = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'ngrok-skip-browser-warning': 'true' },
});
const bare = (res) => (res.data?.server_url ? res.data : res.data?.data);

export const candidateLiveToken = (token) =>
  open.post(`/monitoring/session/${encodeURIComponent(token)}/livekit-token`).then(bare);

export const adminLiveToken = (interviewId) =>
  client.post(`/monitoring/interviews/${interviewId}/livekit-token`).then(bare);
