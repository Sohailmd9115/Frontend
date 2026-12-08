import { RefreshCw, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/master.api';

// ---------- Skeletons ----------
export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-card border border-line bg-surface p-5 animate-pulse">
          <div className="h-4 w-1/3 bg-canvas rounded" />
          <div className="mt-4 h-7 w-1/2 bg-canvas rounded" />
        </div>
      ))}
    </div>
    );  
}

export function BlockSkeleton({ rows = 6 }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-line bg-canvas">
            <tr>
              <th className="px-6 py-3" />
              <th className="px-6 py-3" />
              <th className="px-6 py-3" />
              <th className="px-6 py-3" />
              <th className="px-6 py-3" />
              <th className="px-6 py-3 text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="px-6 py-4">
                  <div className="h-4 w-3/4 bg-canvas rounded" />
                  <div className="mt-1 h-3 w-1/2 bg-canvas rounded" />
                </td>
                <td className="px-6 py-4"><div className="h-4 w-1/3 bg-canvas rounded" /></td>
                <td className="px-6 py-4"><div className="h-4 w-1/4 bg-canvas rounded" /></td>
                <td className="px-6 py-4"><div className="h-4 w-1/3 bg-canvas rounded" /></td>
                <td className="px-6 py-4"><div className="h-4 w-1/4 bg-canvas rounded" /></td>
                <td className="px-6 py-4 text-right"><div className="h-4 w-1/5 bg-canvas rounded ml-auto" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CardSkeleton({ title = true, rows = 3 }) {
  return (
    <section className="rounded-card border border-line bg-surface p-6 animate-pulse">
      {title && <div className="mb-4 h-5 w-1/3 bg-canvas rounded" />}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3">
            <div className="h-4 w-1/4 bg-canvas rounded" />
            <div className="h-4 w-1/5 bg-canvas rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Empty state ----------
export function EmptyState({ title = 'No results found', message, action }) {
  return (
    <div className="py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-ink-soft">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-medium text-ink">{title}</h3>
      {message && <p className="mt-1 text-sm text-ink-soft">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ---------- Error state ----------
export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  const message = apiErrorMessage(error, 'An unexpected error occurred. Please try again.');

  return (
    <div className="py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-bg text-error-text">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-medium text-ink">{title}</h3>
      <p className="mt-1 text-sm text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="primary" onClick={onRetry} className="mt-4">
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  );
}

// ---------- Query boundary (wrapper for Suspense-like loading) ----------
export function QueryBoundary({ query, skeleton, children }) {
  if (query.isPending) {
    return <>{skeleton ?? <BlockSkeleton />}</>;
  }
  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  }
  return <>{children(query.data)}</>;
}