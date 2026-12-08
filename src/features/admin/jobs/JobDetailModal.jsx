import Button from '@/components/ui/Button';
import { useJob } from '@/api/admin.hooks';
import { titleCase } from '@/utils/formatters';
import { DetailList } from '../../super-admin/components/ui';
import { QueryBoundary } from '../../super-admin/components/feedback';
import Modal from './Modal';

export default function JobDetailModal({ jobId, onClose, onEdit }) {
  const query = useJob(jobId);
  // QueryBoundary expects { data: { data } }.
  const wrapped = { ...query, data: { data: query.data } };

  return (
    <Modal title="Job details" onClose={onClose}>
      <QueryBoundary query={wrapped}>
        {(job) => (
          <div className="space-y-4 text-sm text-ink">
            <h3 className="text-base font-semibold">{job.title}</h3>
            <DetailList
              items={['department', 'location', 'employment_type', 'experience_level', 'status'].map(
                (key) => ({ label: titleCase(key), value: job[key] || '—' })
              )}
            />
            {['description', 'requirements'].map((key) => (
              <div key={key}>
                <h4 className="font-medium">{titleCase(key)}</h4>
                <p className="whitespace-pre-wrap text-ink-soft">{job[key] || '—'}</p>
              </div>
            ))}
            <h4 className="font-medium">Interview questions</h4>
            <ol className="list-decimal space-y-1 pl-5">
              {(job.questions ?? []).map((q, i) => (
                <li key={i}>{q.question} (max {q.max_score})</li>
              ))}
            </ol>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={onClose}>Close</Button>
              <Button onClick={() => onEdit(job)}>Edit job</Button>
            </div>
          </div>
        )}
      </QueryBoundary>
    </Modal>
  );
}
