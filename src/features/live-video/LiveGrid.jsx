import { useEffect, useState } from 'react';
import { Maximize2, VideoOff } from 'lucide-react';
import { adminApi } from '@/api/admin.api';
import Button from '@/components/ui/Button';
import { BlockSkeleton, EmptyState, ErrorState } from '../super-admin/components/feedback';
import useLiveKitRoom from './useLiveKitRoom';
import { VideoTile } from './LiveVideo';

// Grid of every interview in progress, one tile per candidate, with the candidate's name.
// Each tile joins its own interview room, watch only: no sound and nothing is published. Opening a
// tile switches to the single-interview view, which has sound and the controls.
// Only one page of tiles is connected at a time, so the number of open rooms stays small.

const PAGE_SIZE = 12;

const STATUS_TEXT = {
  connecting: ['Connecting', 'text-ink-soft', 'bg-line'],
  reconnecting: ['Reconnecting', 'text-warning-text', 'bg-warning'],
  ended: ['Video ended', 'text-ink-soft', 'bg-line'],
  error: ['Unavailable', 'text-error-text', 'bg-error'],
  idle: ['Connecting', 'text-ink-soft', 'bg-line'],
};

function GridTile({ item, name, job, onOpen }) {
  const live = useLiveKitRoom({
    enabled: true,
    fetchCredentials: () => adminApi.getLivekitToken(item.interview_id),
  });
  const candidate = live.remote.find((p) => p.identity.startsWith('candidate')) ?? live.remote[0];
  const showing = live.status === 'connected' && candidate;
  const [statusText, statusColor, dotColor] = showing
    ? ['Live', 'text-success-text', 'bg-success']
    : live.status === 'connected'
      ? ['Waiting for video', 'text-ink-soft', 'bg-line']
      : STATUS_TEXT[live.status] ?? STATUS_TEXT.connecting;

  return (
    <li className="rounded-card border border-line bg-surface p-2">
      {showing ? (
        <VideoTile participant={candidate} showName={false} />
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-canvas p-3 text-center text-sm text-ink-soft">
          <VideoOff className="h-6 w-6" aria-hidden="true" />
          <span>{live.status === 'error' ? live.error : statusText}</span>
          {(live.status === 'error' || live.status === 'ended') && (
            <button type="button" className="text-primary underline" onClick={live.retry}>Try again</button>
          )}
        </div>
      )}
      <div className="mt-2 flex items-start justify-between gap-2 px-1 pb-1">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink" title={name}>{name}</p>
          <p className="truncate text-xs text-ink-soft" title={job}>{job}</p>
          <p className={`mt-0.5 flex items-center gap-1.5 text-xs ${statusColor}`} role="status">
            <span className={`h-2 w-2 rounded-full ${dotColor}`} aria-hidden="true" />
            {statusText}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${name}'s interview`}
          title="Open with sound and details"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-500 bg-surface text-ink hover:bg-canvas"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export default function LiveGrid({ query, candidateName, jobTitle, onOpen }) {
  const [page, setPage] = useState(0);
  const rows = Array.isArray(query.data) ? query.data : [];
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));

  // Interviews finish while the page is open, so keep the page number inside the list.
  useEffect(() => {
    if (page > pages - 1) setPage(pages - 1);
  }, [page, pages]);

  if (query.isPending) return <BlockSkeleton rows={3} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (!rows.length) {
    return (
      <div className="rounded-card border border-line bg-surface">
        <EmptyState
          title="No interviews in progress"
          message="Candidates appear here as soon as they start. This list refreshes every 10 seconds."
        />
      </div>
    );
  }

  const start = Math.min(page, pages - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft" aria-live="polite">
        {rows.length} {rows.length === 1 ? 'interview' : 'interviews'} in progress
        {pages > 1 ? `, showing ${start + 1} to ${start + visible.length}` : ''}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {visible.map((item) => (
          <GridTile
            key={item.interview_id}
            item={item}
            name={candidateName(item.candidate_id)}
            job={jobTitle(item.job_id)}
            onOpen={() => onOpen(item.interview_id)}
          />
        ))}
      </ul>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-ink-soft">Page {page + 1} of {pages}</span>
          <Button variant="secondary" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}