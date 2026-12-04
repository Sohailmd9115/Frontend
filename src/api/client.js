import axios from 'axios';

// Single entry point for all REST calls.
// TODO: attach access token, refresh on 401, unwrap { success, message, data, meta },
// and normalize { success: false, error: { code, details } } errors.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export default client;
