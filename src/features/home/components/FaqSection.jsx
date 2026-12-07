import { ChevronDown } from 'lucide-react';
import { FAQ } from '../content';

export default function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Questions teams ask before they start
      </h2>
      <div className="mt-8 divide-y divide-line rounded-card border border-line bg-surface">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="px-5 py-4">
            <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-semibold text-ink">
              {q}
              <ChevronDown className="h3d-chevron h-5 w-5 shrink-0 text-ink-soft" aria-hidden="true" />
            </summary>
            <p className="mt-3 text-sm text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
