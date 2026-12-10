import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { apiErrorMessage, paginate } from '@/api/master.api';
import { useCompanies, useCreateCompany, useSetCompanyStatus, useUpdateCompany } from '@/api/masteradmin.hooks';
import { formatDate } from '@/utils/formatters';
import { Modal, Page, PageHeader, Pagination, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FilterPills, FormError, LINK_BTN } from '../components/Shared.jsx';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

export default function CompaniesPage() {
  const [tab, setTab] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null = closed, {} = create, company = edit
  const [statusTarget, setStatusTarget] = useState(null);

  const debouncedSearch = useDebouncedValue(search).trim().toLowerCase();
  const query = useCompanies();

  // GET /companies/ has no filters or pagination, so both happen here.
  const filtered = (query.data?.data ?? []).filter(
    (c) =>
      (!tab || c.status === tab) &&
      (!debouncedSearch ||
        c.company_name?.toLowerCase().includes(debouncedSearch) ||
        c.email?.toLowerCase().includes(debouncedSearch))
  );
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  const hasFilters = Boolean(tab || search);
  const reset = () => {
    setTab('');
    setSearch('');
    setPage(1);
  };

  return (
    <Page>
      <PageHeader
        title="Company Management"
        subtitle="Manage platform companies, their contact details and status."
        action={<Button onClick={() => setEditing({})}>Add Company</Button>}
      />

      <div className="mt-6">
        <FilterPills
          label="Company status"
          options={TABS}
          value={tab}
          onChange={(v) => {
            setTab(v);
            setPage(1);
          }}
        />
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Company name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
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
          <EmptyState title="No companies found" message={hasFilters ? 'Try changing the filters or search term.' : 'Add your first company to get started.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Contact</th>
                    <th scope="col" className={TH}>Address</th>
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
                        <p className="font-medium text-ink">{row.company_name}</p>
                        <p className="text-xs text-ink-soft">ID {row.id}</p>
                      </td>
                      <td className={TD}>
                        <p className="text-sm text-ink">{row.email ?? '—'}</p>
                        {row.phone && <p className="text-xs text-ink-soft">{row.phone}</p>}
                      </td>
                      <td className={TD}>{row.address ?? <span className="text-ink-soft">—</span>}</td>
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
        title={editing?.id ? 'Edit company' : 'Add company'}
        size="lg"
      >
        {editing && <CompanyForm key={editing.id ?? 'new'} company={editing} onDone={() => setEditing(null)} />}
      </Modal>

      <Modal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={statusTarget?.status === 'ACTIVE' ? 'Deactivate company' : 'Activate company'}
      >
        {statusTarget && <StatusForm key={statusTarget.id} company={statusTarget} onDone={() => setStatusTarget(null)} />}
      </Modal>
    </Page>
  );
}

function CompanyForm({ company, onDone }) {
  const isEdit = Boolean(company.id);
  const [form, setForm] = useState({
    company_name: company.company_name ?? '',
    email: company.email ?? '',
    phone: company.phone ?? '',
    address: company.address ?? '',
  });
  const [error, setError] = useState(null);
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const saving = create.isPending || update.isPending;

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    // Optional fields are left out when empty; the backend rejects "" for email.
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    try {
      if (isEdit) await update.mutateAsync({ companyId: company.id, ...body });
      else await create.mutateAsync(body);
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Company name" value={form.company_name} onChange={set('company_name')} required minLength={2} maxLength={150} disabled={saving} />
        <Input label="Contact email" type="email" value={form.email} onChange={set('email')} disabled={saving} />
        <Input label="Phone" type="tel" value={form.phone} onChange={set('phone')} maxLength={20} disabled={saving} />
        <Input label="Address" value={form.address} onChange={set('address')} disabled={saving} />
      </div>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add company'}
        </Button>
      </div>
    </form>
  );
}

function StatusForm({ company, onDone }) {
  const [error, setError] = useState(null);
  const setStatus = useSetCompanyStatus();
  const next = company.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  const onConfirm = async () => {
    setError(null);
    try {
      await setStatus.mutateAsync({ companyId: company.id, status: next });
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
          ? `${company.company_name} will be blocked from creating users, jobs, candidates, interviews, subscriptions and credit operations. Its users are not deactivated, and existing data stays readable.`
          : `${company.company_name} will be able to create users, jobs, interviews and subscriptions again.`}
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