import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useSceneMotion from '../hooks/useSceneMotion';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';
import { FAQ } from '../content';

const PEOPLE = [
  { name: 'Candidate A', role: '6 yrs, backend', skills: ['Java', 'SQL', 'System design'], status: 'Interview completed' },
  { name: 'Candidate B', role: '4 yrs, full stack', skills: ['React', 'SQL', 'Node.js'], status: 'Interview in progress' },
  { name: 'Candidate C', role: '2 yrs, frontend', skills: ['React', 'CSS'], status: 'Invited' },
];
const NEEDS = ['Java', 'SQL', 'System design', 'React'];
const QUESTIONS = ['Walk me through a system you designed.', 'How did you find the slowest query?', 'What would you change if you built it again?'];
const STEPS = [
  ['Job creation', 'Add the role and its requirements.'],
  ['Candidate invitation', 'Each candidate gets a secure interview link by email.'],
  ['AI interview', 'Candidates answer structured questions.'],
  ['Evaluation', 'Answers become scores, notes and a summary.'],
  ['Recruiter review', 'Your team reads the evidence.'],
  ['Hiring decision', 'A person records the final decision.'],
];
const Sample = () => <small className="jn-sample">Illustrative sample data</small>;

// Counts 0..n-1 while the element is on screen; stops for reduced motion.
function useTicker(n, ms) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || reduced) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [on, reduced, n, ms]);
  return [ref, i, setI];
}

export function Hero({ onBookDemo }) {
  const ref = useRef(null);
  useSceneMotion(ref);
  return (
    <section ref={ref} className="jn-hero jn-wrap">
      <div>
        <h1>Hire smarter. Discover potential.</h1>
        <p className="jn-lede">HireIQ interviews candidates with AI, evaluates every answer against your role, and gives recruiters clear evidence to decide on.</p>
        <div className="jn-row">
          <button type="button" className="hq-btn hq-btn-primary" onClick={onBookDemo}>Book a live demo <ArrowRight size={16} aria-hidden="true" /></button>
          <Link to="/login" className="hq-btn hq-btn-outline">Sign in</Link>
        </div>
      </div>
      <figure className="jn-stage">
        <div className="jn-rig" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            {['M200 200 L80 80', 'M200 200 L330 130', 'M200 200 L90 310', 'M200 200 L310 320'].map((d) => <path key={d} d={d} />)}
          </svg>
          {Array.from({ length: 18 }, (_, i) => <i key={i} className="jn-dot" style={{ left: `${(i * 53) % 97}%`, top: `${(i * 31) % 93}%`, '--i': i }} />)}
          <div className="jn-core">AI</div>
          {PEOPLE.map((p, i) => (
            <div key={p.name} className={`jn-float jn-f${i}`}><b>{p.name}</b><span>{p.skills.slice(0, 2).join(', ')}</span></div>
          ))}
          <div className="jn-float jn-f3"><b>Your company</b><span>Backend engineer role</span></div>
        </div>
        <figcaption>Candidates and a role meet at the AI core. Illustrative.</figcaption>
      </figure>
    </section>
  );
}

