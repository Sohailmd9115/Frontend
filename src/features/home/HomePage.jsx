import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle, Upload, Video, ClipboardCheck } from 'lucide-react';
import Navbar from '@/components/common/Navbar';
import Reveal from '@/components/common/Reveal';
import Tilt from '@/components/common/Tilt';
import { buttonClasses } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/authContext';
import { ROLE_CONFIG } from '@/utils/roles';

const STATUS = {
  Qualified: { Icon: CheckCircle2, cls: 'bg-success-bg text-success-text' },
  'Under review': { Icon: Clock, cls: 'bg-warning-bg text-warning-text' },
  Rejected: { Icon: XCircle, cls: 'bg-error-bg text-error-text' },
};

const SAMPLE = [
  { name: 'Priya Nair', job: 'Backend engineer', score:  86, status: 'Qualified' },
  { name: 'Daniel Okafor', job: 'Backend engineer', score: 71, status: 'Under review' },
  { name: 'Mei Tanaka', job: 'Product designer', score: 48, status: 'Rejected' },
];

const STEPS = [
  {
    Icon: Upload,
    title: 'Invite candidates',
    text: 'Add one candidate or upload a CSV or Excel file. Each person gets their own interview link by email.',
  },
  {
    Icon: Video,
    title: 'Let AI run the interview',
    text: 'Candidates join from the link, no account needed. Responses are evaluated against the criteria you set for the job.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Decide with the evidence',
    text: 'Review scores and evaluations, then record the final decision. The AI recommends; your team decides.',
  },
];

export default function HomePage() {
  const { status, user } = useAuth();
  const signedIn = status === 'authenticated';

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <Reveal>
            <h1 className="text-[40px] font-bold leading-tight text-ink">Hire the right people</h1>
            <p className="mt-4 max-w-xl text-base text-ink-soft">
              HireIQ interviews every candidate you invite, scores each one against your criteria,
              and keeps the final decision with your team.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {signedIn ? (
                <Link to={ROLE_CONFIG[user.role].home} className={buttonClasses('primary')}>
                  Open dashboard
                </Link>
              ) : (
                <Link to="/login" className={buttonClasses('primary')}>
                  Sign in to your account
                </Link>
              )}
            </div>
            <p className="mt-6 max-w-xl text-sm text-ink-soft">
              Accounts are created by your organization&rsquo;s administrator. If you&rsquo;re a
              candidate, use the interview link in your invitation email.
            </p>
          </Reveal>

          <figure aria-label="Sample results view" className="animate-hero-in">
            <div className="animate-float-3d">
              <Tilt max={8}>
                <div
                  className="rounded-card border border-line bg-surface p-4 shadow-sm"
                  aria-hidden="true"
                >
                  <p className="mb-3 text-base font-semibold text-ink">Results</p>
                  <ul className="divide-y divide-line">
                    {SAMPLE.map(({ name, job, score, status: s }) => {
                      const { Icon, cls } = STATUS[s];
                      return (
                        <li key={name} className="flex items-center justify-between gap-3 py-3">
                          <div>
                            <p className="text-sm font-medium text-ink">{name}</p>
                            <p className="text-xs text-ink-soft">{job}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-ink">{score}</span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              {s}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Tilt>
            </div>
            <figcaption className="mt-2 text-xs text-ink-soft">Sample data</figcaption>
          </figure>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <h2 className="text-xl font-semibold text-ink">How HireIQ works</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 120}>
                <Tilt max={6}>
                  <div className="rounded-card border border-line bg-surface p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
                    <p className="mt-2 text-sm text-ink-soft">{text}</p>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-ink-soft sm:px-6">
          &copy; 2026 HireIQ
        </div>
      </footer>
    </div>
  );
}