import { ArrowRight } from 'lucide-react';
import Reveal from '@/components/common/Reveal';

export default function CtaSection({ onBookDemo }) {
  return (
    <section className="hq-surface hq-section">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="hx-cta">
            <div className="hx-orbit" aria-hidden="true">
              <span className="hx-orbit-ring hx-orbit-a" />
              <span className="hx-orbit-ring hx-orbit-b" />
              <span className="hx-orbit-ring hx-orbit-c" />
              <span className="hx-orbit-core" />
            </div>

            <div className="relative max-w-2xl">
              <h2 className="hq-display">See HireIQ on your own roles</h2>
              <p className="hx-lede hq-lede mt-5">
                Book a live demo to see AI screening, interviews and reports in action.
              </p>
              <button type="button" onClick={onBookDemo} className="hx-btn hx-btn-white mt-9">
                Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
