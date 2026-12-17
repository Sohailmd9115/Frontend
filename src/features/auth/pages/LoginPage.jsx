import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import TextField from '../components/TextField';
import { useAuth } from '../AuthContext';
import { ROLE_CONFIG } from '@/utils/roles';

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
    <AuthShell
      asideTitle="Every candidate interviewed. Every decision on record."
      asideText="Sign in to manage jobs, interviews and results for your organization."
    >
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

        <div className="-mt-2 text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-[var(--hq-petrol)] hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={isSubmitting} className="hq-btn hq-btn-primary w-full">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Signing in' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}