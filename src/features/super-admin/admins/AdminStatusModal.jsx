import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useSetAdminStatus } from '@/api/super-admin.hooks';
import { Modal } from '../components/ui';

function StatusForm({ admin, onClose, onSaved }) {
  const deactivating = admin.status === 'ACTIVE';
  const nextStatus = deactivating ? 'INACTIVE' : 'ACTIVE';
  const [serverError, setServerError] = useState(null);
  const mutation = useSetAdminStatus();

  const onConfirm = async () => {
    setServerError(null);
    try {
      // PATCH /users/{id}/status
      await mutation.mutateAsync({ userId: admin.id, status: nextStatus });
      onSaved(`${admin.full_name} was ${deactivating ? 'deactivated' : 'activated'}`);
    } catch (err) {
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {serverError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant={deactivating ? 'destructive' : 'primary'}
          loading={mutation.isPending}
          onClick={onConfirm}
        >
          {deactivating ? 'Deactivate' : 'Activate'}
        </Button>
      </div>
    </div>
  );
}

export default function AdminStatusModal({ admin, onClose, onSaved }) {
  const deactivating = admin?.status === 'ACTIVE';
  return (
    <Modal
      open={Boolean(admin)}
      onClose={onClose}
      title={deactivating ? 'Deactivate admin' : 'Activate admin'}
      description={
        admin
          ? deactivating
            ? `${admin.full_name} will no longer be able to sign in.`
            : `${admin.full_name} will be able to sign in again.`
          : undefined
      }
    >
      {admin && <StatusForm admin={admin} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}