// The section is taller than the screen; scrolling through it sorts the pile.
function Challenge() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.style.setProperty('--p', still ? 1 : p);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <section ref={ref} id="challenge" className="jn-pin">
      <div className="jn-wrap jn-two">
        <div>
          <h2>Hiring gets buried before it gets started</h2>
          <ul className="jn-list">
            <li>Applications arrive faster than anyone can read them.</li>
            <li>Screening and scheduling are done by hand.</li>
            <li>The same first interview is repeated all week.</li>
            <li>Notes about one candidate sit in several places.</li>
          </ul>
        </div>
        <div className="jn-pile" aria-hidden="true">
          {Array.from({ length: 20 }, (_, i) => (
            <i key={i} style={{ '--c': i % 4, '--r': Math.floor(i / 4), '--x': ((i * 47) % 100) / 100, '--y': ((i * 29) % 100) / 100, '--a': ((i * 37) % 50) - 25 }} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Matching() {
  const [sel, setSel] = useState(0);
  const p = PEOPLE[sel];
  return (
    <section id="platform" className="jn-sec jn-wrap">
      <h2>Bring candidates and job requirements together</h2>
      <div className="jn-match">
        <div className="jn-col">
          {PEOPLE.map((c, i) => (
            <button type="button" key={c.name} className="jn-card" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <b>{c.name}</b><span>{c.role}</span><span>{c.status}</span>
            </button>
          ))}
        </div>
        <div className="jn-core jn-beam" aria-hidden="true">AI</div>
        <div className="jn-card" aria-live="polite">
          <b>Backend engineer: requirements</b>
          <ul className="jn-chips">{NEEDS.map((n) => <li key={n} className={p.skills.includes(n) ? 'hit' : ''}>{n}{p.skills.includes(n) ? ' ✓' : ' (not listed)'}</li>)}</ul>
          <span>{p.name} lists {NEEDS.filter((n) => p.skills.includes(n)).length} of {NEEDS.length} required skills.</span>
          <Sample />
        </div>
      </div>
    </section>
  );
}

function Interview() {
  const [ref, i, setI] = useTicker(QUESTIONS.length, 4000);
  return (
    <section ref={ref} id="how-it-works" className="jn-dark jn-sec">
      <div className="jn-wrap jn-two">
        <div>
          <h2>A structured interview, on the candidate’s time</h2>
          <p>Candidates join from their own link and answer role-specific questions. Each answer is kept with its question for review.</p>
        </div>
        <div className="jn-panel">
          <div className="jn-orb" aria-hidden="true" />
          <p className="jn-q" key={i}>{QUESTIONS[i]}</p>
          <div className="jn-wave" aria-hidden="true">{Array.from({ length: 36 }, (_, n) => <i key={n} style={{ '--i': n % 9 }} />)}</div>
          <div className="jn-row">{QUESTIONS.map((q, n) => <button type="button" key={q} className="jn-seg" aria-label={`Question ${n + 1}`} aria-pressed={n <= i} onClick={() => setI(n)} />)}</div>
          <Sample />
        </div>
      </div>
    </section>
  );
}

function Monitoring() {
  const [sel, setSel] = useState(1);
  const live = [['Candidate A', 100, 'Completed'], ['Candidate B', 60, 'In progress'], ['Candidate C', 0, 'Not started']];
  return (
    <section id="monitoring" className="jn-sec jn-wrap">
      <h2>See interviews while they happen</h2>
      <p className="jn-lede">Follow interviews in progress, review reported events and join the live video.</p>
      <div className="jn-dash">
        <div className="jn-col">
          {live.map(([n, v, s], k) => (
            <button type="button" key={n} className="jn-card" aria-pressed={k === sel} onClick={() => setSel(k)}>
              <b>{n}</b><span>{s}</span><i className="jn-bar" style={{ '--w': `${v}%` }} />
            </button>
          ))}
        </div>
        <div className="jn-card">
          <b>{live[sel][0]}: event history</b>
          <span>{['Joined, answered all questions, submitted.', 'Joined, answering question 2 of 3.', 'Invitation sent. No events reported yet.'][sel]}</span>
          <div className="jn-video">{sel === 1 ? 'Live video preview' : 'No live video'}</div>
          <Sample />
        </div>
      </div>
    </section>
  );
}

function Evaluation() {
  const [ref, i] = useTicker(2, 3500);
  const rows = [['Technical', 86, 72], ['Communication', 80, 88], ['Problem solving', 84, 70]];
  return (
    <section ref={ref} id="reports" className="jn-sec jn-wrap jn-two">
      <div>
        <h2>From conversation to a report you can compare</h2>
        <p className="jn-lede">Summaries, skill scores, status and side-by-side comparison in one place. HireIQ supports the decision; your recruiters make it.</p>
      </div>
      <div className="jn-card">
        <b>Candidate {i ? 'B' : 'A'}</b>
        <span>{i ? 'Explains trade-offs clearly; less depth on system design.' : 'Strong system design; answers could be more concise.'}</span>
        {rows.map(([l, a, b]) => <div key={l}><span>{l}: {i ? b : a}</span><i className="jn-bar" style={{ '--w': `${i ? b : a}%` }} /></div>)}
        <span>Status: awaiting recruiter review</span>
        <Sample />
      </div>
    </section>
  );
}

function Pipeline() {
  const [ref, i, setI] = useTicker(STEPS.length, 2600);
  return (
    <section ref={ref} id="workflow" className="jn-sec jn-wrap">
      <h2>One path from job to decision</h2>
      <ol className="jn-pipe" style={{ '--w': `${(i / (STEPS.length - 1)) * 100}%` }}>
        {STEPS.map(([t], n) => <li key={t}><button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => setI(n)}><i>{n + 1}</i>{t}</button></li>)}
      </ol>
      <p className="jn-lede">{STEPS[i][1]}</p>
    </section>
  );
}

export default function Journey({ onBookDemo }) {
  return (
    <>
      <Challenge />
      <Matching />
      <Interview />
      <Monitoring />
      <Evaluation />
      <Pipeline />
      <section id="faq" className="jn-sec jn-wrap">
        <h2>Questions</h2>
        {FAQ.map(({ q, a }) => <details key={q} className="jn-faq"><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section id="demo" className="jn-dark jn-cta">
        <div className="jn-core" aria-hidden="true">AI</div>
        <h2>The next era of hiring starts here.</h2>
        <button type="button" className="hq-btn hq-btn-light" onClick={onBookDemo}>Book a live demo <ArrowRight size={16} aria-hidden="true" /></button>
      </section>
    </>
  );
}