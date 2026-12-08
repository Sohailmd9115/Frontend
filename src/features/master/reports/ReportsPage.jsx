import { useState } from 'react';
import { Download } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage, dayEnd, dayStart } from '@/api/master.api';
import { useCompanyNames, useExportReport, useSummaryReport } from '@/api/masteradmin.hooks';
import { formatCurrency, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, Select, StatusBadge, TD, TH } from '../components/ui';
import { QueryBoundary, StatsSkeleton } from '../components/feedback';
import { FormError } from '../components/shared';

const EXPORTS = [
  { type: 'recruitment', label: 'Recruitment', hint: 'Candidates with status and decision' },
  { type: 'ai_evaluations', label: 'AI evaluations', hint: 'Scores and recommendations' },
  { type: 'billing', label: 'Billing', hint: 'Payments and invoices' },
  { type: 'credits', label: 'Credits', hint: 'Credit ledger transactions' },
];

const EMPTY_FILTERS = { company_id: '', from: '', to: '' };

const countRows = (obj) => Object.entries(obj ?? {}).map(([k, v]) => ({ label: titleCase(k), value: formatNumber(v) }));
const pct = (v) => (v != null ? `${Math.round(v)}%` : '—');

export default function ReportsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const { companies } = useCompanyNames();
  const query = useSummaryReport({
    company_id: filters.company_id,
    date_from: dayStart(filters.from),
    date_to: dayEnd(filters.to),
  });

  const setFilter = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader title="Analytics & Reports" subtitle="Recruitment and billing summary, with CSV exports." />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
        {hasFilters && (
          <div className="flex items-end">
            <Button variant="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6">
        <QueryBoundary query={query} skeleton={<StatsSkeleton count={3} />}>
          {({ data: { recruitment: r, billing: b } }) => (
            <>
              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Recruitment funnel">
                  <DetailList
                    items={[
                      { label: 'Candidates', value: formatNumber(r.funnel.total_candidates) },
                      { label: 'Interview completion', value: pct(r.funnel.completion_rate_pct) },
                      { label: 'Shortlist rate', value: pct(r.funnel.shortlist_rate_pct) },
                      { label: 'Hire rate', value: pct(r.funnel.hire_rate_pct) },
                      { label: 'Jobs (open / total)', value: `${formatNumber(r.jobs.open)} / ${formatNumber(r.jobs.total)}` },
                    ]}
                  />
                </Card>
                <Card title="Interviews & AI">
                  <DetailList
                    items={[
                      { label: 'Interviews', value: formatNumber(r.interviews.total) },
                      { label: 'Avg. interview score', value: r.interviews.average_score != null ? Math.round(r.interviews.average_score) : '—' },
                      { label: 'AI evaluations', value: formatNumber(r.ai_evaluations.total) },
                      { label: 'Avg. AI score', value: r.ai_evaluations.average_score != null ? Math.round(r.ai_evaluations.average_score) : '—' },
                    ]}
                  />
                </Card>
                <Card title="Billing">
                  <DetailList
                    items={[
                      { label: 'Revenue', value: formatCurrency(b.payments.total_revenue, 'INR') },
                      { label: 'Pending amount', value: formatCurrency(b.payments.pending_amount, 'INR') },
                      { label: 'Payments', value: formatNumber(b.payments.total_count) },
                      { label: 'Invoiced', value: formatCurrency(b.invoices.total_invoiced_amount, 'INR') },
                      { label: 'Credits used / issued', value: `${formatNumber(b.credits.total_consumed)} / ${formatNumber(b.credits.total_issued)}` },
                    ]}
                  />
                </Card>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <Card title="Candidates by stage">
                  {countRows(r.funnel.by_stage).length ? <DetailList items={countRows(r.funnel.by_stage)} /> : <p className="text-sm text-ink-soft">No candidates.</p>}
                </Card>
                <Card title="Final decisions">
                  {countRows(r.funnel.by_decision).length ? <DetailList items={countRows(r.funnel.by_decision)} /> : <p className="text-sm text-ink-soft">No decisions.</p>}
                </Card>
                <Card title="Subscriptions by status">
                  {countRows(b.subscriptions.by_status).length ? <DetailList items={countRows(b.subscriptions.by_status)} /> : <p className="text-sm text-ink-soft">No subscriptions.</p>}
                </Card>
              </div>

              {r.job_breakdown.length > 0 && (
                <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px]">
                      <thead className="border-b border-line bg-canvas">
                        <tr>
                          <th scope="col" className={TH}>Job</th>
                          <th scope="col" className={TH}>Status</th>
                          <th scope="col" className={TH}>Candidates</th>
                          <th scope="col" className={TH}>Interviews</th>
                          <th scope="col" className={TH}>Completed</th>
                          <th scope="col" className={TH}>Avg. score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {r.job_breakdown.map((j) => (
                          <tr key={j.job_id}>
                            <td className={`${TD} font-medium`}>{j.title}</td>
                            <td className={TD}>
                              <StatusBadge status={j.status} />
                            </td>
                            <td className={TD}>{formatNumber(j.candidate_count)}</td>
                            <td className={TD}>{formatNumber(j.interview_count)}</td>
                            <td className={TD}>{formatNumber(j.completed_interviews)}</td>
                            <td className={TD}>{j.average_score != null ? Math.round(j.average_score) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </QueryBoundary>
      </div>

      <ExportSection companyId={filters.company_id} />
    </Page>
  );
}

function ExportSection({ companyId }) {
  const exportReport = useExportReport();
  const [error, setError] = useState(null);
  const [current, setCurrent] = useState(null);

  const download = async (reportType) => {
    setError(null);
    setCurrent(reportType);
    try {
      const blob = await exportReport.mutateAsync({ report_type: reportType, company_id: companyId });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hireiq_${reportType}_report.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not export the report.'));
    } finally {
      setCurrent(null);
    }
  };

  return (
    <Card title="Export reports (CSV)" className="mt-8">
      <p className="text-sm text-ink-soft">
        Exports use the company filter above; dates do not apply. Each export is recorded in the audit log.
      </p>
      <div className="mt-4">
        <FormError message={error} />
      </div>
      <ul className="mt-2 grid gap-3 sm:grid-cols-2">
        {EXPORTS.map(({ type, label, hint }) => (
          <li key={type} className="flex items-center justify-between gap-3 rounded-lg border border-line p-4">
            <div>
              <p className="text-sm font-medium text-ink">{label}</p>
              <p className="text-xs text-ink-soft">{hint}</p>
            </div>
            <Button variant="secondary" onClick={() => download(type)} disabled={Boolean(current)}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {current === type ? 'Exporting...' : 'CSV'}
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}