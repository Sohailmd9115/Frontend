import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import { NAV } from '../content';

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} className="text-sm text-ink-soft hover:text-ink">
              {label}
            </a>
          ))}
          <Link to="/login" className="text-sm text-ink-soft hover:text-ink">
            Sign in
          </Link>
        </nav>
        <p className="text-xs text-ink-soft">&copy; 2026 HireIQ</p>
      </div>
    </footer>
  );
}
