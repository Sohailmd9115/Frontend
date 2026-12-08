import { STEPS } from '../content';

export default function WorkflowSection() {
  return (
    <section id="how-it-works" className="hq-dark hq-section">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="hq-h2 max-w-2xl">A smarter hiring workflow in 8 steps</h2>

        <ol className="hq-steps">
          {STEPS.map(({ Icon, title, text, highlight }, i) => (
            <li key={title} className={`hq-step ${highlight ? 'hq-step-last' : ''}`}>
              <span className="hq-step-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="hq-h3">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
                {title}
              </h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
