import { useState } from 'react';
import { Download } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import {
  useAiUsage,
  useExportReport,
  useJobs,
  useOverview,
  useRecruitmentAnalytics,
  useReportsSummary,
} from '@/api/super-admin.hooks';
import { formatCurrency, formatNumber, titleCase } from '@/utils/formatters';
import { Card, DetailList, Page, PageHeader, ProgressBar, Select, StatCard, StatusBadge, TD, TH } from '../components/ui';
import { NoticeBanner, QueryBoundary, StatsSkeleton, BlockSkeleton, useNotice } from '../components/feedback';
import { REPORT_FORMATS, REPORT_TYPES } from '../components/constants';
import { formatScore } from '../components/time';

// { STATUS: count } -> label / count rows.
function CountList({ counts, empty = 'No data yet.' }) {
  const entries = Object.entries(counts ?? {});
  if (entries.length === 0) return <p className="text-sm text-ink-soft">{empty}</p>;
  return <DetailList items={entries.map(([label, value]) => ({ label: titleCase(label), value: formatNumber(value) }))} />;
}

function Overview() {
  const query = useOverview();
  return (
    <QueryBoundary query={query} skeleton={<StatsSkeleton count={4} />}>
      {({ jobs, candidates, interviews }) => (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Jobs" value={formatNumber(jobs.total)} hint={`${formatNumber(jobs.open)} open`} />
          <StatCard label="Candidates" value={formatNumber(candidates.total)} />
          <StatCard
            label="Interviews"
            value={formatNumber(interviews.total)}
            hint={`${formatNumber(interviews.completed)} completed · ${formatNumber(interviews.scheduled)} scheduled`}
          />
          <StatCard label="Average interview score" value={formatScore(interviews.average_score)} />
        </div>
      )}
    </QueryBoundary>
  );
}

