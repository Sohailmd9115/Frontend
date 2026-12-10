import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/master.api';
import { useAdjustCredits, useCompanyNames, useCreditAccounts, useCreditTransactions } from '@/api/masteradmin.hooks';
import { formatDateTime, formatNumber, titleCase } from '@/utils/formatters';
import { Modal, Page, PageHeader, Select, StatusBadge, Textarea, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FormError, SimplePager } from '../components/Shared.jsx';

const PAGE_SIZE = 20;
const TRANSACTION_TYPES = ['SUBSCRIPTION_CREDIT', 'TOPUP', 'DEDUCTION', 'REFUND', 'ADJUSTMENT'];
const ADJUST_TYPES = ['TOPUP', 'REFUND', 'ADJUSTMENT'];

export default function CreditsPage() {
  const [companyId, setCompanyId] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [adjustOpen, setAdjustOpen] = useState(false);

  const { companies, nameOf } = useCompanyNames();
  const accountsQuery = useCreditAccounts();
  const query = useCreditTransactions({ company_id: companyId, transaction_type: type, page, page_size: PAGE_SIZE });

  const accounts = accountsQuery.data?.data ?? [];
  const selectedCompany = companies.find((c) => String(c.id) === companyId);
  // A company has no account row until its first credit operation, so a missing row means 0.
  const balance = companyId
    ? accounts.find((a) => String(a.company_id) === companyId)?.balance ?? 0
    : accounts.reduce((sum, a) => sum + (a.balance ?? 0), 0);

  const rows = query.data?.data ?? [];

  return (
    <Page>
      <PageHeader
        title="Credit Management"
        subtitle="Credit balances and the credit ledger for every company."
        action={<Button onClick={() => setAdjustOpen(true)}>Adjust Credits</Button>}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-surface p-5">
          <p className="text-sm text-ink-soft">{companyId ? 'Current balance' : 'Total balance, all companies'}</p>
          <p className="mt-1 text-[28px] font-bold text-ink">{accountsQuery.isPending ? '…' : formatNumber(balance)}</p>
          <p className="mt-1 text-xs text-ink-soft">credits</p>
        </div>
        {selectedCompany ? (
          <>
            <div className="rounded-card border border-line bg-surface p-5">
              <p className="text-sm text-ink-soft">Company</p>
              <p className="mt-1 text-lg font-semibold text-ink">{selectedCompany.company_name}</p>
              <p className="mt-1 text-xs text-ink-soft">{selectedCompany.email ?? '—'}</p>
            </div>
            <div className="rounded-card border border-line bg-surface p-5">
              <p className="text-sm text-ink-soft">Status</p>
              <p className="mt-2">
                <StatusBadge status={selectedCompany.status} />
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-ink-soft">Companies with a credit account</p>
            <p className="mt-1 text-[28px] font-bold text-ink">{formatNumber(accounts.length)}</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Company"
          value={companyId}
          onChange={(e) => {
            setCompanyId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Select
          label="Transaction type"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All types</option>
          {TRANSACTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCase(t)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No transactions found" message="Credit top-ups, deductions and adjustments appear here." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Date</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Type</th>
                    <th scope="col" className={`${TH} text-right`}>Amount</th>
                    <th scope="col" className={`${TH} text-right`}>Balance after</th>
                    <th scope="col" className={TH}>Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={TD}>{titleCase(row.transaction_type)}</td>
                      <td className={`${TD} text-right font-medium ${row.amount < 0 ? 'text-error-text' : 'text-success-text'}`}>
                        {row.amount > 0 ? '+' : ''}
                        {formatNumber(row.amount)}
                      </td>
                      <td className={`${TD} text-right`}>{formatNumber(row.balance_after)}</td>
                      <td className={TD}>
                        <p>{row.description ?? '—'}</p>
                        {row.reference_type && (
                          <p className="text-xs text-ink-soft">
                            {titleCase(row.reference_type)}
                            {row.reference_id != null && ` #${row.reference_id}`}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SimplePager meta={query.data?.meta} onPageChange={setPage} disabled={query.isFetching} />
          </>
        )}
      </div>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="Adjust credits" description="Add or remove credits for a company.">
        {adjustOpen && (
          <AdjustForm
            companies={companies.filter((c) => c.status === 'ACTIVE')}
            defaultCompanyId={selectedCompany?.status === 'ACTIVE' ? companyId : ''}
            onDone={() => setAdjustOpen(false)}
          />
        )}
      </Modal>
    </Page>
  );
}

function AdjustForm({ companies, defaultCompanyId, onDone }) {
  const [form, setForm] = useState({ company_id: defaultCompanyId, amount: '', transaction_type: 'TOPUP', description: '' });
  const [error, setError] = useState(null);
  const adjust = useAdjustCredits();

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount === 0) {
      setError('Enter a whole number other than 0. Use a negative number to remove credits.');
      return;
    }
    try {
      await adjust.mutateAsync({
        company_id: Number(form.company_id),
        amount,
        transaction_type: form.transaction_type,
        description: form.description.trim(),
      });
      onDone();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <Select label="Company" value={form.company_id} onChange={set('company_id')} required disabled={adjust.isPending}>
        <option value="">Select company</option>
        {companies.map((c) => (
          <option key={c.id} value={c.id}>
            {c.company_name}
          </option>
        ))}
      </Select>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Amount"
          type="number"
          step="1"
          min="-100000"
          max="100000"
          value={form.amount}
          onChange={set('amount')}
          required
          helper="Positive adds credits, negative removes them."
          disabled={adjust.isPending}
        />
        <Select label="Type" value={form.transaction_type} onChange={set('transaction_type')} disabled={adjust.isPending}>
          {ADJUST_TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCase(t)}
            </option>
          ))}
        </Select>
      </div>
      <Textarea
        label="Description"
        value={form.description}
        onChange={set('description')}
        required
        minLength={2}
        maxLength={500}
        placeholder="e.g. Promotional top-up"
        disabled={adjust.isPending}
      />
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onDone} disabled={adjust.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={adjust.isPending}>
          {adjust.isPending ? 'Saving...' : 'Adjust credits'}
        </Button>
      </div>
    </form>
  );
}