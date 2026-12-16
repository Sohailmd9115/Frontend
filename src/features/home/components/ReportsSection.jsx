import { useRef } from 'react';
import { Check } from 'lucide-react';
import useInView from '@/hooks/useInView';
import Reveal from '@/components/common/Reveal';
import Tilt3D from './Tilt3D';
import { useCountUp } from './CountUp';
import { ASSESSMENT, REPORT_ITEMS } from '../content';

function ScoreBar({ label, value }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  return (
    <div ref={ref}>
      <div className="flex justify-between text-base">
        <span className="hq-muted">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="hq-gauge mt-2">
        <div className="hq-bar-fill" style={{ width: seen ? `${value}%` : '0%' }} />
      </div>
    </div>
  );
}

export default function ReportsSection() {
  const a = ASSESSMENT;
  const ref = useRef(null);
  const seen = useInView(ref, { threshold: 0.35 });
  const overall = useCountUp(a.overall, seen, 1400);

  return (
    <section id="reports" className="hq-surface hq-section">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-5">
          <h2 className="hq-h2">Interview reports your recruiters can act on</h2>
          <p className="hq-lede mt-5">
            Every interview automatically produces a structured AI assessment, built from the
            candidate’s actual answers. No spreadsheets, no manual scoring.
          </p>

          <ul className="hq-checks">
            {REPORT_ITEMS.map((item) => (
              <li key={item}>
                <span className="hq-check">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <p className="hq-pull">The AI recommends. Your team decides.</p>
        </div>

        <div className="lg:col-span-7">
          <Reveal>
            <Tilt3D max={5} className="hx-reportwrap">
              <span className="hx-sheet hx-sheet-2" aria-hidden="true" />
              <span className="hx-sheet hx-sheet-1" aria-hidden="true" />
              <div ref={ref} className="hq-report hx-report">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="hq-muted text-sm">Candidate assessment</p>
                    <p className="hq-serif mt-1 text-[1.75rem] leading-tight">{a.name}</p>
                    <p className="hq-muted">{a.role}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hq-muted text-sm">Overall</span>
                    <div className="hq-ring hx-ring" style={{ '--v': seen ? a.overall : 0 }}>
                      <span>{overall}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid gap-5">
                  {a.scores.map((s) => (
                    <ScoreBar key={s.label} {...s} />
                  ))}
                </div>

                <div className="hq-split">
                  <div>
                    <p className="m-0 font-semibold" style={{ color: 'var(--hq-green)' }}>Strengths</p>
                    <p>{a.strengths}</p>
                  </div>
                  <div>
                    <p className="m-0 font-semibold" style={{ color: 'var(--hq-brass-dark)' }}>To develop</p>
                    <p>{a.develop}</p>
                  </div>
                </div>
                <p className="hq-caption">Sample report with illustrative data.</p>
              </div>
            </Tilt3D>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
