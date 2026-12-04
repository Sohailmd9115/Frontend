import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import Logo from '@/components/common/Logo';

const LINK_BASE =
  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 focus-visible:outline-white';
const LINK_IDLE = 'text-slate-300 hover:translate-x-1 hover:bg-white/10 hover:text-white';
const LINK_ACTIVE = 'bg-white/15 font-medium text-white shadow-[inset_3px_0_0_#ffffff]';

// Fixed on desktop; on mobile it folds in from the left as a drawer.
export default function Sidebar({ title, items, open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 origin-left flex-col bg-sidebar transition-[transform,visibility] duration-300 ease-out lg:transform-none ${
          open
            ? 'visible [transform:perspective(1000px)_rotateY(0deg)]'
            : 'max-lg:invisible max-lg:[transform:perspective(1000px)_rotateY(-25deg)_translateX(-100%)]'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <Logo inverted />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="px-4 pb-2 pt-4 text-xs font-semibold tracking-widest text-slate-400">
          {title}
        </p>

        <nav aria-label={title} className="flex-1 overflow-y-auto px-3 pb-6">
          <ul className="space-y-1">
            {items.map(({ label, to, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) => `${LINK_BASE} ${isActive ? LINK_ACTIVE : LINK_IDLE}`}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}