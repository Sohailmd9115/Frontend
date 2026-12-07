import Reveal from './Reveal';
import Tilt from './Tilt';
import { PLATFORM } from '../content';

export default function PlatformSection() {
  return (
    <section id="platform" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        One AI platform for complete hiring automation
      </h2>
      <p className="mt-3 max-w-2xl text-base text-ink-soft">
        From the first resume to the final decision, every step runs in the same place.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORM.map(({ Icon, title, text }, i) => (
          <Reveal key={title} delay={(i % 3) * 80} className="h-full">
            <Tilt className="h-full rounded-card border border-line bg-surface p-6 hover:shadow-xl">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{text}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
