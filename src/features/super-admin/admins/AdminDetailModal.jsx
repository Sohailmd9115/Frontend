import Button from '@/components/ui/Button';
import { useAdmin } from '@/api/super-admin.hooks';
import { formatDateTime, titleCase } from '@/utils/formatters';
import { DetailList, Modal, StatusBadge } from '../components/ui';
import { QueryBoundary } from '../components/feedback';

export default function AdminDetailModal({ userId, onClose, onEdit }) {
  const query = useAdmin(userId);

  return (
    <Modal open={Boolean(userId)} onClose={onClose} title="Admin details">
      <QueryBoundary query={query}>
        {(admin) => (
          <>
            <DetailList
              items={[
                { label: 'Full name', value: admin.full_name },
                { label: 'Email', value: admin.email },
                { label: 'Role', value: titleCase(admin.role) },
                { label: 'Status', value: <StatusBadge status={admin.status} /> },
                { label: 'Created', value: formatDateTime(admin.created_at) },
                { label: 'Last updated', value: formatDateTime(admin.updated_at) },
                { label: 'Admin ID', value: admin.id },
              ]}
            />
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button onClick={() => onEdit(admin)}>Edit admin</Button>
            </div>
          </>
        )}
      </QueryBoundary>
    </Modal>
  );
}