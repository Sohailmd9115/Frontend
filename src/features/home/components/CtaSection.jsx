import { ArrowRight } from 'lucide-react';
import { BOOK_DEMO_HREF } from '../content';

export default function CtaSection() {
  return (
    <section className="hq-section">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="hq-cta-panel hq-dark grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <h2 className="hq-display">See HireIQ on your own roles</h2>
            <p className="hq-lede mt-5">
              Book a live demo to see AI screening, interviews and reports in action.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <a href={BOOK_DEMO_HREF} target="_blank" rel="noopener noreferrer" className="hq-btn hq-btn-light">
              Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
