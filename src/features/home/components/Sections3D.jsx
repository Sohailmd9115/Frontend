import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Tilt3D from './Tilt3D';
import { PLATFORM, STEPS, ROLES, TRUST, WHY, REPORT_ITEMS, ASSESSMENT, FAQ } from '../content';

// Marks each [data-rv] element once it scrolls into view, which starts its 3D entrance.
export function useReveal3D() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.dataset.in = '1';
      io.unobserve(e.target);
    }), { threshold: 0.15 });
    document.querySelectorAll('[data-rv]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

const rv = (i = 0) => ({ 'data-rv': true, style: { '--i': i } });

function Section({ id, title, className = '', children }) {
  return (
    <section id={id} className={`hq-section x-sec ${className}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="hq-h2 x-title" data-rv>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export function Platform() {
  return (
    <Section id="platform" title="Six tools that do the screening for you">
      <ul className="x-grid">
        {PLATFORM.map(({ Icon, title, text }, i) => (
          <li key={title} {...rv(i % 3)}>
            <div className="x-flip" tabIndex={0}>
              <div className="x-face"><Icon className="x-ico" aria-hidden="true" /><h3 className="hq-h3">{title}</h3></div>
              <div className="x-face x-back"><p>{text}</p></div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Workflow() {
  return (
    <Section id="how-it-works" title="From job description to offer" className="x-dark">
      <ol className="x-stairs">
        {STEPS.map(({ Icon, title, text }, i) => (
          <li key={title} {...rv(i)}>
            <b>{i + 1}</b><Icon aria-hidden="true" />
            <div><h3 className="hq-h3">{title}</h3><p>{text}</p></div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Security() {
  return (
    <Section id="security" title="Each role sees only its own layer">
      <div className="x-two">
        <div className="x-stack" data-rv>
          {ROLES.map(({ key, Icon, name, color }, i) => (
            <div key={key} className="x-layer" style={{ '--n': i, background: color }}><Icon aria-hidden="true" />{name}</div>
          ))}
        </div>
        <dl>
          {[...ROLES.map((r) => [r.name, r.text]), ...TRUST.map((t) => [t.title, t.text])].map(([h, t], i) => (
            <div key={h} className="x-row" {...rv(i % 3)}><dt>{h}</dt><dd>{t}</dd></div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function Why() {
  return (
    <Section id="why-hireiq" title="Why teams choose HireIQ" className="hq-surface">
      <ul className="x-grid">
        {WHY.map(({ Icon, title, text }, i) => (
          <li key={title} {...rv(i % 3)}>
            <Tilt3D max={14} className="x-full">
              <div className="x-tile">
                <Icon className="x-ico x-pop" aria-hidden="true" />
                <h3 className="hq-h3">{title}</h3><p>{text}</p>
              </div>
            </Tilt3D>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Reports() {
  const { name, role, overall, scores, strengths, develop } = ASSESSMENT;
  return (
    <Section id="reports" title="A clear report for every candidate">
      <div className="x-two">
        <ul className="x-list">{REPORT_ITEMS.map((t, i) => <li key={t} {...rv(i)}>{t}</li>)}</ul>
        <div data-rv>
          <Tilt3D max={12}>
            <div className="x-report">
              <div className="x-head">
                <div><h3 className="hq-h3">{name}</h3><p>{role}</p></div>
                <span className="x-score">{overall}</span>
              </div>
              {scores.map(({ label, value }, i) => (
                <div key={label} className="x-bar">
                  <span>{label} {value}</span><i style={{ '--w': `${value}%`, '--i': i }} />
                </div>
              ))}
              <p>Strengths: {strengths}</p><p>To develop: {develop}</p>
              <small>Sample report with illustrative data.</small>
            </div>
          </Tilt3D>
        </div>
      </div>
    </Section>
  );
}

export function Faq() {
  return (
    <Section id="faq" title="Questions" className="hq-surface">
      <div className="x-faq">
        {FAQ.map(({ q, a }, i) => (
          <div key={q} {...rv(i % 3)}><details><summary>{q}</summary><p>{a}</p></details></div>
        ))}
      </div>
    </Section>
  );
}

export function Cta({ onBookDemo }) {
  return (
    <section className="x-cta">
      <div className="x-cube" aria-hidden="true">
        {['Screen', 'Call', 'Score', 'Hire'].map((w, i) => <span key={w} style={{ '--n': i }}>{w}</span>)}
      </div>
      <h2 className="hq-h2" data-rv>See your next shortlist</h2>
      <button type="button" onClick={onBookDemo} className="hq-btn hq-btn-light">
        Book a live demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}
