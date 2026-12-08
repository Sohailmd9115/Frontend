import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import { NAV } from '../content';

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="hq-footer">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo />
            <p className="hq-muted mt-4 max-w-sm">
              AI-powered interviews and candidate evaluation, so your team can hire faster and with more confidence.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <h2>Explore</h2>
            <ul>
              {NAV.map(({ label, href }) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2>Account</h2>
            <ul>
              <li>
                <Link to="/login">Sign in</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="hq-footer-base flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="hq-muted text-sm">&copy; {year} HireIQ. All rights reserved.</p>
          <p className="hq-muted text-sm">Built for modern hiring teams.</p>
        </div>
      </div>
    </footer>
  );
}
