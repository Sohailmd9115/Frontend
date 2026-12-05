import { useRef } from 'react';
import { Check } from 'lucide-react';
import Tilt from './Tilt';
import Reveal from './Reveal';
import useInView from '@/hooks/useInView';
import { ASSESSMENT, REPORT_ITEMS } from '../content';

function ScoreBar({ label, value }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  return (
    <div ref={ref}>
      <div className="flex justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold text-white">{value}</span>
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-slate-700">
        <div
          className="h-full rounded-full bg-indigo-400 transition-[width] duration-1000 ease-out motion-reduce:transition-none"
          style={{ width: seen ? `${value}%` : '0%' }}
        />
      </div>
    </div>
  );
}

export default function ReportsSection() {
  const a = ASSESSMENT;
  return (
    <section id="reports" className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Interview reports your recruiters can act on
          </h2>
          <p className="mt-3 max-w-xl text-base text-ink-soft">
            Every interview automatically produces a structured AI assessment, built from the
            candidate’s actual answers. No spreadsheets, no manual scoring.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {REPORT_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-white">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm font-medium text-ink">The AI recommends. Your team decides.</p>
        </div>

        <Reveal>
          <Tilt max={6} className="rounded-3xl border border-slate-700 bg-slate-800 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-300">Candidate assessment</p>
                <p className="mt-1 text-lg font-semibold text-white">{a.name}</p>
                <p className="text-sm text-slate-300">{a.role}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-300">Overall</p>
                <p className="text-4xl font-bold text-white">{a.overall}</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {a.scores.map((s) => (
                <ScoreBar key={s.label} {...s} />
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                <p className="text-sm font-semibold text-success">Strengths</p>
                <p className="mt-1 text-sm text-slate-200">{a.strengths}</p>
              </div>
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                <p className="text-sm font-semibold text-indigo-300">To develop</p>
                <p className="mt-1 text-sm text-slate-200">{a.develop}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">Sample report with illustrative data.</p>
          </Tilt>
        </Reveal>
      </div>
    </section>
  );
}
