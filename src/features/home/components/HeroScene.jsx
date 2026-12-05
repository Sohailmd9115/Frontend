import { useRef } from 'react';
import { CheckCircle2, Mic, PhoneCall } from 'lucide-react';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';

const SCORES = [
  { label: 'Communication', value: 92 },
  { label: 'Technical', value: 88 },
  { label: 'Confidence', value: 84 },
];
const BARS = Array.from({ length: 28 }, (_, i) => i);

// A layered 3D scene: orbit rings, a card, score tiles and floating chips at different depths.
// It follows the mouse; on touch screens it sways gently on its own.
export default function HeroScene() {
  const sceneRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  const onMove = (e) => {
    if (reduced || e.pointerType === 'touch' || !sceneRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    sceneRef.current.style.setProperty('--ry', `${(x * 18).toFixed(2)}deg`);
    sceneRef.current.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`);
  };

  const onLeave = () => {
    if (!sceneRef.current) return;
    sceneRef.current.style.setProperty('--rx', '0deg');
    sceneRef.current.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      className="h3d-stage relative mx-auto w-full max-w-[520px] px-3 py-12 sm:px-0"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <p className="sr-only">
        Illustration of a live AI voice interview with scores for communication, technical skill and
        confidence, and a strong hire recommendation.
      </p>

      <div aria-hidden="true" className="h3d-sway">
        <div ref={sceneRef} className="h3d-scene relative">
          {/* Rings live in their own flat layer behind the card so they never slice it in 3D */}
          <div className="h3d-rings" aria-hidden="true">
            <span className="h3d-ring h3d-ring-a" />
            <span className="h3d-ring h3d-ring-b" />
          </div>

          <div className="h3d-card relative rounded-3xl border border-slate-700 bg-slate-800 p-5 shadow-[0_40px_90px_-20px_rgba(79,70,229,0.6)] sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <Mic className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold text-white">AI voice interview</p>
                <p className="truncate text-sm text-slate-300">Senior frontend engineer</p>
              </div>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                Live
              </span>
            </div>

            <div className="mt-6 flex h-16 items-center justify-center gap-1">
              {BARS.map((i) => (
                <span
                  key={i}
                  className="h3d-bar"
                  style={{ height: `${30 + ((i * 37) % 60)}%`, animationDelay: `${(i % 7) * 0.12}s` }}
                />
              ))}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3" style={{ transform: 'translateZ(44px)' }}>
              {SCORES.map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-slate-700 bg-slate-900 p-3 shadow-lg">
                  <p className="truncate text-xs text-slate-300">{label}</p>
                  <p className="mt-1 text-2xl font-bold text-white">{value}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-700">
                    <div className="h-full rounded-full bg-indigo-400" style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div
              className="mt-4 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-xl"
              style={{ transform: 'translateZ(70px)' }}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              <div>
                <p className="text-xs text-slate-300">AI recommendation</p>
                <p className="text-sm font-semibold text-white">Strong hire, top 8% match</p>
              </div>
            </div>

            <div className="absolute -top-8 right-0 sm:-right-8" style={{ transform: 'translateZ(115px)' }}>
              <div className="h3d-float rounded-2xl border border-slate-600 bg-slate-900 px-4 py-3 shadow-2xl">
                <p className="text-xs text-slate-300">Time to shortlist</p>
                <p className="text-xl font-bold text-sky-300">18 min</p>
              </div>
            </div>

            <div className="absolute -bottom-9 left-0 sm:-left-8" style={{ transform: 'translateZ(135px)' }}>
              <div className="h3d-float h3d-float-slow flex items-center gap-3 rounded-2xl border border-slate-600 bg-slate-900 px-4 py-3 shadow-2xl">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
                  <PhoneCall className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Calling 1,240 candidates</p>
                  <p className="text-xs text-slate-300">In parallel, 4 languages</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