function RecruitmentSection({ range }) {
  const [jobId, setJobId] = useState('');
  const jobs = useJobs({ limit: 200 });
  const query = useRecruitmentAnalytics({ ...range, job_id: jobId });

  return (
    <section aria-labelledby="recruitment-heading" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="recruitment-heading" className="text-base font-semibold text-ink">
          Recruitment analytics
        </h2>
        <div className="w-60">
          <Select label="Job" value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="">All jobs</option>
            {(jobs.data?.data ?? []).map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-4">
        <QueryBoundary query={query} skeleton={<BlockSkeleton rows={4} />}>
          {({ funnel, interviews, ai_evaluations: ai, job_breakdown: breakdown }) => (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Funnel">
                  <div className="space-y-4">
                    <ProgressBar label="Completion rate" value={funnel.completion_rate_pct} total={100} valueText={`${funnel.completion_rate_pct}%`} />
                    <ProgressBar label="Shortlist rate" value={funnel.shortlist_rate_pct} total={100} valueText={`${funnel.shortlist_rate_pct}%`} barClass="bg-info" />
                    <ProgressBar label="Hire rate" value={funnel.hire_rate_pct} total={100} valueText={`${funnel.hire_rate_pct}%`} barClass="bg-success" />
                  </div>
                  <p className="mt-4 text-sm text-ink-soft">{formatNumber(funnel.total_candidates)} candidates</p>
                </Card>
                <Card title="Candidates by stage">
                  <CountList counts={funnel.by_stage} />
                </Card>
                <Card title="Candidates by decision">
                  <CountList counts={funnel.by_decision} />
                </Card>
                <Card title="Interviews">
                  <DetailList
                    items={[
                      { label: 'Total', value: formatNumber(interviews.total) },
                      { label: 'Average score', value: formatScore(interviews.average_score) },
                    ]}
                  />
                  <div className="mt-2">
                    <CountList counts={interviews.by_status} />
                  </div>
                </Card>
                <Card title="AI evaluations">
                  <DetailList
                    items={[
                      { label: 'Total', value: formatNumber(ai.total) },
                      { label: 'Average score', value: formatScore(ai.average_score) },
                    ]}
                  />
                  <div className="mt-2">
                    <CountList counts={ai.by_recommendation} />
                  </div>
                </Card>
              </div>

              <div className="overflow-hidden rounded-card border border-line bg-surface">
                {breakdown.length === 0 ? (
                  <p className="px-6 py-8 text-center text-sm text-ink-soft">No jobs to break down yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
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
                        {breakdown.map((j) => (
                          <tr key={j.job_id}>
                            <td className={`${TD} font-medium`}>{j.title}</td>
                            <td className={TD}>
                              <StatusBadge status={j.status} />
                            </td>
                            <td className={TD}>{formatNumber(j.candidate_count)}</td>
                            <td className={TD}>{formatNumber(j.interview_count)}</td>
                            <td className={TD}>{formatNumber(j.completed_interviews)}</td>
                            <td className={TD}>{formatScore(j.average_score)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </QueryBoundary>
      </div>
    </section>
  );
}

function AiUsageSection({ range }) {
  const query = useAiUsage(range);
  return (
    <section aria-labelledby="ai-heading" className="mt-8">
      <h2 id="ai-heading" className="text-base font-semibold text-ink">
        AI usage
      </h2>
      <div className="mt-4">
        <QueryBoundary query={query} skeleton={<BlockSkeleton rows={3} />}>
          {(usage) => (
            <div className="grid gap-6 lg:grid-cols-4">
              <Card title="Totals">
                <DetailList
                  items={[
                    { label: 'Evaluations', value: formatNumber(usage.total_evaluations) },
                    { label: 'Average score', value: formatScore(usage.average_score) },
                    { label: 'Credits used', value: formatNumber(usage.total_credits_used) },
                  ]}
                />
              </Card>
              <Card title="By type">
                <CountList counts={usage.by_type} />
              </Card>
              <Card title="By provider">
                <CountList counts={usage.by_provider} />
              </Card>
              <Card title="By recommendation">
                <CountList counts={usage.by_recommendation} />
              </Card>
            </div>
          )}
        </QueryBoundary>
      </div>
    </section>
  );
}

function BillingSection({ range }) {
  const query = useReportsSummary(range);
  return (
    <section aria-labelledby="billing-heading" className="mt-8">
      <h2 id="billing-heading" className="text-base font-semibold text-ink">
        Billing summary
      </h2>
      <div className="mt-4">
        <QueryBoundary query={query} skeleton={<BlockSkeleton rows={3} />}>
          {({ billing }) => (
            <div className="grid gap-6 lg:grid-cols-4">
              <Card title="Payments">
                <DetailList
                  items={[
                    { label: 'Total', value: formatNumber(billing.payments.total_count) },
                    { label: 'Revenue', value: formatCurrency(billing.payments.total_revenue) },
                    { label: 'Pending', value: formatCurrency(billing.payments.pending_amount) },
                  ]}
                />
              </Card>
              <Card title="Subscriptions">
                <DetailList items={[{ label: 'Total', value: formatNumber(billing.subscriptions.total) }]} />
                <div className="mt-2">
                  <CountList counts={billing.subscriptions.by_status} />
                </div>
              </Card>
              <Card title="Invoices">
                <DetailList
                  items={[
                    { label: 'Total', value: formatNumber(billing.invoices.total) },
                    { label: 'Invoiced', value: formatCurrency(billing.invoices.total_invoiced_amount) },
                  ]}
                />
              </Card>
              <Card title="Credits">
                <DetailList
                  items={[
                    { label: 'Balance', value: formatNumber(billing.credits.total_balance) },
                    { label: 'Issued', value: formatNumber(billing.credits.total_issued) },
                    { label: 'Consumed', value: formatNumber(billing.credits.total_consumed) },
                    { label: 'Transactions', value: formatNumber(billing.credits.transaction_count) },
                  ]}
                />
              </Card>
            </div>
          )}
        </QueryBoundary>
      </div>
    </section>
  );
}

function ExportCard({ showNotice }) {
  const [reportType, setReportType] = useState('recruitment');
  const [format, setFormat] = useState('csv');
  const mutation = useExportReport();

  const download = () =>
    mutation.mutate(
      { report_type: reportType, format },
      {
        onSuccess: ({ blob, filename }) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          showNotice(`Downloaded ${filename}`);
        },
        onError: (err) => showNotice(apiErrorMessage(err, 'Could not export the report.'), 'error'),
      }
    );

  return (
    <Card title="Export report" className="mt-8">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-52">
          <Select label="Report" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {REPORT_TYPES.map((t) => (
              <option key={t} value={t}>
                {titleCase(t)}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-36">
          <Select label="Format" value={format} onChange={(e) => setFormat(e.target.value)}>
            {REPORT_FORMATS.map((f) => (
              <option key={f} value={f}>
                {f.toUpperCase()}
              </option>
            ))}
          </Select>
        </div>
        <Button type="button" loading={mutation.isPending} onClick={download}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download
        </Button>
      </div>
      <p className="mt-3 text-xs text-ink-soft">Exports all rows for your company. Each export is recorded in the audit log.</p>
    </Card>
  );
}

export default function ReportsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [notice, showNotice] = useNotice();

  // Dates filter candidates, interviews and AI evaluations by created date.
  const range = {
    date_from: from ? `${from}T00:00:00` : '',
    date_to: to ? `${to}T23:59:59` : '',
  };

  return (
    <Page>
      <PageHeader title="Analytics & reports" subtitle="Recruitment, AI and billing figures for your company." />
      <NoticeBanner notice={notice} />

      <div className="mt-6">
        <Overview />
      </div>

      <div className="mt-8 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-3">
        <Input label="From" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        <Input label="To" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        <div className="flex items-end">
          <Button
            variant="secondary"
            disabled={!from && !to}
            onClick={() => {
              setFrom('');
              setTo('');
            }}
          >
            Clear dates
          </Button>
        </div>
      </div>

      <RecruitmentSection range={range} />
      <AiUsageSection range={range} />
      <BillingSection range={range} />
      <ExportCard showNotice={showNotice} />
    </Page>
  );
}
