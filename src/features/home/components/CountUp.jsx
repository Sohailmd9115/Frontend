import { useEffect, useRef, useState } from 'react';
import useInView from '@/hooks/useInView';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';

// Eases a number from 0 up to `to` once `active` turns true.
export function useCountUp(to, active, duration = 1600) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    if (reduced) {
      setValue(to);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(to * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, to, duration]);

  return Math.round(value);
}

const fmt = (n) => n.toLocaleString('en-US');

// The final value is always in the DOM for screen readers; the animated one is decoration.
export default function CountUp({ to, prefix = '', suffix = '', duration, className = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref, { threshold: 0.4 });
  const n = useCountUp(to, seen, duration);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{prefix}{fmt(to)}{suffix}</span>
      <span aria-hidden="true">{prefix}{fmt(n)}{suffix}</span>
    </span>
  );
}
