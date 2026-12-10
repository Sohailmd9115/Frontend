import { useState } from 'react';
import { useDemoBookings } from '@/api/masteradmin.hooks';
import { formatDateTime } from '@/utils/formatters';
import { Page, PageHeader, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { SimplePager } from '../components/Shared.jsx';

const PAGE_SIZE = 20;

// The website is typed by a visitor, so only http(s) links are made clickable.
const isHttpUrl = (url) => /^https?:\/\//i.test(url ?? '');
const hostOf = (url) => url.replace(/^https?:\/\//i, '').replace(/\/$/, '');

export default function DemoBookingsPage() {
  const [page, setPage] = useState(1);
  const query = useDemoBookings({ page, page_size: PAGE_SIZE });
  const rows = query.data?.data ?? [];

  return (
    <Page>
      <PageHeader title="Demo Bookings" subtitle="Demo requests submitted from the home page, newest first." />

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No demo bookings yet" message="Requests submitted from the home page appear here." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Contact</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Phone</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Requested</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.full_name}</p>
                        <a href={`mailto:${row.email}`} className="text-xs text-primary hover:underline">
                          {row.email}
                        </a>
                      </td>
                      <td className={TD}>
                        <p>{row.company_name}</p>
                        {isHttpUrl(row.website_url) && (
                          <a
                            href={row.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            {hostOf(row.website_url)}
                          </a>
                        )}
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{row.contact_number}</td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SimplePager meta={query.data?.meta} onPageChange={setPage} disabled={query.isFetching} />
          </>
        )}
      </div>
    </Page>
  );
}