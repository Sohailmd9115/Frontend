import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useCompanies, useCreditLedger, useAdjustCredits } from '@/api/masteradmin.hooks';
import { formatCurrencyMinor, formatNumber, formatDate, titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, Modal } from '../components/feedback';

const PAGE_SIZE = 10;

const TRANSACTION_TYPES = ['CREDIT', 'DEBIT', 'ADJUSTMENT'];

export default function CreditsPage() {
  const [selectedCompanyId, setSelectedCompanyId] = useState('cmp_1001');
  const [filters, setFilters] = useState({ type: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  const companiesQuery = useCompanies({ page: 1, page_size: 100 });
  const companies = companiesQuery.data?.data ?? [];

  const debouncedType = useDebouncedValue(filters.type);
  const debouncedFrom = useDebouncedValue(filters.from);
  const debouncedTo = useDebouncedValue(filters.to);
  const query = useCreditLedger(selectedCompanyId, {
    type: debouncedType,
    from: debouncedFrom,
    to: debouncedTo,
    page,
    page_size: PAGE_SIZE,
  });
  const adjustCredits = useAdjustCredits();

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;
  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  // Calculate current balance
  const currentBalance = rows.reduce((sum, row) => sum + (row.amount || 0), 0);

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);
  const reset = () => {
    setFilters({ type: '', from: '', to: '' });
    setPage(1);
  };

  const handleAdjust = async (data) => {
    try {
      await adjustCredits.mutateAsync({ companyId: selectedCompanyId, ...data });
      setAdjustModalOpen(false);
    } catch (error) {
      console.error('Failed to adjust credits:', error);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Credit Management"
        subtitle="View and adjust credit balances for all companies."
        action={
          <Button variant="primary" onClick={() => setAdjustModalOpen(true)} disabled={!selectedCompanyId}>
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Adjust Credits
            </span>
          </Button>
        }
      />

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Company"
          value={selectedCompanyId}
          onChange={(e) => {
            setSelectedCompanyId(e.target.value);
            setPage(1);
            setFilters({ type: '', from: '', to: '' });
          }}
        >
          <option value="">Select a company</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select label="Transaction Type" value={filters.type} onChange={setFilter('type')}>
          <option value="">All types</option>
          {TRANSACTION_TYPES.map((t) => (
            <option key={t} value={t}>{titleCase(t)}</option>
          ))}
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={setFilter('from')} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={setFilter('to')} />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button variant="secondary" onClick={reset}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {selectedCompany && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-ink-soft">Current Balance</p>
            <p className="mt-1 text-[28px] font-bold text-ink">{formatNumber(currentBalance)}</p>
            <p className="mt-1 text-xs text-ink-soft">credits</p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-ink-soft">Company</p>
            <p className="mt-1 text-lg font-semibold text-ink">{selectedCompany.name}</p>
            <p className="mt-1 text-xs text-ink-soft">{selectedCompany.email}</p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-ink-soft">Status</p>
            <p className="mt-1"><StatusBadge status={selectedCompany.status} /></p>
          </div>
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No transactions found" message="Try changing the filters or date range." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Transaction</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={TH}>Amount</th>
                    <th scope="col" className={TH}>Balance After</th>
                    <th scope="col" className={TH}>Reason</th>
                    <th scope="col" className={TH}>Reference</th>
                    <th scope="col" className={TH}>Created By</th>
                    <th scope="col" className={TH}>Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.id}</code>
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.transaction_type} />
                      </td>
                      <td className={TD}>
                        <span className={`font-mono font-semibold ${row.amount >= 0 ? 'text-success-text' : 'text-error-text'}`}>
                          {row.amount >= 0 ? '+' : ''}{formatNumber(row.amount)}
                        </span>
                      </td>
                      <td className={TD}>
                        <span className="font-mono text-sm">{formatNumber(row.balance_after)}</span>
                      </td>
                      <td className={TD}>
                        <p className="text-sm text-ink line-clamp-1">{row.reason}</p>
                      </td>
                      <td className={TD}>
                        {row.reference_type && (
                          <div>
                            <p className="text-xs text-ink-soft">{row.reference_type}</p>
                            {row.reference_id && (
                              <code className="text-sm bg-canvas px-1.5 py-0.5 rounded">{row.reference_id}</code>
                            )}
                          </div>
                        )}
                      </td>
                      <td className={TD}>{row.created_by || <span className="text-ink-soft">System</span>}</td>
                      <td className={TD}>{formatDate(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Adjust Credits Modal */}
      <Modal
        open={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        title="Adjust Credits"
        description={selectedCompany ? `Modify credit balance for ${selectedCompany.name}` : 'Select a company first'}
      >
        <AdjustCreditsForm
          company={selectedCompany}
          onSubmit={handleAdjust}
          onClose={() => setAdjustModalOpen(false)}
          isLoading={adjustCredits.isPending}
        />
      </Modal>
    </Page>
  );
}

function AdjustCreditsForm({ company, onSubmit, onClose, isLoading }) {
  const [formData, setFormData] = useState({
    transaction_type: 'ADJUSTMENT',
    amount: '',
    reason: '',
    reference_type: 'MANUAL',
    reference_id: '',
  });

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.amount && formData.reason.trim()) {
      onSubmit({
        ...formData,
        amount: Number(formData.amount),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!company && (
        <div className="p-4 rounded-lg bg-warning-bg text-warning-text text-sm">
          Please select a company from the dropdown above before adjusting credits.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Transaction Type</label>
          <select
            value={formData.transaction_type}
            onChange={handleChange('transaction_type')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
          >
            <option value="CREDIT">Credit (Add)</option>
            <option value="DEBIT">Debit (Subtract)</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Amount</label>
          <input
            type="number"
            value={formData.amount}
            onChange={handleChange('amount')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            required
            step="1"
            disabled={isLoading}
            placeholder="e.g., 50 or -25"
          />
          <p className="mt-1.5 text-xs text-ink-soft">Use positive for credit, negative for debit.</p>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-ink">Reason</label>
          <textarea
            value={formData.reason}
            onChange={handleChange('reason')}
            rows={3}
            className="w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary"
            required
            placeholder="Reason for this credit adjustment..."
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Reference Type</label>
          <input
            type="text"
            value={formData.reference_type}
            onChange={handleChange('reference_type')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
            placeholder="MANUAL"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Reference ID</label>
          <input
            type="text"
            value={formData.reference_id}
            onChange={handleChange('reference_id')}
            className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
            disabled={isLoading}
            placeholder="Optional reference ID"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-line">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading || !company}>
          {isLoading ? 'Adjusting...' : 'Adjust Credits'}
        </Button>
      </div>
    </form>
  );
}