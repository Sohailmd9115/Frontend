import { useRef } from 'react';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';

// Tilts toward the mouse pointer in 3D. Does nothing for touch or reduced motion.
export default function Tilt({ children, max = 7, className = '' }) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();

  const onMove = (e) => {
    if (reduced || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(8px)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`h3d-tilt ${className}`}>
      {children}
    </div>
  );
}
