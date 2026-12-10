import { CheckCircle2, Clock, Mic, PhoneCall, User } from 'lucide-react';

const SCORES = [
  { label: 'Communication', value: 92 },
  { label: 'Technical', value: 88 },
  { label: 'Confidence', value: 84 },
];
const BARS = Array.from({ length: 30 }, (_, i) => i);

// Each .hx-layer sits at its own depth (--z). Mouse and scroll rotate the whole rig, so the
// layers slide against each other. The scene is decorative: the sr-only text describes it.
function Layer({ z, d = 0, className = '', children }) {
  return (
    <div className={`hx-layer ${className}`} style={{ '--z': `${z}px` }}>
      <div className="hx-layer-in" style={{ '--d': d }}>
        {children}
      </div>
    </div>
  );
}

export default function HeroScene() {
  return (
    <div className="hx-scene">
      <p className="sr-only">
        Illustration of a live AI voice interview for a senior frontend engineer. The AI asks about a
        page the candidate made faster, and the candidate scores 92 for communication, 88 for
        technical skill and 84 for confidence. The AI recommends a strong hire, in the top 8% of
        matches, with an overall score of 91. Time to shortlist is 18 minutes, and the platform is
        calling 1,240 candidates in parallel in 4 languages. Sample with illustrative data.
      </p>

      <div aria-hidden="true" className="hx-float">
        <div className="hx-rig">
          <Layer z={-170} className="hx-plate hx-plate-far"><div className="hx-plate-face" /></Layer>
          <Layer z={-90} d={1} className="hx-plate"><div className="hx-plate-face" /></Layer>

          <div className="hx-layer hx-layer-flow" style={{ '--z': '0px' }}>
            <div className="hx-layer-in" style={{ '--d': 2 }}>
              <div className="hx-panel">
                <div className="flex items-center gap-3">
                  <span className="hx-badge"><Mic className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="m-0 text-base font-semibold leading-tight">AI voice interview</p>
                    <p className="m-0 truncate text-sm hq-muted">Senior frontend engineer</p>
                  </div>
                  <span className="hx-live">Live</span>
                </div>

                <div className="hx-wave">
                  {BARS.map((i) => (
                    <span key={i} style={{ height: `${28 + ((i * 37) % 68)}%`, animationDelay: `${(i % 7) * 0.12}s` }} />
                  ))}
                </div>

                <ol className="hx-lines">
                  <li className="hx-tline" style={{ '--i': 0 }}>
                    <span className="hx-who hx-who-ai">AI</span>
                    <p>Tell me about a page you made faster.</p>
                  </li>
                  <li className="hx-tline" style={{ '--i': 1 }}>
                    <span className="hx-who"><User className="h-4 w-4" /></span>
                    <div>
                      <p>
                        We split the dashboard bundle and lazy-loaded the charts, so{' '}
                        <mark className="hx-mark" style={{ '--md': '2.6s' }}>load time fell from 6 seconds to 1.8</mark>.
                        Then I wrote it up so{' '}
                        <mark className="hx-mark" style={{ '--md': '3.3s' }}>the whole team could repeat it</mark>.
                      </p>
                      <div className="hx-tags">
                        <span className="hx-tag">Technical 88</span>
                        <span className="hx-tag">Communication 92</span>
                      </div>
                    </div>
                  </li>
                </ol>

                <dl className="hx-scores">
                  {SCORES.map(({ label, value }, i) => (
                    <div key={label} className="hx-score-row">
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                      <span className="hx-gauge"><span style={{ '--w': `${value}%`, '--i': i }} /></span>
                    </div>
                  ))}
                </dl>

                <div className="hx-rec">
                  <CheckCircle2 className="h-6 w-6 shrink-0" style={{ color: 'var(--hq-green)' }} />
                  <div>
                    <p className="text-sm hq-muted">AI recommendation</p>
                    <p className="font-semibold">Strong hire, top 8% match</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Layer z={70} d={3} className="hx-ringcard-pos">
            <div className="hx-ringcard">
              <div className="hx-mini-ring"><span>91</span></div>
              <div>
                <p className="hx-chip-label">Overall score</p>
                <p className="hx-chip-value">Strong hire</p>
              </div>
            </div>
          </Layer>

          <Layer z={110} d={4} className="hx-chip-a-pos">
            <div className="hx-chip">
              <span className="hx-chip-icon"><Clock className="h-4 w-4" /></span>
              <div>
                <p className="hx-chip-label">Time to shortlist</p>
                <p className="hx-chip-value">18 min</p>
              </div>
            </div>
          </Layer>

          <Layer z={140} d={5} className="hx-chip-b-pos">
            <div className="hx-chip">
              <span className="hx-chip-icon"><PhoneCall className="h-4 w-4" /></span>
              <div>
                <p className="hx-chip-value">Calling 1,240 candidates</p>
                <p className="hx-chip-label">In parallel, 4 languages</p>
              </div>
            </div>
          </Layer>

          <Layer z={170} d={6} className="hx-orb-pos hx-orb-1"><span className="hx-orb" /></Layer>
          <Layer z={50} d={7} className="hx-orb-pos hx-orb-2"><span className="hx-orb" /></Layer>
          <Layer z={-40} d={8} className="hx-orb-pos hx-orb-3"><span className="hx-orb" /></Layer>
        </div>
      </div>
      <p className="hx-caption">Sample interview with illustrative data.</p>
    </div>
  );
}
