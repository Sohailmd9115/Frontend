import client from './client';

// POST /demo-bookings (public, no login needed).
// Response: { success, message, data: { id } }
// The path has no trailing slash, exactly as documented (the other form redirects with a 307).

// Backend errors look like { detail: "..." } (FastAPI). 422 validation errors send detail as an array.
function toApiError(error) {
  const detail = error.response?.data?.detail;
  let message = error.response?.data?.message || error.message;
  if (typeof detail === 'string' && detail) {
    message = detail;
  } else if (Array.isArray(detail)) {
    const text = detail.map((d) => d?.msg).filter(Boolean).join('. ');
    if (text) message = text;
  }
  const err = new Error(message);
  err.status = error.response?.status; // undefined when the server could not be reached
  return err;
}

export async function createDemoBooking({ full_name, company_name, website_url, contact_number, email }) {
  try {
    const res = await client.post(
      '/demo-bookings',
      // website_url is optional, so it is left out when empty.
      { full_name, company_name, ...(website_url ? { website_url } : {}), contact_number, email },
      { _skipAuthRetry: true }
    );
    return res.data?.data; // { id }
  } catch (error) {
    throw toApiError(error);
  }
}