import { ArrowRight } from 'lucide-react';
import { BOOK_DEMO_HREF } from '../content';

export default function CtaSection() {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-3xl bg-sidebar px-6 py-14 text-center sm:px-12">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
          See HireIQ on your own roles
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-slate-300">
          Book a live demo to see AI screening, interviews and reports in action.
        </p>
        <a
          href={BOOK_DEMO_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-medium text-white hover:bg-primary-hover"
        >
          Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}