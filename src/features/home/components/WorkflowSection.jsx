import Reveal from './Reveal';
import { STEPS } from '../content';

export default function WorkflowSection() {
  return (
    <section id="how-it-works" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          A smarter hiring workflow in 8 steps
        </h2>

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, text, highlight }, i) => (
            <li key={title}>
              <Reveal delay={(i % 4) * 90} className="h-full">
                <div
                  className={`h-full rounded-card border p-5 ${
                    highlight ? 'border-primary bg-primary-light' : 'border-line bg-canvas'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        highlight ? 'bg-primary text-white' : 'bg-primary-light text-primary'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-2xl font-bold text-ink-soft" aria-hidden="true">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm text-ink-soft">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
