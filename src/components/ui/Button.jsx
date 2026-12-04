import { Loader2 } from 'lucide-react';

const BASE =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'border border-slate-500 bg-surface text-ink hover:bg-canvas',
  destructive: 'bg-error text-white hover:bg-error-text',
};

// Use on <Link> elements so links match buttons.
export const buttonClasses = (variant = 'primary', extra = '') =>
  `${BASE} ${VARIANTS[variant]} ${extra}`;

export default function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      className={buttonClasses(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}