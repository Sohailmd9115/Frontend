import { useEffect, useRef } from 'react';

// Illustrative candidates.
const PEOPLE = [
  ['PS', 'Priya Sharma', 'Backend engineer', 91],
  ['AR', 'Arjun Rao', 'Data analyst', 84],
  ['MK', 'Meera Khan', 'Product designer', 88],
  ['VN', 'Vikram Nair', 'Sales lead', 79],
  ['SI', 'Sara Iyer', 'Frontend engineer', 93],
  ['DJ', 'Dev Joshi', 'QA engineer', 76],
  ['NB', 'Neha Bose', 'HR partner', 86],
  ['KM', 'Kiran Menon', 'DevOps engineer', 89],
];

// A 3D ring of candidate cards. It spins on its own and can be dragged.
export default function HeroRing() {
  const ring = useRef(null);
  const drag = useRef(null);
  const angle = useRef(0);

  const speed = useRef(0.15);
  const target = useRef(null);
  const hold = useRef(0);
  const moved = useRef(0);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const loop = () => {
      if (drag.current === null) {
        if (target.current !== null) {
          angle.current += (target.current - angle.current) * (still ? 1 : 0.08);
          hold.current -= 1;
          if (hold.current <= 0) { target.current = null; speed.current = 0; }
        } else if (!still) {
          speed.current += (0.15 - speed.current) * 0.04;
          angle.current += speed.current;
        }
      }
      const el = ring.current;
      el.style.setProperty('--spin', `${angle.current}deg`);
      Array.from(el.children).forEach((card, i) => {
        const depth = Math.cos(((i * 45 + angle.current) * Math.PI) / 180);
        card.style.opacity = (0.25 + 0.75 * ((depth + 1) / 2) ** 1.5).toFixed(2);
        card.classList.toggle('is-front', depth > 0.93);
      });
      raf = requestAnimationFrame(loop);
    };
    // Only animate while the ring is on screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) loop();
    });
    io.observe(ring.current.closest('.rd-stage'));
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const move = (e) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    moved.current += Math.abs(dx);
    angle.current += dx * 0.3;
    speed.current = dx * 0.3; // carries on as momentum after release
    drag.current = e.clientX;
  };
  const stop = () => { drag.current = null; };
  const focus = (i) => {
    if (moved.current > 5) return;
    const delta = ((((-i * 45 - angle.current) % 360) + 540) % 360) - 180;
    target.current = angle.current + delta;
    hold.current = 240;
  };

  return (
    <div
      className="rd-stage"
      aria-hidden="true"
      onPointerDown={(e) => { drag.current = e.clientX; moved.current = 0; target.current = null; }}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      <div className="rd-tilt">
        <div className="rd-core"><b>AI</b><span>interviewing</span></div>
        <div className="rd-orbit" />
        <div ref={ring} className="rd-ring">
          {PEOPLE.map(([initials, name, role, score], i) => (
            <div key={name} className="rd-card" style={{ '--i': i }} onClick={() => focus(i)}>
              <span className="rd-avatar">{initials}</span>
              <strong>{name}</strong>
              <small>{role}</small>
              <span className="rd-bar"><i style={{ width: `${score}%` }} /></span>
              <em>{score} match</em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}