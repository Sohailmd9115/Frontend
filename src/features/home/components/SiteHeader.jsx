import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { NAV } from '../content';

export default function SiteHeader({ onBookDemo }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);

  // Header turns solid after a little scroll; a thin bar under it shows how far down the page you are.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty('--scroll', max > 0 ? (y / max).toFixed(4) : '0');
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`hx-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="hx-header-bar mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" aria-label="HireIQ home">
          <Logo inverted />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} className="hx-link">{label}</a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/login" className="hx-link">Sign in</Link>
          <button type="button" onClick={onBookDemo} className="hx-btn hx-btn-sm hx-btn-glow">
            Book a demo <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="lg:hidden">
          <button
            type="button"
            className="hx-btn hx-btn-sm hx-btn-ghost"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`menu-3d hx-mobile lg:hidden ${open ? 'open' : ''}`}>
        <nav aria-label="Mobile" className="flex flex-col">
          {NAV.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="hx-link py-3 text-base">
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Link to="/login" className="hx-link" onClick={() => setOpen(false)}>Sign in</Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onBookDemo();
            }}
            className="hx-btn hx-btn-sm hx-btn-glow"
          >
            Book a demo
          </button>
        </div>
      </div>

      <div ref={progressRef} className="hx-progress" aria-hidden="true" />
    </header>
  );
}
