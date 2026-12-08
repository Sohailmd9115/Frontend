import { ArrowRight } from 'lucide-react';
import HeroTranscript from './HeroTranscript';
import { BOOK_DEMO_HREF, STATS } from '../content';

export default function Hero() {
  return (
    <section className="hq-hero">
      <div className="mx-auto grid max-w-6xl gap-16 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-6">
          <h1 className="hq-display">Hire the right people, 10× faster.</h1>
          <p className="hq-lede mt-7">
            HireIQ is an AI interview platform for recruitment teams. It screens candidates with AI
            calling agents, runs structured interviews, and scores everyone against the same criteria
            so your team can shortlist faster.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={BOOK_DEMO_HREF} target="_blank" rel="noopener noreferrer" className="hq-btn hq-btn-primary">
              Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#how-it-works" className="hq-btn hq-btn-outline">
              See how it works
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroTranscript />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ul className="hq-stats">
          {STATS.map(({ value, label }) => (
            <li key={label}>
              <span className="hq-stat-num">{value}</span>
              <span className="hq-stat-label">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
