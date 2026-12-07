import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { buttonClasses } from '@/components/ui/Button';
import { useAuth } from '../authContext';

export default function LogoutPage() {
  const { logout } = useAuth();
  const [done, setDone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // guards against the double effect in React StrictMode
    started.current = true;
    logout().finally(() => setDone(true));
  }, [logout]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
      <Logo />
      <div className="w-full max-w-md rounded-card border border-line bg-surface p-8 text-center">
        {done ? (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-semibold text-ink">You&rsquo;re signed out</h1>
            <p className="mt-2 text-sm text-ink-soft">Your session has ended on this device.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/login" className={buttonClasses('primary')}>
                Sign in again
              </Link>
              <Link to="/" className={buttonClasses('secondary')}>
                Back to home
              </Link>
            </div>
          </>
        ) : (
          <div role="status" className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm text-ink-soft">Signing you out</p>
          </div>
        )}
      </div>
    </main>
  );
}