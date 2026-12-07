import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Inbox } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/super-admin.api';

export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-line ${className}`} />;
}

export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-card border border-line bg-surface p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

export function BlockSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 p-6" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <AlertCircle className="h-8 w-8 text-error" aria-hidden="true" />
      <p className="max-w-sm text-sm text-ink">{apiErrorMessage(error, 'Could not load this data.')}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, message }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Inbox className="h-8 w-8 text-disabled" aria-hidden="true" />
      <p className="text-sm font-medium text-ink">{title}</p>
      {message && <p className="max-w-sm text-sm text-ink-soft">{message}</p>}
    </div>
  );
}

// Handles loading / error for a React Query result, then calls children(data, meta).
export function QueryBoundary({ query, skeleton, children }) {
  if (query.isPending) return skeleton ?? <BlockSkeleton />;
  if (query.isError) {
    return (
      <div className="rounded-card border border-line bg-surface">
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      </div>
    );
  }
  return children(query.data.data, query.data.meta);
}

// ---------- Success / error notice ----------
export function useNotice(timeout = 5000) {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), timeout);
    return () => clearTimeout(timer);
  }, [notice, timeout]);

  const show = useCallback((text, type = 'success') => setNotice({ text, type }), []);
  return [notice, show];
}

export function NoticeBanner({ notice }) {
  if (!notice) return null;
  const isError = notice.type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role="status"
      className={`mt-6 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
        isError ? 'bg-error-bg text-error-text' : 'bg-success-bg text-success-text'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {notice.text}
    </div>
  );
}