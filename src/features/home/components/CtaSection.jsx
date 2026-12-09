import { ArrowRight } from 'lucide-react';

export default function CtaSection({ onBookDemo }) {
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
            <button type="button" onClick={onBookDemo} className="hq-btn hq-btn-light">
              Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}