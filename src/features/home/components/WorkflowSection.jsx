import { useRef } from 'react';
import useInView from '@/hooks/useInView';
import { STEPS } from '../content';

// The eight steps light up one after another the first time the section scrolls into view.
export default function WorkflowSection() {
  const ref = useRef(null);
  const seen = useInView(ref, { threshold: 0.25 });

  return (
    <section id="how-it-works" className="hx-flow hq-section">
      <div className="hx-flow-glow" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="hq-h2 max-w-2xl">A smarter hiring workflow in 8 steps</h2>
        <p className="hx-flow-lede">
          From a job description to a confident offer, each step hands its result to the next.
        </p>

        <ol ref={ref} className={`hx-steps ${seen ? 'is-seen' : ''}`}>
          {STEPS.map(({ Icon, title, text, highlight }, i) => (
            <li
              key={title}
              className={`hx-step ${highlight ? 'hx-step-last' : ''}`}
              style={{ '--i': i, '--c': i % 4 }}
            >
              <span className="hx-step-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <span className="hx-step-ico">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="hq-h3">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
