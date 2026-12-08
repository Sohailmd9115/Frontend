import { AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@/components/ui/Button';

// Small pieces shared by the Master Admin pages.

// Pill-style filter group (status tabs, role tabs).
export function FilterPills({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
              active ? 'bg-primary text-white' : 'border border-line bg-surface text-ink hover:bg-canvas'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// Server error shown at the top of a form.
export function FormError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </div>
  );
}

// Text button used for row actions (Button has no ghost variant).
export const LINK_BTN = 'text-sm font-medium text-primary hover:underline disabled:opacity-50';

// Previous / Next for lists that have no total count (the backend only says whether more rows exist).
export function SimplePager({ meta, onPageChange, disabled }) {
  if (!meta || (meta.page <= 1 && !meta.has_next)) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3">
      <p className="text-sm text-ink-soft">Page {meta.page}</p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" disabled={disabled || meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </Button>
        <Button variant="secondary" disabled={disabled || !meta.has_next} onClick={() => onPageChange(meta.page + 1)}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}