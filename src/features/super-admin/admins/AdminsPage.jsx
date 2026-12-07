import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useAdmins } from '@/api/super-admin.hooks';
import { USER_STATUS } from '@/utils/constants';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { EmptyState, ErrorState, NoticeBanner, BlockSkeleton, useNotice } from '../components/feedback';
import AdminFormModal from './AdminFormModal';
import AdminStatusModal from './AdminStatusModal';
import AdminDetailModal from './AdminDetailModal';

const PAGE_SIZE = 10;
const ACTION = 'text-sm font-medium hover:underline';

export default function AdminsPage() { 
  
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [notice, showNotice] = useNotice();

  // Modals: create/edit form, status change, read-only details.
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [viewingId, setViewingId] = useState(null);

  const debouncedSearch = useDebouncedValue(search);
  const query = useAdmins({ search: debouncedSearch, status, page, page_size: PAGE_SIZE });
  const admins = query.data?.data ?? [];
  const meta = query.data?.meta;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (admin) => {
    setViewingId(null);
    setEditing(admin);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saved = (message) => {
    setFormOpen(false);
    setStatusTarget(null);
    showNotice(message);
  };

  return (
    <Page>
      <PageHeader
        title="Admin / Recruiter management"
        subtitle="Create and manage the admins who run interviews for your company."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add admin
          </Button>
        }
      />

      <NoticeBanner notice={notice} />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Search"
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {USER_STATUS.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : admins.length === 0 ? (
          <EmptyState
            title="No admins found"
            message={
              debouncedSearch || status
                ? 'Try a different search or status filter.'
                : 'Add your first admin to get started.'
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Admin</th>
                    <th scope="col" className={TH}>Responsibilities</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={`${TH} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {admins.map((admin) => (
                    <tr key={admin.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{admin.full_name}</p>
                        <p className="text-xs text-ink-soft">{admin.email}</p>
                      </td>
                      <td className={TD}>
                        {admin.responsibilities?.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {admin.responsibilities.map((r) => (
                              <span
                                key={r}
                                className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary"
                              >
                                {titleCase(r)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={admin.status} />
                      </td>
                      <td className={`${TD} text-right`}>
                        <div className="flex items-center justify-end gap-4">
                          <button type="button" onClick={() => setViewingId(admin.id)} className={`${ACTION} text-primary`}>
                            View
                          </button>
                          <button type="button" onClick={() => openEdit(admin)} className={`${ACTION} text-primary`}>
                            Edit
                          </button>
                          {admin.status === 'ACTIVE' && (
                            <button type="button" onClick={() => setStatusTarget(admin)} className={`${ACTION} text-error-text`}>
                              Deactivate
                            </button>
                          )}
                          {(admin.status === 'INACTIVE' || admin.status === 'LOCKED') && (
                            <button type="button" onClick={() => setStatusTarget(admin)} className={`${ACTION} text-success-text`}>
                              Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <AdminFormModal open={formOpen} admin={editing} onClose={closeForm} onSaved={saved} />
      <AdminStatusModal admin={statusTarget} onClose={() => setStatusTarget(null)} onSaved={saved} />
      <AdminDetailModal userId={viewingId} onClose={() => setViewingId(null)} onEdit={openEdit} />
    </Page>
  );
}