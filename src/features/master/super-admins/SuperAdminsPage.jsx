import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useUsers, useCreateUser, useUpdateUser } from '@/api/masteradmin.hooks';
import { USER_STATUS, ROLES } from '@/utils/constants';
import { formatDate, titleCase } from '@/utils/formatters';
import {
  Modal,
  Page,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  TD,
  TH,
} from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Invited', value: 'INVITED' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Locked', value: 'LOCKED' },
];

const ROLE_FILTERS = [
  { label: 'All Roles', value: '' },
  { label: 'Super Admin', value: ROLES.SUPER_ADMIN },
  { label: 'Admin', value: ROLES.ADMIN },
];

// TODO: replace with a companies API hook.
const COMPANY_OPTIONS = [
  { id: 'cmp_1001', name: 'Technova Solutions' },
  { id: 'cmp_1002', name: 'Apex Digital' },
  { id: 'cmp_1003', name: 'Nexus Innovations' },
  { id: 'cmp_1004', name: 'Quantum Systems' },
];

const companyName = (id) => COMPANY_OPTIONS.find((c) => c.id === id)?.name ?? id;

const EMPTY_FILTERS = { search: '', company_id: '' };

export default function SuperAdminsPage() {
  const [tab, setTab] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = useUsers({
    status: tab,
    role: roleFilter,
    company_id: filters.company_id,
    search: debouncedSearch,
    page,
    page_size: PAGE_SIZE,
  });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean) || tab || roleFilter;
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setTab('');
    setRoleFilter('');
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (data) => {
    try {
      if (editingUser) {
        await updateUser.mutateAsync({ userId: editingUser.id, ...data });
      } else {
        await createUser.mutateAsync(data);
      }
      closeModal();
    } catch (error) {
      // Keep the modal open so the user can retry.
      console.error('Failed to save user:', error);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Super Admin Management"
        subtitle="Manage Super Admin and Admin accounts across all companies."
        action={
          <Button variant="primary" onClick={openCreateModal}>
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add User
            </span>
          </Button>
        }
      />

      <div role="group" aria-label="User status" className="mt-6 flex flex-wrap gap-2">
        {TABS.map(({ label, value }) => {
          const active = tab === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTab(value);
                setPage(1);
              }}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary text-white'
                  : 'border border-line bg-surface text-ink hover:bg-canvas'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="User role" className="mt-2 flex flex-wrap gap-2">
        {ROLE_FILTERS.map(({ label, value }) => {
          const active = roleFilter === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setRoleFilter(value);
                setPage(1);
              }}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
                active
                  ? 'bg-secondary text-white'
                  : 'border border-line bg-surface text-ink hover:bg-canvas'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Name or email"
          value={filters.search}
          onChange={setFilter('search')}
        />
        <Select label="Company" value={filters.company_id} onChange={setFilter('company_id')}>
          <option value="">All companies</option>
          {COMPANY_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button variant="secondary" onClick={reset}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No users found" message="Try changing the filters or search term." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>User</th>
                    <th scope="col" className={TH}>Role</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Responsibilities</th>
                    <th scope="col" className={TH}>Created</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.full_name}</p>
                        <p className="text-xs text-ink-soft">{row.email}</p>
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.role} />
                      </td>
                      <td className={TD}>
                        {row.company_id ? (
                          <p className="text-sm text-ink">{companyName(row.company_id)}</p>
                        ) : (
                          <p className="text-sm text-ink-soft">Platform-wide</p>
                        )}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>
                        {row.responsibilities?.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {row.responsibilities.map((r) => (
                              <span
                                key={r}
                                className="inline-flex items-center rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary"
                              >
                                {titleCase(r)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-ink-soft">—</span>
                        )}
                      </td>
                      <td className={TD}>{formatDate(row.created_at)}</td>
                      <td className={`${TD} text-right`}>
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/master/users/${row.id}`}
                            className="text-sm font-medium text-primary hover:underline"
                          >
                            View
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
                            Edit
                          </Button>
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

      {/* Create/Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingUser ? 'Edit User' : 'Create User'}
        description={
          editingUser
            ? `Update details for ${editingUser.full_name}`
            : 'Create a new Super Admin or Admin account'
        }
        size="lg"
      >
        <UserForm
          key={editingUser?.id ?? 'new'}
          user={editingUser}
          onSubmit={handleSubmit}
          onClose={closeModal}
          isLoading={createUser.isPending || updateUser.isPending}
        />
      </Modal>
    </Page>
  );
}

function UserForm({ user, onSubmit, onClose, isLoading }) {
  const [formData, setFormData] = useState(() => ({
    full_name: user?.full_name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    role: user?.role ?? ROLES.ADMIN,
    company_id: user?.company_id ?? '',
    status: user?.status ?? 'INVITED',
  }));
  // Kept as raw text so typing commas and spaces isn't swallowed; parsed on submit.
  const [responsibilitiesText, setResponsibilitiesText] = useState(() =>
    (user?.responsibilities ?? []).join(', '),
  );
  const [password, setPassword] = useState('');

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      responsibilities: responsibilitiesText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    };
    if (!user && password) {
      data.password = password;
    }
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          type="text"
          value={formData.full_name}
          onChange={handleChange('full_name')}
          required
          disabled={isLoading}
        />

        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={handleChange('email')}
          required
          disabled={isLoading || !!user} // Email cannot be changed when editing
        />

        <Input
          label="Phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange('phone')}
          placeholder="+91-XXXXXXXXXX"
          disabled={isLoading}
        />

        {!user && (
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            placeholder="Min 8 characters"
            disabled={isLoading}
          />
        )}

        <Select
          label="Role"
          value={formData.role}
          onChange={handleChange('role')}
          disabled={isLoading || user?.role === 'MASTER_ADMIN'}
        >
          <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
          <option value={ROLES.ADMIN}>Admin</option>
        </Select>

        <Select
          label="Company"
          value={formData.company_id}
          onChange={handleChange('company_id')}
          required
          disabled={isLoading}
        >
          <option value="">Select company</option>
          {COMPANY_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <div className="sm:col-span-2">
          <Input
            label="Responsibilities (comma-separated)"
            type="text"
            value={responsibilitiesText}
            onChange={(e) => setResponsibilitiesText(e.target.value)}
            placeholder="e.g., PYTHON_DEVELOPER, BACKEND_DEVELOPER"
            disabled={isLoading}
          />
          <p className="mt-1.5 text-xs text-ink-soft">These are used for assignment and filtering.</p>
        </div>

        {user && (
          <Select
            label="Status"
            value={formData.status}
            onChange={handleChange('status')}
            disabled={isLoading}
          >
            {USER_STATUS.map((s) => (
              <option key={s} value={s}>
                {titleCase(s)}
              </option>
            ))}
          </Select>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? 'Saving...' : user ? 'Update User' : 'Create User'}
        </Button>
      </div>
    </form>
  );
}