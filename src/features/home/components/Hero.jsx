import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import HeroScene from './HeroScene';
import CountUp from './CountUp';
import useSceneMotion from '../hooks/useSceneMotion';
import { HERO_POINTS, STATS } from '../content';

export default function Hero({ onBookDemo }) {
  const ref = useRef(null);
  useSceneMotion(ref);

  return (
    <section ref={ref} className="hx-hero">
      <div className="hx-aurora" aria-hidden="true" />
      <div className="hx-floor" aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-14 pb-12 pt-14 lg:grid-cols-12 lg:items-center lg:gap-6 lg:pb-16 lg:pt-20">
          <div className="lg:col-span-6">
            <h1 className="hx-title hq-display">
              <span className="hx-line"><span className="hx-line-in" style={{ '--l': 0 }}>Hire the right people,</span></span>
              <span className="hx-line"><span className="hx-line-in" style={{ '--l': 1 }}>10× faster.</span></span>
            </h1>
            <p className="hx-lede hq-lede mt-7">
              HireIQ is an AI interview platform for recruitment teams. It screens candidates with AI
              calling agents, runs structured interviews, and scores everyone against the same
              criteria so your team can shortlist faster.
            </p>
            <div className="hx-cta-row mt-10 flex flex-wrap gap-3">
              <button type="button" onClick={onBookDemo} className="hx-btn hx-btn-glow">
                Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a href="#how-it-works" className="hx-btn hx-btn-ghost">See how it works</a>
            </div>
            <ul className="hx-points">
              {HERO_POINTS.map(({ Icon, text }) => (
                <li key={text}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <HeroScene />
          </div>
        </div>

        <ul className="hx-stats">
          {STATS.map(({ to, suffix, label }) => (
            <li key={label} className="hx-stat">
              <CountUp to={to} suffix={suffix} className="hx-stat-num" />
              <span className="hx-stat-label">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
