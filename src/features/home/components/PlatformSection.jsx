import Reveal from '@/components/common/Reveal';
import Tilt3D from './Tilt3D';
import { PLATFORM } from '../content';

export default function PlatformSection() {
  return (
    <section id="platform" className="hq-section">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 className="hq-h2 lg:col-span-7">One AI platform for complete hiring automation</h2>
          <p className="hq-lede lg:col-span-5">
            From the first resume to the final decision, every step runs in the same place.
          </p>
        </div>

        <ul className="hx-cards">
          {PLATFORM.map(({ Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={(i % 3) * 90}>
                <Tilt3D className="hx-card">
                  <span className="hx-card-ico">
                    <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="hq-h3">{title}</h3>
                  <p>{text}</p>
                </Tilt3D>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
