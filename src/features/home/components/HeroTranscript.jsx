import { CheckCircle2, Clock, Mic, PhoneCall, User } from 'lucide-react';

const SCORES = [
  { label: 'Communication', value: 92 },
  { label: 'Technical', value: 88 },
  { label: 'Confidence', value: 84 },
];
const BARS = Array.from({ length: 30 }, (_, i) => i);

// The hero: a live interview workspace. The panel rises once, the transcript lines appear in
// turn and the key phrases are underlined. Decorative, so it is hidden from screen readers and
// described in the sr-only paragraph instead.
export default function HeroTranscript() {
  return (
    <div className="hq-stage">
      <p className="sr-only">
        Illustration of a live AI voice interview for a senior frontend engineer. The AI asks about a
        page the candidate made faster, key phrases in the answer are underlined, and the candidate
        scores 92 for communication, 88 for technical skill and 84 for confidence. The AI recommends a
        strong hire, in the top 8% of matches. Time to shortlist is 18 minutes, and the platform is
        calling 1,240 candidates in parallel in 4 languages. Sample with illustrative data.
      </p>

      <div aria-hidden="true" className="hq-panel">
        <div className="flex items-center gap-3">
          <span className="hq-badge"><Mic className="h-5 w-5" /></span>
          <div className="min-w-0">
            <p className="m-0 text-base font-semibold leading-tight">AI voice interview</p>
            <p className="m-0 truncate text-sm hq-muted">Senior frontend engineer</p>
          </div>
          <span className="hq-live">Live</span>
        </div>

        <div className="hq-wave">
          {BARS.map((i) => (
            <span key={i} style={{ height: `${28 + ((i * 37) % 68)}%`, animationDelay: `${(i % 7) * 0.12}s` }} />
          ))}
        </div>

        <ol className="hq-lines">
          <li className="hq-line" style={{ '--i': 0 }}>
            <span className="hq-who hq-who-ai">AI</span>
            <p>Tell me about a page you made faster.</p>
          </li>
          <li className="hq-line" style={{ '--i': 1 }}>
            <span className="hq-who"><User className="h-4 w-4" /></span>
            <div>
              <p>
                We split the dashboard bundle and lazy-loaded the charts, so{' '}
                <mark className="hq-mark" style={{ '--d': '2.3s' }}>load time fell from 6 seconds to 1.8</mark>.
                Then I wrote it up so{' '}
                <mark className="hq-mark" style={{ '--d': '3s' }}>the whole team could repeat it</mark>.
              </p>
              <div className="hq-tags">
                <span className="hq-tag">Technical 88</span>
                <span className="hq-tag">Communication 92</span>
              </div>
            </div>
          </li>
        </ol>

        <dl className="hq-scores">
          {SCORES.map(({ label, value }) => (
            <div key={label} className="hq-score-row">
              <dt>{label}</dt>
              <dd className="order-3">{value}</dd>
              <span className="hq-gauge"><span style={{ width: `${value}%` }} /></span>
            </div>
          ))}
        </dl>

        <div className="hq-rec">
          <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: 'var(--hq-green)' }} />
          <div>
            <p className="text-sm hq-muted">AI recommendation</p>
            <p className="font-semibold">Strong hire, top 8% match</p>
          </div>
        </div>

        <p className="hq-caption">Sample interview with illustrative data.</p>
      </div>

      <div aria-hidden="true" className="hq-notes">
        <div className="hq-chip hq-chip-a">
          <span className="hq-chip-icon"><Clock className="h-4 w-4" /></span>
          <div>
            <p className="hq-chip-label">Time to shortlist</p>
            <p className="hq-chip-value">18 min</p>
          </div>
        </div>
        <div className="hq-chip hq-chip-b">
          <span className="hq-chip-icon"><PhoneCall className="h-4 w-4" /></span>
          <div>
            <p className="hq-chip-value">Calling 1,240 candidates</p>
            <p className="hq-chip-label">In parallel, 4 languages</p>
          </div>
        </div>
      </div>
    </div>
  );
}
