import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { usePlans, useCreatePlan, useUpdatePlan } from '@/api/masteradmin.hooks';
import { formatCurrencyMinor, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH ,  Modal } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';

const PAGE_SIZE = 10;

const EMPTY_FILTERS = { search: '' };

export default function PlansPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = usePlans({
    search: debouncedSearch,
    page,
    page_size: PAGE_SIZE,
  });
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingPlan(null);
    setModalOpen(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingPlan(null);
  };

  const handleSubmit = async (data) => {
    try {
      if (editingPlan) {
        await updatePlan.mutateAsync({ planId: editingPlan.id, ...data });
      } else {
        await createPlan.mutateAsync(data);
      }
      closeModal();
    } catch (error) {
      console.error('Failed to save plan:', error);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Plan Management"
        subtitle="Manage subscription plans, pricing, and entitlements."
        action={
          <Button variant="primary" onClick={openCreateModal}>
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Create Plan
            </span>
          </Button>
        }
      />

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Plan name or code"
          value={filters.search}
          onChange={setFilter('search')}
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
          <EmptyState title="No plans found" message="Try changing the search term or create a new plan." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Plan</th>
                    <th scope="col" className={TH}>Code</th>
                    <th scope="col" className={TH}>Price</th>
                    <th scope="col" className={TH}>Billing</th>
                    <th scope="col" className={TH}>Credits</th>
                    <th scope="col" className={TH}>Entitlements</th>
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
                        {row.description && <p className="text-xs text-ink-soft line-clamp-1">{row.description}</p>}
                      </td>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.code}</code>
                      </td>
                      <td className={TD}>
                        {formatCurrencyMinor(row.price_minor, row.currency)} / {titleCase(row.billing_period)}
                      </td>
                      <td className={TD}>{titleCase(row.billing_period)}</td>
                      <td className={TD}>
                        <span className="font-mono text-sm">{formatNumber(row.credit_limit)}</span>
                      </td>
                      <td className={TD}>
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(row.entitlements_json || {}).map(([key, value]) => (
                            <span
                              key={key}
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${
                                value ? 'bg-success-bg text-success-text' : 'bg-canvas text-ink-soft'
                              }`}
                            >
                              {titleCase(key)}
                              {value && <span className="ml-1">✓</span>}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.active ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className={`${TD} text-right`}>
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}>
                          Edit
                        </Button>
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

      {/* Create/Edit Plan Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingPlan ? 'Edit Plan' : 'Create Plan'}
        description={editingPlan ? `Update ${editingPlan.name} plan details` : 'Define a new subscription plan with pricing and entitlements'}
        size="lg"
      >
        <PlanForm
          plan={editingPlan}
          onSubmit={handleSubmit}
          onClose={closeModal}
          isLoading={createPlan.isPending || updatePlan.isPending}
        />
      </Modal>
    </Page>
  );
}

function PlanForm({ plan, onSubmit, onClose, isLoading }) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    price_minor: '',
    currency: 'INR',
    billing_period: 'MONTHLY',
    credit_limit: '',
    entitlements_json: {
      ai_interviews: true,
      ai_calling: false,
      live_video_monitoring: false,
    },
    trial_days: 14,
    active: true,
  });

  // Initialize form with existing plan data when editing
  if (plan && !formData.code) {
    setFormData({
      code: plan.code,
      name: plan.name,
      description: plan.description || '',
      price_minor: String(plan.price_minor),
      currency: plan.currency,
      billing_period: plan.billing_period,
      credit_limit: String(plan.credit_limit),
      entitlements_json: plan.entitlements_json || {},
      trial_days: plan.trial_days || 14,
      active: plan.active,
    });
  }

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (field.startsWith('entitlements_json.')) {
      const key = field.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        entitlements_json: { ...prev.entitlements_json, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      price_minor: Number(formData.price_minor),
      credit_limit: Number(formData.credit_limit),
      trial_days: Number(formData.trial_days),
    };
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Plan Code</label>
          <input
            type="text"
            value={formData.code}
            onChange={handleChange('code')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            required
            disabled={isLoading || !!plan}
            placeholder="e.g., starter, growth, enterprise"
          />
          <p className="mt-1.5 text-xs text-ink-soft">Unique identifier, cannot be changed after creation.</p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Plan Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={handleChange('name')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            required
            disabled={isLoading}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-ink">Description</label>
          <textarea
            value={formData.description}
            onChange={handleChange('description')}
            rows={2}
            className="w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Brief description of what this plan includes"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Price (in minor units)</label>
          <input
            type="number"
            value={formData.price_minor}
            onChange={handleChange('price_minor')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            required
            min="0"
            disabled={isLoading}
            placeholder="499900 for ₹4,999"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Currency</label>
          <select
            value={formData.currency}
            onChange={handleChange('currency')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
          >
            <option value="INR">INR (Indian Rupee)</option>
            <option value="USD">USD (US Dollar)</option>
            <option value="EUR">EUR (Euro)</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Billing Period</label>
          <select
            value={formData.billing_period}
            onChange={handleChange('billing_period')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
          >
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Credit Limit</label>
          <input
            type="number"
            value={formData.credit_limit}
            onChange={handleChange('credit_limit')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            required
            min="1"
            disabled={isLoading}
            placeholder="200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Trial Days</label>
          <input
            type="number"
            value={formData.trial_days}
            onChange={handleChange('trial_days')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            min="0"
            disabled={isLoading}
            placeholder="14"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-ink">Entitlements</label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.entitlements_json.ai_interviews}
                onChange={handleChange('entitlements_json.ai_interviews')}
                className="h-4 w-4 rounded border-slate-500 text-primary focus:ring-primary"
                disabled={isLoading}
              />
              <span className="text-sm text-ink">AI Interviews</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.entitlements_json.ai_calling}
                onChange={handleChange('entitlements_json.ai_calling')}
                className="h-4 w-4 rounded border-slate-500 text-primary focus:ring-primary"
                disabled={isLoading}
              />
              <span className="text-sm text-ink">AI Calling</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.entitlements_json.live_video_monitoring}
                onChange={handleChange('entitlements_json.live_video_monitoring')}
                className="h-4 w-4 rounded border-slate-500 text-primary focus:ring-primary"
                disabled={isLoading}
              />
              <span className="text-sm text-ink">Live Video Monitoring</span>
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Status</label>
          <select
            value={formData.active ? 'true' : 'false'}
            onChange={(e) => handleChange('active')(e)}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-line">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? 'Saving...' : plan ? 'Update Plan' : 'Create Plan'}
        </Button>
      </div>
    </form>
  );
}