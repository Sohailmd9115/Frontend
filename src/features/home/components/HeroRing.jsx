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

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    const loop = () => {
      if (!still && drag.current === null) angle.current += 0.15;
      ring.current?.style.setProperty('--spin', `${angle.current}deg`);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  const move = (e) => {
    if (drag.current === null) return;
    angle.current += (e.clientX - drag.current) * 0.3;
    drag.current = e.clientX;
  };
  const stop = () => { drag.current = null; };

  return (
    <div
      className="rd-stage"
      aria-hidden="true"
      onPointerDown={(e) => { drag.current = e.clientX; }}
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
            <div key={name} className="rd-card" style={{ '--i': i }}>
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
