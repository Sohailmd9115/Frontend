import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useDeleteJob } from '@/api/super-admin.hooks';
import { Modal } from '../components/ui';

function DeleteForm({ job, onClose, onDeleted }) {
  const [error, setError] = useState(null);
  const mutation = useDeleteJob();

  const onConfirm = async () => {
    setError(null);
    try {
      await mutation.mutateAsync(job.id);
      onDeleted(`“${job.title}” was deleted`);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" variant="destructive" loading={mutation.isPending} onClick={onConfirm}>
          Delete job
        </Button>
      </div>
    </div>
  );
}

// Hard delete: the backend also removes the job's candidates, interviews, responses and AI evaluations.
export default function JobDeleteModal({ job, onClose, onDeleted }) {
  return (
    <Modal
      open={Boolean(job)}
      onClose={onClose}
      title="Delete job?"
      description={
        job
          ? `“${job.title}” will be permanently deleted along with its candidates, interviews, responses and AI evaluations. This cannot be undone.`
          : undefined
      }
    >
      {job && <DeleteForm job={job} onClose={onClose} onDeleted={onDeleted} />}
    </Modal>
  );
}