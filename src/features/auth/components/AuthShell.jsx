import { Link } from 'react-router-dom';
import Logo from '@/components/common/Logo';
import '@/styles/hq-pages.css';

// Decorative voice waveform, the same motif as the HireIQ mark.
const WAVE = Array.from({ length: 44 }, (_, i) => 14 + Math.round(Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 86));

// Two-column layout shared by sign in, forgot password and reset password.
export default function AuthShell({ asideTitle, asideText, children }) {
  return (
    <div className="hq grid min-h-screen lg:grid-cols-2">
      <aside className="hq-aside hidden flex-col justify-between p-12 lg:flex">
        <Link to="/" aria-label="HireIQ home" className="relative self-start">
          <Logo inverted />
        </Link>

        <div className="relative">
          <h2 className="hq-display">{asideTitle}</h2>
          <p className="hq-lede">{asideText}</p>
        </div>

        <svg aria-hidden="true" className="hq-aside-wave" viewBox="0 0 440 100" preserveAspectRatio="none">
          {WAVE.map((h, i) => (
            <rect key={i} x={i * 10} y={50 - h / 2} width="5" height={h} rx="2.5" fill="#818cf8" />
          ))}
        </svg>

        <p className="hq-aside-foot">&copy; {new Date().getFullYear()} HireIQ</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" aria-label="HireIQ home">
              <Logo />
            </Link>
          </div>
          <div className="hq-card">{children}</div>
        </div>
      </main>
    </div>
  );
}
