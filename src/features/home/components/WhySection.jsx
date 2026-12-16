import Reveal from '@/components/common/Reveal';
import { WHY } from '../content';

export default function WhySection() {
  return (
    <section id="why-hireiq" className="hq-section">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <h2 className="hq-h2">Why leading companies choose HireIQ</h2>
            <p className="hq-lede mt-5">
              Less repetitive work for recruiters, and a consistent experience for every candidate.
            </p>
          </div>
        </div>

        <ul className="hx-why lg:col-span-7">
          {WHY.map(({ Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={(i % 3) * 70} className="hx-why-row">
                <span className="hq-ico">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="hq-h3">{title}</h3>
                  <p>{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
