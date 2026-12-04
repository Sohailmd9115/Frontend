import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import Logo from '@/components/common/Logo';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '../AuthContext';
import { ROLE_CONFIG } from '@/utils/roles';
import { DEMO_USERS } from '@/mocks/demoUsers';

const schema = z.object({
  email: z.string().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

function messageFor(err) {
  if (err.status === 401) return 'The email or password is incorrect. Check them and try again.';
  if (err.status === 429) return 'Too many attempts. Wait a few minutes and try again.';
  if (err.status === 403) return err.message;
  return 'Something went wrong. Try again.';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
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

  const fillDemo = (u) => {
    setServerError(null);
    setValue('email', u.email, { shouldValidate: true });
    setValue('password', u.password, { shouldValidate: true });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-sidebar p-12 lg:flex">
        <Link to="/" aria-label="HireIQ home">
          <Logo inverted />
        </Link>
        <div className="max-w-md">
          <h2 className="text-[28px] font-bold leading-tight text-white">
            Every candidate interviewed. Every decision on record.
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Sign in to manage jobs, interviews and results for your organization.
          </p>
        </div>
        <p className="text-xs text-slate-400">&copy; 2026 HireIQ</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" aria-label="HireIQ home">
              <Logo />
            </Link>
          </div>

          <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
            <h1 className="text-[28px] font-bold text-ink">Sign in</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Use the email and password for your HireIQ account.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2 rounded-lg border border-error bg-error-bg p-3 text-sm text-error-text"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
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
                    className="flex h-8 w-8 items-center justify-center rounded-md text-ink-soft hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('password')}
              />

              <Button type="submit" className="w-full" loading={isSubmitting}>
                {isSubmitting ? 'Signing in' : 'Sign in'}
              </Button>
            </form>

            {import.meta.env.DEV && (
              <section className="mt-8 border-t border-line pt-6" aria-labelledby="demo-accounts">
                <h2 id="demo-accounts" className="text-base font-semibold text-ink">
                  Demo accounts
                </h2>
                <p className="mt-1 text-xs text-ink-soft">
                  Dummy data for development. Select one to fill the form.
                </p>
                <ul className="mt-3 space-y-2">
                  {DEMO_USERS.map((u) => (
                    <li key={u.id}>
                      <button
                        type="button"
                        onClick={() => fillDemo(u)}
                        className="flex w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-left hover:bg-canvas"
                      >
                        <span>
                          <span className="block text-sm font-medium text-ink">
                            {ROLE_CONFIG[u.role].label}
                          </span>
                          <span className="block text-xs text-ink-soft">{u.email}</span>
                          <span className="block text-xs text-ink-soft">Password: {u.password}</span>
                        </span>
                        <span className="text-xs font-medium text-primary">Fill form</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}