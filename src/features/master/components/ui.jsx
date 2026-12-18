import { forwardRef, useId } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { AlertCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { titleCase } from '@/utils/formatters';

// ---------- Page layout ----------
export function Page({ children }) {
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-bold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, action, className = '', children }) {
  return (
    <section className={`rounded-card border border-line bg-surface p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, Icon }) {
  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-ink-soft">{label}</p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-1 text-[28px] font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

// Label / value rows used on detail cards.
export function DetailList({ items }) {
  return (
    <dl className="divide-y divide-line">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="text-right font-medium text-ink">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

// ---------- Status badge ----------
const TONES = {
  success: 'bg-success-bg text-success-text',
  warning: 'bg-warning-bg text-warning-text',
  error: 'bg-error-bg text-error-text',
  info: 'bg-info-bg text-info-text',
  neutral: 'bg-canvas text-ink-soft ring-1 ring-inset ring-line',
};

const STATUS_TONE = {
  ACTIVE: 'success', SUCCESS: 'success', SUCCEEDED: 'success', COMPLETED: 'success',
  QUALIFIED: 'success', EVALUATED: 'success',
  NEW: 'info', INVITED: 'info', UNDER_REVIEW: 'info', PROCESSING: 'info', IN_PROGRESS: 'info',
  PENDING: 'warning', ON_HOLD: 'warning', REVIEW_REQUIRED: 'warning', REFUNDED: 'warning',
  PARTIALLY_REFUNDED: 'warning',
  REJECTED: 'error', NOT_QUALIFIED: 'error', FAILED: 'error', LOCKED: 'error',
  CANCELLED: 'error', SUSPENDED: 'error',
  INACTIVE: 'neutral', EXPIRED: 'neutral', INSUFFICIENT_DATA: 'neutral', WITHDRAWN: 'neutral',
};

export function StatusBadge({ status }) {
  if (!status) return <span className="text-ink-soft">—</span>;
  const tone = TONES[STATUS_TONE[status] ?? 'neutral'];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}
    >
      {titleCase(status)}
    </span>
  );
}

// ---------- Progress bar ----------
export function ProgressBar({ label, value, total, valueText, barClass = 'bg-primary' }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-medium text-ink">{valueText ?? `${value} / ${total}`}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-line"
      >
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ---------- Form fields (match components/ui/Input) ----------
const FIELD =
  'w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary';

export function FieldError({ children }) {
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-error-text">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

export const Select = forwardRef(function Select({ label, error, children, ...props }, ref) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <select
        ref={ref}
        id={id}
        aria-invalid={error ? 'true' : undefined}
        className={`${FIELD} h-10 ${error ? 'border-error' : 'border-slate-500'}`}
        {...props}
      >
        {children}
      </select>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea({ label, helper, error, ...props }, ref) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        ref={ref}
        id={id}
        rows={3}
        aria-invalid={error ? 'true' : undefined}
        className={`${FIELD} py-2 ${error ? 'border-error' : 'border-slate-500'}`}
        {...props}
      />
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        helper && <p className="mt-1.5 text-xs text-ink-soft">{helper}</p>
      )}
    </div>
  );
});

// ---------- Modal ----------
const MODAL_SIZES = { md: 'max-w-lg', lg: 'max-w-2xl' };

// The dialog renders in a portal outside the layout, so it re-applies the role theme.
export function Modal({ open: openProp, onClose = () => {}, title, description, size = 'md', children }) {
  // Headless UI throws unless `open` is a boolean. A caller that leaves `open` out is always open
  // (the same convention as admin/jobs/Modal.jsx); an explicit undefined or null counts as closed.
  const open = 'open' in arguments[0] ? Boolean(openProp) : true;
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div data-role="master-admin">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
          <DialogPanel
            className={`w-full ${MODAL_SIZES[size] ?? MODAL_SIZES.md} rounded-card bg-surface p-6 shadow-xl`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-lg font-semibold text-ink">{title}</DialogTitle>
                {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 -mt-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5">{children}</div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}

// ---------- Pagination ----------
export function Pagination({ meta, onPageChange }) {
  if (!meta || !meta.total) return null;
  const { page, page_size: size, total } = meta;
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);
  const lastPage = Math.ceil(total / size);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-3">
      <p className="text-sm text-ink-soft">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>
        <Button variant="secondary" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

// ---------- Table cell classes ----------
export const TH = 'px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft';
export const TD = 'px-6 py-4 align-middle text-sm text-ink';