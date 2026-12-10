import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage, paginate } from '@/api/master.api';
import { useCompanyNames, usePayments, useVerifyPayment } from '@/api/masteradmin.hooks';
import { formatCurrency, formatDateTime, titleCase } from '@/utils/formatters';
import { Modal, Page, PageHeader, Pagination, Select, StatusBadge, TD, TH, Textarea } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState } from '../components/feedback';
import { FilterPills, FormError, LINK_BTN } from '../components/shared';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Success', value: 'SUCCESS' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Failed', value: 'FAILED' },
];

const EMPTY_FILTERS = { status: '', company_id: '', from: '', to: '' };

// SUCCESS payments are already verified (the backend answers 409), so only these can be verified.
const canVerify = (payment) => payment.status === 'PENDING' || payment.status === 'FAILED';

export default function PaymentsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [verifying, setVerifying] = useState(null);
  const [notice, setNotice] = useState('');

  // company_id is the only filter the backend supports; status and dates are filtered here.
  const query = usePayments({ company_id: filters.company_id });
  const { companies, nameOf } = useCompanyNames();

  const filtered = (query.data?.data ?? []).filter((p) => {
    const day = (p.created_at ?? '').slice(0, 10); // created_at is "YYYY-MM-DDTHH:mm:ss"
    return (
      (!filters.status || p.status === filters.status) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to)
    );
  });
  const { data: rows, meta } = paginate(filtered, page, PAGE_SIZE);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Page>
      <PageHeader title="Payment Management" subtitle="Payments across all companies, newest first." />

      {notice && (
        <div role="status" className="mt-6 flex items-start justify-between gap-3 rounded-lg bg-success-bg px-4 py-3 text-sm text-success-text">
          <p>{notice}</p>
          <button type="button" className={LINK_BTN} onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-6">
        <FilterPills label="Payment status" options={TABS} value={filters.status} onChange={(v) => setFilter('status', v)} />
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Company" value={filters.company_id} onChange={(e) => setFilter('company_id', e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </Select>
        <Input label="From" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter('from', e.target.value)} />
        <Input label="To" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter('to', e.target.value)} />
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
          <EmptyState title="No payments found" message={hasFilters ? 'Try changing the filters or date range.' : 'Payments appear here once companies pay for a plan.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Payment</th>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Amount</th>
                    <th scope="col" className={TH}>Method</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Paid</th>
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
                        <p className="font-medium">#{row.id}</p>
                        <p className="text-xs text-ink-soft">Subscription #{row.subscription_id}</p>
                      </td>
                      <td className={TD}>{nameOf(row.company_id)}</td>
                      <td className={`${TD} whitespace-nowrap font-medium`}>{formatCurrency(row.amount, row.currency)}</td>
                      <td className={TD}>
                        <p>{row.payment_method ? titleCase(row.payment_method) : '—'}</p>
                        {row.gateway && <p className="text-xs text-ink-soft">{row.gateway}</p>}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                        {row.failure_reason && <p className="mt-1 text-xs text-error-text">{row.failure_reason}</p>}
                      </td>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.paid_at)}</td>
                      <td className={`${TD} whitespace-nowrap`}>{formatDateTime(row.created_at)}</td>
                      <td className={`${TD} text-right`}>
                        {canVerify(row) && (
                          <button type="button" className={LINK_BTN} onClick={() => setVerifying(row)}>
                            Verify
                          </button>
                        )}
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
        open={Boolean(verifying)}
        onClose={() => setVerifying(null)}
        title="Verify payment"
        description={verifying ? `Payment #${verifying.id} · ${nameOf(verifying.company_id)}` : undefined}
        size="lg"
      >
        {verifying && (
          <VerifyForm
            key={verifying.id}
            payment={verifying}
            onDone={(message) => {
              setVerifying(null);
              if (message) setNotice(message);
            }}
          />
        )}
      </Modal>
    </Page>
  );
}

function VerifyForm({ payment, onDone }) {
  const [form, setForm] = useState({
    status: 'SUCCESS',
    gateway: payment.gateway ?? '',
    gateway_order_id: '',
    gateway_payment_id: '',
    payment_method: payment.payment_method ?? '',
    failure_reason: '',
    auto_generate_invoice: true,
  });
  const [error, setError] = useState(null);
  const verify = useVerifyPayment();
  const saving = verify.isPending;
  const success = form.status === 'SUCCESS';

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    // Empty optional fields are left out: the backend generates the order and payment ids on SUCCESS,
    // and both ids must be unique, so an empty string must never be sent.
    const text = { gateway: form.gateway, payment_method: form.payment_method };
    if (success) {
      text.gateway_order_id = form.gateway_order_id;
      text.gateway_payment_id = form.gateway_payment_id;
    } else {
      text.failure_reason = form.failure_reason;
    }
    const body = { status: form.status };
    Object.entries(text).forEach(([k, v]) => {
      if (v.trim()) body[k] = v.trim();
    });
    if (success) body.auto_generate_invoice = form.auto_generate_invoice;

    try {
      await verify.mutateAsync({ paymentId: payment.id, ...body });
      onDone(
        success
          ? `Payment #${payment.id} verified. The subscription is now active and the plan credits were added.`
          : `Payment #${payment.id} marked as failed. The subscription stays pending payment.`
      );
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <p className="text-sm text-ink-soft">
        Amount {formatCurrency(payment.amount, payment.currency)} · currently {titleCase(payment.status)}. The backend does not
        check with a payment gateway, so only verify payments you have confirmed.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Outcome" value={form.status} onChange={set('status')} disabled={saving}>
          <option value="SUCCESS">Successful</option>
          <option value="FAILED">Failed</option>
        </Select>
        <Input label="Payment method" value={form.payment_method} onChange={set('payment_method')} maxLength={50} placeholder="e.g. UPI" disabled={saving} />
        <Input label="Gateway" value={form.gateway} onChange={set('gateway')} maxLength={50} placeholder="e.g. RAZORPAY" disabled={saving} />
        {success && (
          <>
            <Input label="Gateway order ID" value={form.gateway_order_id} onChange={set('gateway_order_id')} maxLength={150} helper="Optional. Generated if left empty." disabled={saving} />
            <Input label="Gateway payment ID" value={form.gateway_payment_id} onChange={set('gateway_payment_id')} maxLength={150} helper="Optional. Generated if left empty." disabled={saving} />
          </>
        )}
      </div>

      {success ? (
        <>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.auto_generate_invoice}
              onChange={(e) => setForm((prev) => ({ ...prev, auto_generate_invoice: e.target.checked }))}
              disabled={saving}
              className="h-4 w-4 rounded border-slate-500 text-primary focus:ring-primary"
            />
            Create an invoice
          </label>
          <p className="text-xs text-ink-soft">
            Marking this payment successful activates the subscription, adds the plan credits and notifies the company.
          </p>
        </>
      ) : (
        <Textarea label="Failure reason" value={form.failure_reason} onChange={set('failure_reason')} maxLength={500} helper="Optional. Shown in the payments list." disabled={saving} />
      )}

      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={() => onDone()} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant={success ? 'primary' : 'destructive'} disabled={saving}>
          {saving ? 'Verifying...' : success ? 'Verify payment' : 'Mark as failed'}
        </Button>
      </div>
    </form>
  );
}