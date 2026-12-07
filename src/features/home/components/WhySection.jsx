import Reveal from './Reveal';
import { WHY } from '../content';

export default function WhySection() {
  return (
    <section id="why-hireiq" className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-20 sm:px-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Why leading companies choose HireIQ
        </h2>
        <p className="mt-3 text-base text-ink-soft">
          Less repetitive work for recruiters, and a consistent experience for every candidate.
        </p>
      </div>

      <ul className="divide-y divide-line lg:col-span-3">
        {WHY.map(({ Icon, title, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 50}>
              <div className="flex gap-4 py-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{text}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
