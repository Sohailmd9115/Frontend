import { useEffect, useRef, useState } from 'react';
import './chapters.css';
import Scene3D from './Scene3D';

/* 0..1 progress through a tall section; 1 when reduced motion is on. */
function useProgress() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setP(1);
    const on = () => {
      const r = ref.current.getBoundingClientRect();
      setP(Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight))));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return [ref, p];
}

const Scene = ({ id, innerRef, length, dark, children }) => (
  <section id={id} ref={innerRef} className={`ch ${dark ? 'ch-dark' : ''}`} style={{ height: `${length}vh` }}>
    <div className="ch-pin">{children}</div>
  </section>
);

function ProblemToOrder() {
  const [ref, p] = useProgress();
  const met = p > 0.45;
  return (
    <Scene id="problem" innerRef={ref} length={300}>
      <p className="ch-lead">Behind every resume is a person. Behind every great hire is a better conversation.</p>
      <h1 key={String(met)} className="ch-flip">{met ? 'What if every candidate had a chance to be heard?' : 'Great talent gets lost in the process.'}</h1>
      <p>{met ? 'HireIQ brings AI interviews, candidate information and recruitment workflows together.' : 'Hundreds of applicants, limited time, and the same screening call again and again.'}</p>
    </Scene>
  );
}

const TALK = [
  ['AI', 'Tell me about a project you are proud of.'],
  ['Candidate', 'I rebuilt our support team’s ticket dashboard.'],
  ['AI', 'What was your part in it?'],
  ['Candidate', 'I designed the screens and wrote the front end.'],
];

function Interview() {
  const [ref, p] = useProgress();
  const step = Math.min(TALK.length, 1 + Math.floor(p * 4.5));
  return (
    <Scene id="how-it-works" innerRef={ref} length={320} dark>
      <h2>Every interview. Consistent. Intelligent. Meaningful.</h2>
      <p>HireIQ runs the structured first screening, so recruiters don’t have to repeat it.</p>
      <div className={`ch-orb ${step % 2 === 0 ? 'ch-you' : ''}`} aria-hidden="true"><span /><span /><span /></div>
      <div className={`ch-wave ${step % 2 === 0 ? 'ch-you' : ''}`} aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * -0.13}s` }} />)}
      </div>
      <div className="ch-cols">
        <ol className="ch-talk">
          {TALK.slice(0, step).map(([who, text]) => <li key={text} className={who === 'AI' ? '' : 'ch-you'}><b>{who}</b>{text}</li>)}
        </ol>
        <dl className="ch-panel">
          <dt>Project</dt><dd>{step > 1 ? 'Support ticket dashboard' : 'Listening'}</dd>
          <dt>Role</dt><dd>{step > 3 ? 'Screen design and front end' : 'Not yet asked'}</dd>
          <dt>Progress</dt><dd><progress value={step} max={TALK.length} /></dd>
        </dl>
      </div>
      <small>Sample conversation for illustration.</small>
    </Scene>
  );
}

const STAGES = [
  ['Interview conversation', 'Questions and answers, captured as they happen.'],
  ['Structured evaluation', 'Responses grouped against the role’s criteria.'],
  ['Candidate insights', 'The relevant points, easy to find.'],
  ['Recruiter review', 'You read, compare and judge.'],
];

function Intelligence() {
  const [ref, p] = useProgress();
  return (
    <Scene id="reports" innerRef={ref} length={220}>
      <h2>See more than a piece of paper.</h2>
      <ol className="ch-flow">
        {STAGES.map(([t, d], i) => <li key={t} className={p >= i * 0.25 ? 'on' : ''}><b>{t}</b><span>{d}</span></li>)}
      </ol>
    </Scene>
  );
}

const PEOPLE = [['Candidate A', 'Interview live'], ['Candidate B', 'Report ready'], ['Candidate C', 'Invited']];

function Control() {
  const [pick, setPick] = useState({});
  return (
    <section id="platform" className="ch ch-block">
      <h2>AI brings the intelligence. You make the decision.</h2>
      <p>Monitor live interviews, compare candidates, read reports and record the final call.</p>
      <div className="ch-panel ch-board">
        {PEOPLE.map(([name, status]) => (
          <div key={name} className="ch-row">
            <b>{name}</b><span>{pick[name] || status}</span>
            {status === 'Report ready' && ['Shortlisted', 'Not selected'].map((d) => (
              <button key={d} type="button" aria-pressed={pick[name] === d} onClick={() => setPick({ [name]: d })}>{d === 'Shortlisted' ? 'Shortlist' : 'Decline'}</button>
            ))}
          </div>
        ))}
      </div>
      <small>Demo dashboard with sample candidates.</small>
    </section>
  );
}

const PATH = ['Create job', 'Invite candidates', 'AI interview', 'Evaluate', 'Review', 'Hire'];

export default function Chapters({ onBookDemo }) {
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((x) => x.target.classList.toggle('in', x.isIntersecting)), { threshold: 0.2 });
    document.querySelectorAll('.ch h2, .ch-board, .ch-path, .ch-cta').forEach((el) => { el.classList.add('ch-rise'); io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <>
      <Scene3D />
      <ProblemToOrder />
      <Interview />
      <Intelligence />
      <Control />
      <section id="why-hireiq" className="ch ch-block">
        <h2>One platform. Every conversation. Better decisions.</h2>
        <ol className="ch-path">{PATH.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      <section id="demo" className="ch ch-block ch-dark">
        <h2>The future of hiring starts with a conversation.</h2>
        <p>Give every candidate an opportunity to be heard and every recruiter the intelligence to make better decisions.</p>
        <button type="button" className="ch-cta" onClick={onBookDemo}>Book a Demo</button>
      </section>
    </>
  );
}