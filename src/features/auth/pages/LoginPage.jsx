import { forwardRef, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '../authContext';
import { ROLE_CONFIG } from '@/utils/roles';
import '@/styles/hq-pages.css';

const schema = z.object({
  email: z.string().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

function messageFor(err) {
  if (err.status === 401) return 'The email or password is incorrect. Check them and try again.';
  if (err.status === 429) return 'Too many attempts. Wait a few minutes and try again.';
  if (err.status === 403) return err.message;
  if (err.status === undefined) return 'Cannot reach the server. Check your connection and try again.';
  return 'Something went wrong. Try again.';
}

const TextField = forwardRef(function TextField({ label, error, rightSlot, ...props }, ref) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="hq-label">{label}</label>
      <div className="hq-input-wrap">
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`hq-input ${rightSlot ? 'hq-input-pad' : ''}`}
          {...props}
        />
        {rightSlot && <div className="hq-input-slot">{rightSlot}</div>}
      </div>
      {error && (
        <p id={errorId} className="hq-field-error">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
});

// Decorative voice waveform, the same motif as the HireIQ mark.
const WAVE = Array.from({ length: 44 }, (_, i) => 14 + Math.round(Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 86));

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = async ({ email, password }) => {
    setServerError(null);
    try {
      const user = await login(email, password);
      const home = ROLE_CONFIG[user.role].home;
      const from = location.state?.from?.pathname;
      const section = home.split('/')[1];
      navigate(from && from.startsWith(`/${section}`) ? from : home, { replace: true });
    } catch (err) {
      setServerError(messageFor(err));
    }
  };

  return (
    <div className="hq grid min-h-screen lg:grid-cols-2">
      <aside className="hq-aside hidden flex-col justify-between p-12 lg:flex">
        <Link to="/" aria-label="HireIQ home" className="relative self-start">
          <Logo inverted />
        </Link>

        <div className="relative">
          <h2 className="hq-display">Every candidate interviewed. Every decision on record.</h2>
          <p className="hq-lede">Sign in to manage jobs, interviews and results for your organization.</p>
        </div>

        <svg aria-hidden="true" className="hq-aside-wave" viewBox="0 0 440 100" preserveAspectRatio="none">
          {WAVE.map((h, i) => (
            <rect key={i} x={i * 10} y={50 - h / 2} width="5" height={h} rx="2.5" fill="#d2b27a" />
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

          <div className="hq-card">
            <h1 className="hq-display">Sign in</h1>
            <p className="hq-muted mt-2">Use the email and password for your HireIQ account.</p>

            {serverError && (
              <div role="alert" className="hq-alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                error={errors.password?.message}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="hq-icon-btn"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('password')}
              />

              <button type="submit" disabled={isSubmitting} className="hq-btn hq-btn-primary w-full">
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {isSubmitting ? 'Signing in' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
