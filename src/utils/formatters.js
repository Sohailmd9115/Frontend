const LOCALE = 'en-IN';

export const formatNumber = (value) =>
  value == null ? '—' : new Intl.NumberFormat(LOCALE).format(value);

export const formatCurrency = (amount, currency = 'INR', options = {}) =>
  amount == null
    ? '—'
    : new Intl.NumberFormat(LOCALE, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
        ...options,
      }).format(amount);

// Convert from minor units (e.g., paise) to major units and format as currency.
export const formatCurrencyMinor = (minorAmount, currency = 'INR') =>
  minorAmount == null
    ? '—'
    : formatCurrency(minorAmount / 100, currency);

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

export const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString(LOCALE, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '—';

// Whole days from now until the given date (negative if already past).
export const daysUntil = (iso) =>
  iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000) : null;

// "PYTHON_DEVELOPER" -> "Python Developer"
export const titleCase = (value) =>
  value
    ? String(value)
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    : '—';

export const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);