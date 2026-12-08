import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import { NAV } from '../content';

const linkClass = 'text-sm text-ink-soft transition-colors hover:text-primary';

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              AI-powered interviews and candidate evaluation, so your team can hire faster and with more confidence.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold text-ink">Explore</h2>
            <ul className="mt-4 space-y-3">
              {NAV.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold text-ink">Account</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link to="/login" className={linkClass}>
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-soft">&copy; {year} HireIQ. All rights reserved.</p>
          <p className="text-xs text-ink-soft">Built for modern hiring teams.</p>
        </div>
      </div>
    </footer>
  );
}