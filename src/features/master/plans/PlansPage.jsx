import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { apiErrorMessage, paginate } from '@/api/master.api';
import { useCreatePlan, usePlans, useUpdatePlan } from '@/api/masteradmin.hooks';
import { formatCurrency, formatNumber, titleCase } from '@/utils/formatters';
import { Modal, Page, PageHeader, Pagination, Select, StatusBadge, Textarea, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FormError, LINK_BTN } from '../components/Shared.jsx';

const PAGE_SIZE = 10;

// features is a free-form object; this page treats it as a set of enabled flags.
const enabledFeatures = (features) =>
  Object.entries(features ?? {})
    .filter(([, v]) => v)
    .map(([k]) => k);

export default function PlansPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null = closed, {} = create, plan = edit

  const query = usePlans();
  const term = useDebouncedValue(search).trim().toLowerCase();

  // GET /subscriptions/plans has no filters or pagination (inactive plans included).
  const filtered = (query.data?.data ?? []).filter(
    (p) => !term || p.name?.toLowerCase().includes(term) || p.code?.toLowerCase().includes(term)
  );
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  return (
    <Page>
      <PageHeader
        title="Plan Management"
        subtitle="Manage subscription plans, pricing and credits."
        action={<Button onClick={() => setEditing({})}>Create Plan</Button>}
      />

      <div className="mt-6 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Plan name or code"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No plans found" message={search ? 'Try a different search term.' : 'Create a plan so companies can subscribe.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Plan</th>
                    <th scope="col" className={TH}>Code</th>
                    <th scope="col" className={TH}>Price</th>
                    <th scope="col" className={TH}>Credits / cycle</th>
                    <th scope="col" className={TH}>Limits</th>
                    <th scope="col" className={TH}>Features</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.name}</p>
                        {row.description && <p className="line-clamp-1 text-xs text-ink-soft">{row.description}</p>}
                      </td>
                      <td className={TD}>
                        <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">{row.code}</code>
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>
                        {formatCurrency(row.price, 'INR')} / {row.billing_interval === 'YEARLY' ? 'year' : 'month'}
                      </td>
                      <td className={TD}>{formatNumber(row.credits_per_cycle)}</td>
                      <td className={`${TD} whitespace-nowrap text-xs`}>
                        <p>Users: {row.max_users ?? '—'}</p>
                        <p>Jobs: {row.max_jobs ?? '—'}</p>
                      </td>
                      <td className={TD}>
                        <div className="flex flex-wrap gap-1">
                          {enabledFeatures(row.features).map((key) => (
                            <span key={key} className="rounded-full bg-success-bg px-2 py-0.5 text-xs text-success-text">
                              {titleCase(key)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.is_active ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className={`${TD} text-right`}>
                        <button type="button" className={LINK_BTN} onClick={() => setEditing(row)}>
                          Edit
                        </button>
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
        title={editing?.id ? 'Edit plan' : 'Create plan'}
        description="Max users and max jobs are stored for reference; the backend does not enforce them."
        size="lg"
      >
        {editing && <PlanForm key={editing.id ?? 'new'} plan={editing} onDone={() => setEditing(null)} />}
      </Modal>
    </Page>
  );
}

function PlanForm({ plan, onDone }) {
  const isEdit = Boolean(plan.id);
  const [form, setForm] = useState({
    code: plan.code ?? '',
    name: plan.name ?? '',
    description: plan.description ?? '',
    price: plan.price != null ? String(plan.price) : '',
    billing_interval: plan.billing_interval ?? 'MONTHLY',
    credits_per_cycle: plan.credits_per_cycle != null ? String(plan.credits_per_cycle) : '0',
    max_users: plan.max_users != null ? String(plan.max_users) : '',
    max_jobs: plan.max_jobs != null ? String(plan.max_jobs) : '',
    features: enabledFeatures(plan.features).join(', '),
    is_active: plan.is_active ?? true,
  });
  const [error, setError] = useState(null);
  const create = useCreatePlan();
  const update = useUpdatePlan();
  const saving = create.isPending || update.isPending;

  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const body = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: Number(form.price),
      billing_interval: form.billing_interval,
      credits_per_cycle: Number(form.credits_per_cycle || 0),
      max_users: form.max_users ? Number(form.max_users) : undefined,
      max_jobs: form.max_jobs ? Number(form.max_jobs) : undefined,
      // Comma-separated keys -> { key: true }. On update this replaces the whole object.
      features: Object.fromEntries(
        form.features
          .split(',')
          .map((f) => f.trim().toLowerCase().replace(/\s+/g, '_'))
          .filter(Boolean)
          .map((f) => [f, true])
      ),
    };
    try {
      if (isEdit) await update.mutateAsync({ planId: plan.id, ...body, is_active: form.is_active });
      else await create.mutateAsync({ code: form.code.trim().toUpperCase(), ...body });
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Plan code"
          value={form.code}
          onChange={set('code')}
          required
          minLength={2}
          maxLength={50}
          placeholder="GROWTH_MONTHLY"
          helper={isEdit ? 'The code cannot be changed.' : 'Unique, cannot be changed later.'}
          disabled={saving || isEdit}
        />
        <Input label="Plan name" value={form.name} onChange={set('name')} required minLength={2} maxLength={100} disabled={saving} />
        <Input label="Price (INR)" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required disabled={saving} />
        <Select label="Billing interval" value={form.billing_interval} onChange={set('billing_interval')} disabled={saving}>
          <option value="MONTHLY">Monthly (30 days)</option>
          <option value="YEARLY">Yearly (365 days)</option>
        </Select>
        <Input
          label="Credits per cycle"
          type="number"
          min="0"
          value={form.credits_per_cycle}
          onChange={set('credits_per_cycle')}
          helper="Granted when a payment is verified."
          disabled={saving}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Max users" type="number" min="1" value={form.max_users} onChange={set('max_users')} disabled={saving} />
          <Input label="Max jobs" type="number" min="1" value={form.max_jobs} onChange={set('max_jobs')} disabled={saving} />
        </div>
        <div className="sm:col-span-2">
          <Textarea label="Description" value={form.description} onChange={set('description')} rows={2} disabled={saving} />
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Features (comma-separated)"
            value={form.features}
            onChange={set('features')}
            placeholder="ai_screening, bulk_upload"
            helper="Stored for display only; the backend does not interpret them."
            disabled={saving}
          />
        </div>
        {isEdit && (
          <label className="flex items-center gap-2 text-sm text-ink sm:col-span-2">
            <input type="checkbox" checked={form.is_active} onChange={set('is_active')} disabled={saving} className="h-4 w-4" />
            Active (inactive plans cannot be subscribed to)
          </label>
        )}
      </div>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create plan'}
        </Button>
      </div>
    </form>
  );
}