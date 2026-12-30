import { useEffect, useRef, useState } from 'react';
import { PLATFORM } from '../content';

const PAINS = [
  'Resumes pile up, and someone has to read each one.',
  'Every first call is scheduled and made by hand.',
  'Different interviewers judge the same answer differently.',
];

// Sheets drop onto the pile as the section scrolls through the screen.
export function Problem() {
  const ref = useRef(null);
  const [count, setCount] = useState(24);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const update = () => {
      const r = ref.current.getBoundingClientRect();
      const p = (window.innerHeight - r.top) / (window.innerHeight * 0.9);
      setCount(Math.round(Math.min(1, Math.max(0, p)) * 24));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <section id="problem" ref={ref} className="st-problem hq-section">
      <div className="st-two">
        <div>
          <h2 className="hq-h2">Hiring stalls before the first real conversation</h2>
          <ul className="st-pains">{PAINS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className="st-pile" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} className={i < count ? 'in' : ''} style={{ '--i': i, '--r': `${((i * 37) % 29) - 14}deg` }} />
          ))}
        </div>
      </div>
    </section>
  );
}

// One entry per PLATFORM item, in the same order. Values are sample data.
const DEMOS = [
  ['Skills', 'Experience', 'Education', 'Certifications', 'Job fit'],
  ['Role-specific question asked', 'Response captured', 'Profile updated'],
  ['Structured question shown', 'Answer recorded', 'Same criteria applied'],
  ['Communication', 'Technical ability', 'Confidence', 'Behavior', 'Role compatibility'],
  ['Candidate A', 'Candidate B', 'Candidate C'],
  ['Funnel', 'Recruiter productivity', 'Interview performance', 'Time-to-hire'],
];

export function Experience() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const talking = active === 1 || active === 2;

  // Pin only where the whole panel fits on screen; elsewhere the tabs work by tap.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // How far the page scrolls while the panel stays pinned, and where that starts.
  const track = () => {
    const r = sectionRef.current.getBoundingClientRect();
    return { done: 72 - r.top, length: r.height - pinRef.current.offsetHeight };
  };

  useEffect(() => {
    if (!pinned) return undefined;
    const update = () => {
      const { done, length } = track();
      const i = Math.floor((done / length) * PLATFORM.length);
      setActive(Math.min(PLATFORM.length - 1, Math.max(0, i)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pinned]);

  // While pinned, a click scrolls to that tool's place so scroll and tabs stay in step.
  const select = (i) => {
    if (!pinned) return setActive(i);
    const { done, length } = track();
    const top = window.scrollY - done + ((i + 0.5) / PLATFORM.length) * length;
    return window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section id="platform" ref={sectionRef} className={`st-exp hq-section ${pinned ? 'is-pinned' : ''}`}>
      <div ref={pinRef} className="st-wrap">
        <h2 className="hq-h2">Try the six tools that do your screening</h2>
        <div className="st-two st-top">
          <div className="st-tabs">
            {PLATFORM.map(({ Icon, title }, i) => (
              <button key={title} type="button" aria-pressed={i === active} onClick={() => select(i)}>
                <Icon className="h-5 w-5" aria-hidden="true" />{title}
              </button>
            ))}
          </div>
          <div className="st-stage" aria-live="polite">
            <p>{PLATFORM[active].text}</p>
            <div key={active}>
              {talking && (
                <div className="st-wave" aria-hidden="true">
                  {Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
                </div>
              )}
              {DEMOS[active].map((label, i) => (
                <div key={label} className={talking ? 'st-step' : 'st-meter'} style={{ '--i': i, '--w': `${92 - ((i * 17) % 40)}%` }}>
                  {label}
                </div>
              ))}
            </div>
            <small>Illustrative preview with sample data.</small>
          </div>
        </div>
      </div>
    </section>
  );
}

const CHAPTERS = [
  ['start', 'Start'], ['problem', 'The problem'], ['screening', 'The change'],
  ['platform', 'The tools'], ['why-hireiq', 'The impact'], ['demo', 'Book a demo'],
];

export function ChapterRail() {
  const [current, setCurrent] = useState('start');

  useEffect(() => {
    // Sections between chapter anchors keep the previous chapter highlighted.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    CHAPTERS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav className="st-rail" aria-label="Chapters">
      {CHAPTERS.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? 'step' : undefined}><span>{label}</span></a>
      ))}
    </nav>
  );
}

// Primary buttons lean slightly toward a mouse pointer.
export function useMagnetic() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    let last = null;
    const move = (e) => {
      const btn = e.target.closest?.('.hq-btn, .hx-btn');
      if (last && last !== btn) last.style.translate = '';
      last = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.15}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    };
    document.addEventListener('pointermove', move);
    return () => document.removeEventListener('pointermove', move);
  }, []);
}