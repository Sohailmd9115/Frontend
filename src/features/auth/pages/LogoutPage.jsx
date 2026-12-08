import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '../authContext';
import '@/styles/hq-pages.css';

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
    <div className="hq hq-page">
      <main className="hq-center">
        <Logo />
        <div className="hq-card mt-6 w-full max-w-md text-center">
          {done ? (
            <>
              <span className="hq-done-icon">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </span>
              <h1 className="hq-display mt-5">You&rsquo;re signed out</h1>
              <p className="hq-muted mt-3">Your session has ended on this device.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link to="/login" className="hq-btn hq-btn-primary" style={{ marginTop: 0 }}>
                  Sign in again
                </Link>
                <Link to="/" className="hq-btn hq-btn-outline" style={{ marginTop: 0 }}>
                  Back to home
                </Link>
              </div>
            </>
          ) : (
            <div role="status" className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--hq-petrol)' }} aria-hidden="true" />
              <p className="hq-muted">Signing you out</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
