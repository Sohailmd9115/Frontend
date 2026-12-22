import { useEffect, useRef } from 'react';

const W = 520;
const H = 520;

// Candidates spiral down a 3D funnel. Most drift out at the screening ring; matches reach the tray.
export default function FunnelSection() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    ctx.scale(ratio, ratio);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dots = Array.from({ length: 150 }, (_, i) => ({ t: i / 150, a: i * 2.4, fit: i % 5 === 0 }));
    let raf = 0;

    const ring = (y, r, color) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.ellipse(W / 2, y, r, r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 8; i += 1) ring(70 + i * 45, 210 - i * 21, i === 4 ? '#a5b4fc' : 'rgba(255,255,255,0.12)');
      const points = dots.map((d) => {
        if (!still) { d.t = (d.t + 0.0016) % 1; d.a += 0.012 + d.t * 0.02; }
        const out = !d.fit && d.t > 0.5 ? (d.t - 0.5) * 2 : 0;
        const r = 210 - Math.min(d.t, 0.9) * 186 + out * 180;
        const z = Math.sin(d.a);
        return { x: W / 2 + Math.cos(d.a) * r, y: 70 + d.t * 400 + z * r * 0.28, z, out, fit: d.fit && d.t > 0.5 };
      });
      points.sort((a, b) => a.z - b.z).forEach((p) => {
        ctx.globalAlpha = (0.65 + p.z * 0.35) * (1 - p.out);
        ctx.fillStyle = p.fit ? '#34d399' : '#e0e7ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5 + p.z * 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) draw();
    });
    io.observe(canvas);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="screening" className="rd-funnel hq-section">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="hq-h2">Every applicant goes in. Your shortlist comes out.</h2>
          <p className="rd-funnel-lede">
            Each candidate passes the same screening. Green dots are the matches that reach your
            recruiters, who make the final call.
          </p>
          <ol className="rd-stages">
            <li>Resumes are read and ranked</li>
            <li>AI calls screen each candidate</li>
            <li>Interviews are scored for your review</li>
          </ol>
        </div>
        <canvas ref={ref} className="rd-canvas" role="img" aria-label="Animation of many candidates narrowing to a shortlist" />
      </div>
    </section>
  );
}
