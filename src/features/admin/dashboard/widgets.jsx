import { useEffect, useState } from 'react';
import { formatNumber, titleCase } from '@/utils/formatters';

// Counts from 0 to the value once it arrives. Non-numbers are shown unchanged.
function useCountUp(value, duration = 800) {
  const target = Number(value);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setCurrent(t === 1 ? target : Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return Number.isFinite(target) ? current : value;
}

// Full class names so Tailwind can find them. Dark enough for white text.
const TONES = {
  teal: 'from-teal-700 to-teal-900',
  blue: 'from-blue-600 to-blue-800',
  violet: 'from-violet-600 to-violet-800',
  rose: 'from-rose-600 to-rose-800',
};
const BARS = ['bg-teal-600', 'bg-blue-600', 'bg-violet-600', 'bg-amber-500', 'bg-rose-500'];

export function AnimatedStat({ label, value, hint, Icon, tone = 'teal' }) {
  const shown = useCountUp(value);
  return (
    <div className={`admin-stat rounded-card bg-gradient-to-br p-5 text-white ${TONES[tone]}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-1 text-[32px] font-bold tabular-nums">{formatNumber(shown)}</p>
      {hint && <p className="mt-1 text-xs">{hint}</p>}
    </div>
  );
}

// { APPLIED: 3 } -> labelled bars, sized against the total of all entries.
export function CountBars({ counts, emptyText }) {
  const entries = Object.entries(counts ?? {});
  if (!entries.length) return <p className="text-sm text-ink-soft">{emptyText}</p>;
  const total = entries.reduce((sum, [, v]) => sum + Number(v), 0);
  return (
    <ul className="space-y-4">
      {entries.map(([key, value], i) => (
        <li key={key}>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-ink-soft">{titleCase(key)}</span>
            <span className="font-medium text-ink">{formatNumber(value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              className={`admin-bar h-full rounded-full ${BARS[i % BARS.length]}`}
              style={{ width: `${total ? (Number(value) / total) * 100 : 0}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}