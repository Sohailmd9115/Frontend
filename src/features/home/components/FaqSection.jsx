import { ChevronDown } from 'lucide-react';
import Reveal from '@/components/common/Reveal';
import { FAQ } from '../content';

export default function FaqSection() {
  return (
    <section id="faq" className="hq-section">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16">
        <h2 className="hq-h2 lg:col-span-4">Questions teams ask before they start</h2>

        <Reveal className="lg:col-span-8">
          <div className="hq-faq hx-faq">
            {FAQ.map(({ q, a }) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown className="hq-chev h-5 w-5" aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
