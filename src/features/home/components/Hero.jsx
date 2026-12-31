import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import CandidateField from './CandidateField';
import HeroRing from './HeroRing';
import CountUp from './CountUp';
import useSceneMotion from '../hooks/useSceneMotion';
import { STATS } from '../content';

export default function Hero({ onBookDemo }) {
  const ref = useRef(null);
  useSceneMotion(ref);

  return (
    <section ref={ref} className="rd-hero">
      <div className="rd-arc" aria-hidden="true" />
      <CandidateField />
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6">
        <h1 className="rd-title">More candidates heard <span>Fewer hours spent.</span></h1>
        <p className="rd-lede">
          HireIQ calls, interviews and scores every candidate the same way, so your team only
          spends time on the shortlist.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onBookDemo} className="hq-btn hq-btn-primary">
            Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <a href="#screening" className="hq-btn hq-btn-outline">Watch the screening</a>
        </div>
        <HeroRing />
        <p className="rd-note">Drag to spin, click a card to bring it forward. Sample candidates, illustrative data.</p>
        <ul className="rd-stats">
          {STATS.map(({ to, suffix, label }) => (
            <li key={label}>
              <CountUp to={to} suffix={suffix} className="rd-num" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}