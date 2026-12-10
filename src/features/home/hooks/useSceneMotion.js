import { useEffect } from 'react';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';

// Drives the hero's 3D scene. Writes three CSS variables on the element, eased every frame:
//   --mx, --my  pointer position over the hero, -1 to 1
//   --sp        how far the hero has scrolled away, 0 to 1
// The CSS turns these into rotation, so no React re-render happens while it moves.
export default function useSceneMotion(ref) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return undefined;

    const target = { x: 0, y: 0, s: 0 };
    const now = { x: 0, y: 0, s: 0 };
    let raf = 0;

    const loop = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      now.s += (target.s - now.s) * 0.14;
      el.style.setProperty('--mx', now.x.toFixed(3));
      el.style.setProperty('--my', now.y.toFixed(3));
      el.style.setProperty('--sp', now.s.toFixed(3));
      const settled =
        Math.abs(target.x - now.x) < 0.002 &&
        Math.abs(target.y - now.y) < 0.002 &&
        Math.abs(target.s - now.s) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      kick();
    };
    const onScroll = () => {
      target.s = Math.min(1, Math.max(0, window.scrollY / (el.offsetHeight * 0.8)));
      kick();
    };

    onScroll();
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, reduced]);
}
