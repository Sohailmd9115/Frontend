import { useEffect, useRef } from 'react';

// A 3D field of candidates orbiting the hero. A screening sweep turns matches green.
export default function CandidateField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dots = [], raf = 0, visible = false, t = 0;

    const draw = () => {
      const mx = parseFloat(host.style.getPropertyValue('--mx')) || 0;
      const my = parseFloat(host.style.getPropertyValue('--my')) || 0;
      const sweep = (t * 1.4) % (Math.PI * 2);
      const tilt = 0.32 + my * 0.12;
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d) => {
        const a = d.a + t * d.v + mx * 0.25;
        const x = Math.cos(a) * d.r;
        const z = Math.sin(a) * d.r;
        const y = d.y * Math.cos(tilt) - z * Math.sin(tilt);
        const depth = d.y * Math.sin(tilt) + z * Math.cos(tilt);
        const s = 900 / Math.max(200, 900 + depth);
        const since = (sweep - (a % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
        const hit = d.fit && since < 1.6;
        ctx.globalAlpha = Math.max(0.08, Math.min(0.75, (s - 0.5) * 0.8)) * (hit ? 1 : 0.7);
        ctx.fillStyle = hit ? '#10b981' : '#6366f1';
        ctx.beginPath();
        ctx.arc(w / 2 + x * s, h * 0.55 + y * s, (hit ? 3.6 : 1.8) * s, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = () => {
      t += 0.006;
      draw();
      raf = visible && !still ? requestAnimationFrame(loop) : 0;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = Array.from({ length: w < 640 ? 350 : 1000 }, (_, i) => ({
        a: Math.random() * Math.PI * 2,
        r: w * (0.28 + Math.random() * 0.42),
        y: (Math.random() - 0.5) * 220,
        v: 0.15 + Math.random() * 0.25,
        fit: i % 9 === 0,
      }));
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) loop();
    });
    io.observe(host);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} className="rd-field" aria-hidden="true" />;
}