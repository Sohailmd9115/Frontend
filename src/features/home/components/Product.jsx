import { useEffect, useRef, useState } from 'react';

// Maps scroll position through a section to a step number.
function useScrollStep(count) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const update = () => {
      const r = ref.current.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / (r.height - window.innerHeight * 0.4);
      setStep(Math.min(count - 1, Math.max(0, Math.floor(p * count))));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [count]);
  return [ref, step, setStep];
}

const QA = [
  ['Tell me about a project you are proud of.', 'Describes a dashboard rebuild and their own part in it.'],
  ['How did you handle a disagreement in your team?', 'Explains the trade-off and how the team decided.'],
  ['How would you debug a slow page?', 'Starts by measuring, then narrows down the cause.'],
  ['Why does this role interest you?', 'Links past work to the job description.'],
];
const SCORES = [['Communication', 82], ['Technical ability', 74], ['Confidence', 68], ['Role compatibility', 79]];

export function Interviewer() {
  const [ref, q, setQ] = useScrollStep(QA.length);
  return (
    <section id="interviewer" ref={ref} className="lp-dark lp-pin" style={{ '--len': '260vh' }}>
      <div className="lp-stick">
        <h2>Meet your AI interviewer.</h2>
        <div className="lp-console">
          <ol>{QA.map(([text], i) => <li key={text}><button type="button" aria-pressed={i === q} onClick={() => setQ(i)}>{text}</button></li>)}</ol>
          <div className="lp-call">
            <p className="lp-live">Interview in progress · question {q + 1} of {QA.length}</p>
            <div className="lp-wave" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
            <h3>{QA[q][0]}</h3>
            <p key={q} className="lp-rise">{QA[q][1]}</p>
          </div>
          <div>
            {SCORES.map(([label, v]) => <div key={label} className="lp-bar">{label}<i style={{ width: `${(v * (q + 1)) / QA.length}%` }} /></div>)}
            <small>Sample interview. Not real candidate data.</small>
          </div>
        </div>
      </div>
    </section>
  );
}

const ROWS = [['Candidate A', 86, 78, 81, 'Shortlisted'], ['Candidate B', 72, 88, 70, 'In review'], ['Candidate C', 64, 69, 75, 'Invited back']];

export function Insights() {
  return (
    <section id="insights" className="lp-sec">
      <h2>A conversation goes in. <span>A clear comparison comes out.</span></h2>
      <div className="lp-report">
        <blockquote>“Explains trade-offs clearly and measures before changing code. Ask about system design next.”<cite>Example interview summary</cite></blockquote>
        <div className="lp-scroll">
          <table>
            <caption>Illustrative data, not from the platform</caption>
            <thead><tr><th>Candidate</th><th>Communication</th><th>Technical</th><th>Role fit</th><th>Status</th></tr></thead>
            <tbody>{ROWS.map(([n, a, b, c, s]) => <tr key={n}><th>{n}</th>{[a, b, c].map((v, i) => <td key={i}>{v}<i style={{ width: `${v}%` }} /></td>)}<td><span>{s}</span></td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const TOOLS = [
  ['Jobs', 'Create a role once and screen everyone against it.', ['Job details', 'Requirements', 'Interview questions']],
  ['Invitations', 'Invite one candidate, or upload a CSV or Excel file.', ['Single invite', 'Bulk upload', 'Preview before sending']],
  ['Scheduling', 'Set when interviews happen and reschedule when plans change.', ['Pick a time', 'Send the link', 'Reschedule']],
  ['Live monitoring', 'See which interviews are running now.', ['Live interviews', 'Status', 'Notifications']],
  ['Evaluation', 'Review scores and evidence, then record your decision.', ['Results', 'Candidate detail', 'Final decision']],
];

export function Teams() {
  const [tab, setTab] = useState(0);
  const [, text, items] = TOOLS[tab];
  return (
    <section id="teams" className="lp-sec lp-teams">
      <h2>Built for recruitment teams.</h2>
      <div className="lp-tabs">{TOOLS.map(([name], i) => <button key={name} type="button" aria-pressed={i === tab} onClick={() => setTab(i)}>{name}</button>)}</div>
      <div key={tab} className="lp-window lp-rise">
        <p>{text}</p>
        <ul>{items.map((t, i) => <li key={t}><b>{i + 1}</b>{t}</li>)}</ul>
      </div>
    </section>
  );
}

const PATH = ['Create job', 'Invite candidates', 'Conduct AI interviews', 'Evaluate responses', 'Review insights', 'Make hiring decisions'];

export function Journey() {
  const [ref, step] = useScrollStep(PATH.length);
  return (
    <section id="journey" ref={ref} className="lp-pin" style={{ '--len': '240vh' }}>
      <div className="lp-stick">
        <h2>One connected hiring journey.</h2>
        <ol className="lp-path" style={{ '--p': step / (PATH.length - 1) }}>
          {PATH.map((t, i) => <li key={t} className={i <= step ? 'on' : ''}>{t}</li>)}
        </ol>
      </div>
    </section>
  );
}