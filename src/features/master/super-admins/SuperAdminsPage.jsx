import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { apiErrorMessage, paginate } from '@/api/master.api';
import { useCompanyNames, useCreateUser, useSetUserStatus, useUpdateUser, useUsers } from '@/api/masteradmin.hooks';
import { ROLES } from '@/utils/constants';
import { formatDate, titleCase } from '@/utils/formatters';
import { Modal, Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FilterPills, FormError, LINK_BTN } from '../components/Shared.jsx';

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

const ROLE_TABS = [
  { label: 'All roles', value: '' },
  { label: 'Super Admin', value: ROLES.SUPER_ADMIN },
  { label: 'Admin', value: ROLES.ADMIN },
];

const EMPTY_FILTERS = { status: '', role: '', company_id: '', search: '' };

export default function SuperAdminsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null = closed, {} = create, user = edit
  const [statusTarget, setStatusTarget] = useState(null);

  const query = useUsers();
  const { companies, nameOf } = useCompanyNames();
  const search = useDebouncedValue(filters.search).trim().toLowerCase();

  // GET /users/ returns every user with no filters, so filter and page here.
  // Master Admin accounts are left out: they are created by CLI and not managed on this page.
  const filtered = (query.data?.data ?? []).filter(
    (u) =>
      u.role !== ROLES.MASTER_ADMIN &&
      (!filters.status || u.status === filters.status) &&
      (!filters.role || u.role === filters.role) &&
      (!filters.company_id || String(u.company_id) === filters.company_id) &&
      (!search || u.full_name?.toLowerCase().includes(search) || u.email?.toLowerCase().includes(search))
  );
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader
        title="Super Admin Management"
        subtitle="Manage Super Admin and Admin accounts across all companies."
        action={<Button onClick={() => setEditing({})}>Add User</Button>}
      />

      <div className="mt-6 space-y-2">
        <FilterPills label="User status" options={STATUS_TABS} value={filters.status} onChange={(v) => setFilter('status', v)} />
        <FilterPills label="User role" options={ROLE_TABS} value={filters.role} onChange={(v) => setFilter('role', v)} />
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Name or email"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
        />
        <Select label="Company" value={filters.company_id} onChange={(e) => setFilter('company_id', e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setPage(1);
              }}
            >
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
          <EmptyState title="No users found" message={hasFilters ? 'Try changing the filters or search term.' : 'Add a Super Admin to get a company started.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>User</th>
                    <th scope="col" className={TH}>Role</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Status</th>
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
                      <td className={TD}>{titleCase(row.role)}</td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>{formatDate(row.created_at)}</td>
                      <td className={`${TD} text-right`}>
                        <div className="flex items-center justify-end gap-4">
                          <button type="button" className={LINK_BTN} onClick={() => setEditing(row)}>
                            Edit
                          </button>
                          <button type="button" className={LINK_BTN} onClick={() => setStatusTarget(row)}>
                            {row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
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

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit user' : 'Add user'}
        description={editing?.id ? `Update details for ${editing.full_name}` : 'Create a Super Admin or Admin account'}
        size="lg"
      >
        {editing && (
          <UserForm
            key={editing.id ?? 'new'}
            user={editing}
            companies={companies.filter((c) => c.status === 'ACTIVE')}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={statusTarget?.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}
      >
        {statusTarget && <UserStatusForm key={statusTarget.id} user={statusTarget} onDone={() => setStatusTarget(null)} />}
      </Modal>
    </Page>
  );
}

function UserForm({ user, companies, onDone }) {
  const isEdit = Boolean(user.id);
  const [form, setForm] = useState({
    full_name: user.full_name ?? '',
    email: user.email ?? '',
    password: '',
    confirm_password: '',
    role: ROLES.SUPER_ADMIN,
    company_id: '',
  });
  const [error, setError] = useState(null);
  const create = useCreateUser();
  const update = useUpdateUser();
  const saving = create.isPending || update.isPending;

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  // Only flag a mismatch once the user has started typing in the confirm field.
  const passwordMismatch = !isEdit && form.confirm_password !== '' && form.password !== form.confirm_password;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!isEdit && form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    try {
      if (isEdit) {
        // PUT /users/{id} only accepts full_name and email.
        await update.mutateAsync({ userId: user.id, full_name: form.full_name.trim(), email: form.email.trim() });
      } else {
        await create.mutateAsync({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          company_id: form.company_id,
        });
      }
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" value={form.full_name} onChange={set('full_name')} required minLength={2} maxLength={150} disabled={saving} />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={set('email')}
          required
          helper="Login is case-sensitive, so use the exact email the user will sign in with."
          disabled={saving}
        />
        {!isEdit && (
          <>
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={set('password')}
              required
              minLength={8}
              helper="At least 8 characters. Share it with the user; there is no invite email."
              disabled={saving}
            />
            <Input
              label="Confirm password"
              type="password"
              value={form.confirm_password}
              onChange={set('confirm_password')}
              required
              minLength={8}
              error={passwordMismatch ? 'Passwords do not match.' : undefined}
              disabled={saving}
            />
            <Select label="Role" value={form.role} onChange={set('role')} disabled={saving}>
              <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
              <option value={ROLES.ADMIN}>Admin</option>
            </Select>
            <Select label="Company" value={form.company_id} onChange={set('company_id')} required disabled={saving}>
              <option value="">Select company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name}
                </option>
              ))}
            </Select>
          </>
        )}
      </div>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  );
}

function UserStatusForm({ user, onDone }) {
  const [error, setError] = useState(null);
  const setStatus = useSetUserStatus();
  const next = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  const onConfirm = async () => {
    setError(null);
    try {
      await setStatus.mutateAsync({ userId: user.id, status: next });
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <FormError message={error} />
      <p className="text-sm text-ink">
        {next === 'INACTIVE'
          ? `${user.full_name} will no longer be able to sign in or use the API.`
          : `${user.full_name} will be able to sign in again.`}
      </p>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onDone} disabled={setStatus.isPending}>
          Cancel
        </Button>
        <Button variant={next === 'INACTIVE' ? 'destructive' : 'primary'} onClick={onConfirm} disabled={setStatus.isPending}>
          {setStatus.isPending ? 'Updating...' : next === 'INACTIVE' ? 'Deactivate' : 'Activate'}
        </Button>
      </div>
    </div>
  );
}