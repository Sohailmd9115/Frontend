import { useState } from 'react';
import { Play } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useInterviewRecordings, useRecordingPlayback } from '@/api/admin.hooks';
import { titleCase } from '@/utils/formatters';
import { formatUtcDateTime } from './time';
import { StatusBadge } from './ui';

const size = (bytes) => (bytes == null ? null : bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const length = (s) => (s == null ? null : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

// Recordings of one interview (GET /monitoring/interviews/{id}/recordings). The playback link is
// requested when Play is pressed because it is a temporary, signed URL.
export default function InterviewRecordings({ interviewId }) {
  const list = useInterviewRecordings(interviewId);
  const playback = useRecordingPlayback();
  const [playing, setPlaying] = useState(null); // { id, url }
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState('');

  const play = (recording) => {
    setError('');
    setLoadingId(recording.id);
    playback.mutate(
      { interviewId, recordingId: recording.id },
      {
        onSuccess: ({ url }) => setPlaying({ id: recording.id, url }),
        onError: () => setError('Could not load the recording. Try again.'),
        onSettled: () => setLoadingId(null),
      }
    );
  };

  if (list.isPending) return <p className="text-sm text-ink-soft">Loading recordings…</p>;
  if (list.isError) return <p className="text-sm text-error-text">Could not load recordings.</p>;
  const recordings = Array.isArray(list.data) ? list.data : [];
  if (!recordings.length) return <p className="text-sm text-ink-soft">No recording for this interview.</p>;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">Recordings</p>
      {recordings.map((r, index) => (
        <div key={r.id} className="rounded-lg border border-line p-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium text-ink">{recordings.length > 1 ? `Part ${index + 1}` : 'Recording'}</span>
            <StatusBadge status={r.status} />
            <span className="text-ink-soft">
              {[length(r.duration_seconds), size(r.file_size_bytes), r.content_type && titleCase(r.content_type.split('/')[1])]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <span className="ml-auto text-xs text-ink-soft">{formatUtcDateTime(r.uploaded_at ?? r.created_at)}</span>
            {r.status === 'COMPLETED' && (
              <Button variant="secondary" loading={loadingId === r.id} onClick={() => play(r)}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Play
              </Button>
            )}
          </div>
          {playing?.id === r.id && (
            <video src={playing.url} controls autoPlay className="mt-3 w-full rounded-lg bg-black" aria-label={`Interview recording ${index + 1}`} />
          )}
        </div>
      ))}
      {error && <p role="alert" className="text-sm text-error-text">{error}</p>}
    </div>
  );
}