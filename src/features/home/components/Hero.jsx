import { ArrowRight } from 'lucide-react';
import HeroScene from './HeroScene';
import { BOOK_DEMO_HREF, STATS } from '../content';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-sidebar text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 60% at 78% 38%, rgba(79,70,229,0.38), transparent 70%), radial-gradient(40% 40% at 8% 92%, rgba(2,132,199,0.2), transparent 70%)',
        }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:pb-20 lg:pt-20">
        <div>
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[56px]">
            Hire the right people, 10× faster.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            HireIQ is an AI interview platform for recruitment teams. It screens candidates with AI
            calling agents, runs structured interviews, and scores everyone against the same criteria
            so your team can shortlist faster.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={BOOK_DEMO_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-medium text-white hover:bg-primary-hover"
            >
              Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-slate-500 px-6 text-base font-medium text-white hover:bg-white/10"
            >
              See how it works
            </a>
          </div>
        </div>

        <HeroScene />
      </div>

      <ul className="relative mx-auto grid max-w-6xl gap-3 px-4 pb-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {STATS.map(({ value, label }) => (
          <li key={label} className="flex items-baseline gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3">
            <span className="text-xl font-bold text-white">{value}</span>
            <span className="text-sm text-slate-300">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
