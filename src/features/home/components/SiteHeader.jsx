import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/features/auth/AuthContext';
import { ROLE_CONFIG } from '@/utils/roles';
import { BOOK_DEMO_HREF, NAV } from '../content';

const ghost =
  'inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-white hover:bg-white/10';
const solid =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover';

export default function SiteHeader() {
  const { status, user } = useAuth();
  const [open, setOpen] = useState(false);
  const signedIn = status === 'authenticated';

  const account = signedIn ? (
    <Link to={ROLE_CONFIG[user.role].home} className={ghost}>Open dashboard</Link>
  ) : (
    <Link to="/login" className={ghost}>Sign in</Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-sidebar">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="HireIQ home">
          <Logo inverted />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:text-white">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {account}
          <a href={BOOK_DEMO_HREF} className={solid}>
            Book a demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-white/10 px-4 pb-4 pt-2 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-white/10"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2">
            {account}
            <a href={BOOK_DEMO_HREF} className={solid}>Book a demo</a>
          </div>
        </div>
      )}
    </header>
  );
}
