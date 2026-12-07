import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useReports } from '@/api/masteradmin.hooks';
import { formatNumber, formatDate, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const EMPTY_FILTERS = { type: '' };

export default function ReportsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedType = useDebouncedValue(filters.type);
  const query = useReports({
    type: debouncedType,
    page,
    page_size: PAGE_SIZE,
  });

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  return (
    <Page>
      <PageHeader
        title="Analytics & Reports"
        subtitle="Platform-wide analytics reports and exports."
      />

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={filters.type}
          onChange={setFilter('type')}
          className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
        >
          <option value="">All report types</option>
          <option value="PLATFORM_KPI">Platform KPI</option>
          <option value="COMPANY_UTILIZATION">Company Utilization</option>
          <option value="REVENUE_BILLING">Revenue & Billing</option>
          <option value="INTERVIEW_ANALYTICS">Interview Analytics</option>
          <option value="AI_CALLING_USAGE">AI Calling Usage</option>
        </select>
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button variant="secondary" onClick={reset}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No reports found" message="Try changing the filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Report</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={TH}>Description</th>
                    <th scope="col" className={TH}>Format</th>
                    <th scope="col" className={TH}>Size</th>
                    <th scope="col" className={TH}>Generated</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.name}</p>
                      </td>
                      <td className={TD}>
                        <span className="inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary">
                          {titleCase(row.type.toLowerCase().replace(/_/g, ' '))}
                        </span>
                      </td>
                      <td className={TD}>
                        <p className="text-sm text-ink-soft line-clamp-1">{row.description}</p>
                      </td>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.format}</code>
                      </td>
                      <td className={TD}>{formatNumber(row.size_bytes)} bytes</td>
                      <td className={TD}>{formatDate(row.generated_at)}</td>
                      <td className={`${TD} text-right`}>
                        <Button variant="ghost" size="sm" disabled>
                          Download
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Generate Report Section */}
      <div className="mt-8">
        <div className="rounded-card border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">Generate New Report</h2>
          <p className="mt-1 text-sm text-ink-soft">Create a custom report with your selected parameters.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <select className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10">
              <option value="">Select report type</option>
              <option value="PLATFORM_KPI">Platform KPI</option>
              <option value="COMPANY_UTILIZATION">Company Utilization</option>
              <option value="REVENUE_BILLING">Revenue & Billing</option>
              <option value="INTERVIEW_ANALYTICS">Interview Analytics</option>
              <option value="AI_CALLING_USAGE">AI Calling Usage</option>
            </select>
            <select className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10">
              <option value="">Format</option>
              <option value="PDF">PDF</option>
              <option value="CSV">CSV</option>
              <option value="XLSX">Excel</option>
            </select>
            <input type="date" className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10" />
            <input type="date" className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10" />
          </div>
          <div className="mt-4">
            <Button variant="primary" disabled>
              Generate Report
            </Button>
          </div>
        </div>
      </div>
    </Page>
  );
}