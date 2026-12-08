// Shared by the single and bulk pages.
// API timestamps are UTC without a suffix.
export const utc = (value) => (value && !/(Z|[+-]\d\d:\d\d)$/.test(value) ? `${value}Z` : value);

export function validate(f, hasCandidate) {
  const errors = {};
  const outside = (value, min, max) => !(Number(value) >= min && Number(value) <= max);
  if (!hasCandidate) {
    if (!f.job_id) errors.job_id = 'Choose a job.';
    if (f.full_name.trim().length < 2) errors.full_name = 'Enter at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errors.email = 'Enter a valid email.';
    if (f.experience_years !== '' && outside(f.experience_years, 0, 70))
      errors.experience_years = 'Enter a number from 0 to 70.';
  }
  if (outside(f.duration_minutes, 5, 480) || !Number.isInteger(Number(f.duration_minutes)))
    errors.duration_minutes = 'Enter whole minutes from 5 to 480.';
  if (f.interview_type.trim().length < 2) errors.interview_type = 'Enter at least 2 characters.';
  if (outside(f.expires_in_hours, 1, 720) || !Number.isInteger(Number(f.expires_in_hours)))
    errors.expires_in_hours = 'Enter whole hours from 1 to 720.';
  const wait = new Date(f.scheduled_at).getTime() - Date.now();
  if (!(wait > 0)) errors.scheduled_at = 'Choose a future date and time.';
  else if (!errors.expires_in_hours && wait >= f.expires_in_hours * 3600000)
    errors.expires_in_hours = 'The link would expire before the interview starts.';
  return errors;
}
