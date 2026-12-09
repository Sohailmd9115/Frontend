import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { NAV } from '../content';

export default function SiteHeader({ onBookDemo }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="hq-header">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" aria-label="HireIQ home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} className="hq-link">
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/login" className="hq-link">Sign in</Link>
          <button type="button" onClick={onBookDemo} className="hq-btn hq-btn-sm hq-btn-primary">
            Book a demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="hq-btn hq-btn-sm hq-btn-outline lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="hq-mobile lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV.map(({ label, href }) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="hq-link py-3 text-base">
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Link to="/login" className="hq-link">Sign in</Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onBookDemo();
              }}
              className="hq-btn hq-btn-sm hq-btn-primary"
            >
              Book a demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}