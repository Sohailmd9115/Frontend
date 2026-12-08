import Button from '@/components/ui/Button';
import { useJob } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { DetailList, Modal, StatusBadge } from '../components/ui';
import { QueryBoundary } from '../components/feedback';

const FIELDS = ['department', 'location', 'employment_type', 'experience_level'];

// Read-only view of one job (GET /jobs/{job_id}).
export default function JobDetailModal({ jobId, onClose, onEdit }) {
  const query = useJob(jobId);

  return (
    <Modal open={Boolean(jobId)} onClose={onClose} title="Job details" size="lg">
      {jobId && (
        <QueryBoundary query={query}>
          {(job) => (
            <div className="space-y-5 text-sm text-ink">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold">{job.title}</h3>
                <StatusBadge status={job.status} />
              </div>

              <DetailList
                items={FIELDS.map((key) => ({ label: titleCase(key), value: job[key] || '—' }))}
              />

              {['description', 'requirements'].map((key) => (
                <div key={key}>
                  <h4 className="font-medium">{titleCase(key)}</h4>
                  <p className="mt-1 whitespace-pre-wrap text-ink-soft">{job[key] || '—'}</p>
                </div>
              ))}

              <div>
                <h4 className="font-medium">Interview questions</h4>
                {job.questions?.length ? (
                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                    {job.questions.map((q, i) => (
                      <li key={i}>
                        {q.question} <span className="text-ink-soft">(max {q.max_score})</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-1 text-ink-soft">No questions added.</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button type="button" onClick={() => onEdit(job)}>
                  Edit job
                </Button>
              </div>
            </div>
          )}
        </QueryBoundary>
      )}
    </Modal>
  );
}