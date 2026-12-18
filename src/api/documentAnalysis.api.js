import client from './client';

// Resume vs job description analysis (Admin and Super Admin). Always calls the real backend (no mocks).

// The analysis runs AI on the server, so it can take much longer than a normal call.
const ANALYZE_TIMEOUT = 180000;

export const documentAnalysisApi = {
  // POST multipart: resume (file), job_description, optional company_id
  // -> { success, message, company_id, data: { document_analysis, resume_analysis, ... } }
  analyze: ({ resume, job_description, company_id }) => {
    const form = new FormData();
    form.append('resume', resume);
    form.append('job_description', job_description);
    if (company_id != null) form.append('company_id', company_id);
    return client
      .post('/ai/analyze-document', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: ANALYZE_TIMEOUT,
      })
      .then((res) => {
        if (res.data?.success === false || !res.data?.data) {
          throw new Error(res.data?.message || 'Unexpected response from the server.');
        }
        return res.data.data;
      });
  },

  // GET history. Query: company_id (optional), skip, limit (max 100).
  list: ({ company_id, skip = 0, limit = 100 }) =>
    client
      .get('/ai/document-analyses', { params: { company_id: company_id ?? undefined, skip, limit } })
      .then((res) => {
        const body = res.data;
        const rows = [body, body?.data, body?.data?.items, body?.items].find(Array.isArray);
        if (!rows) throw new Error('Unexpected response from the server.');
        return rows;
      }),
};
