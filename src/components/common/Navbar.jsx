import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { buttonClasses } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/authContext';
import { ROLE_CONFIG } from '@/utils/roles';

// The sections these point to will be added to the home page later.
const NAV_LINKS = [
  { label: 'Platform', href: '/#platform' },
  { label: 'How it works', href: '/#how' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'About', href: '/#about' },
  { label: 'FAQ', href: '/#faq' },
];

export default function Navbar() {
  const { status, user } = useAuth();
  const signedIn = status === 'authenticated';
  const [open, setOpen] = useState(false);

  const cta = signedIn ? (
    <Link to={ROLE_CONFIG[user.role].home} className={buttonClasses('primary')}>
      Open dashboard
    </Link>
  ) : (
    <Link to="/login" className={buttonClasses('primary')}>
      Sign in
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="HireIQ home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="nav-link-3d text-sm font-medium text-ink-soft hover:text-primary"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {cta}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className={`menu-3d absolute left-0 right-0 top-full border-b border-line bg-surface shadow-md md:hidden ${
            open ? 'open' : ''
          }`}
        >
          <ul className="px-4 py-2 sm:px-6">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-2 py-3 text-sm font-medium text-ink hover:bg-canvas"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}