import { formatDateTime } from '@/utils/formatters';

// The API returns UTC timestamps without a suffix, which the browser would read as local time.
export const utc = (value) => (value && !/(Z|[+-]\d\d:\d\d)$/.test(value) ? `${value}Z` : value);

export const formatUtcDateTime = (value) => formatDateTime(utc(value));

// <input type="datetime-local"> value (local time) -> ISO string in UTC.
export const toUtcIso = (localValue) => new Date(localValue).toISOString();

// ISO / API timestamp -> value for <input type="datetime-local"> in the viewer's local time.
export function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(utc(value));
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

// The backend returns an API path, so the candidate link is built from the frontend origin.
export const interviewLink = (token) => `${window.location.origin}/interview/${token}`;

export const formatScore = (value) => (value == null ? '—' : String(Math.round(Number(value) * 10) / 10));
