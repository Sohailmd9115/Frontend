import { useRef, useState } from 'react';
import useInView from '@/hooks/useInView';
import Reveal from '@/components/common/Reveal';
import { ROLES, TRUST } from '../content';

// Three role layers stacked like slabs. They separate when the section scrolls in, and the
// layer you point at (or focus) lifts above the others.
export default function SecuritySection() {
  const ref = useRef(null);
  const seen = useInView(ref, { threshold: 0.35 });
  const [active, setActive] = useState(null);

  return (
    <section id="security" className="hq-surface hq-section">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-6">
          <h2 className="hq-h2">Control stays with your team</h2>
          <p className="hq-lede mt-5">
            Every company works in its own space, and every person sees only what their role allows.
          </p>

          <ul className="hx-trust">
            {TRUST.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 80}>
                  <span className="hx-trust-ico"><Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></span>
                  <h3 className="hq-h3">{title}</h3>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div ref={ref} className={`hx-stack ${seen ? 'is-open' : ''}`}>
            <div className="hx-iso" aria-hidden="true">
              {ROLES.map(({ key, Icon, color }, i) => (
                <div
                  key={key}
                  className={`hx-slab ${active === i ? 'is-active' : ''} ${active !== null && active !== i ? 'is-dim' : ''}`}
                  style={{ '--role': color, '--k': ROLES.length - 1 - i }}
                >
                  <Icon strokeWidth={1.5} />
                </div>
              ))}
            </div>
          </div>

          <ul className="hx-roles">
            {ROLES.map(({ key, name, color, text }, i) => (
              <li key={key}>
                <button
                  type="button"
                  className={`hx-role ${active === i ? 'is-active' : ''}`}
                  style={{ '--role': color }}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(i)}
                  aria-pressed={active === i}
                >
                  <span className="hx-role-dot" aria-hidden="true" />
                  <span>
                    <span className="hx-role-name">{name}</span>
                    <span className="hx-role-text">{text}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
