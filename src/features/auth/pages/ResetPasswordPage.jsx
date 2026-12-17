import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, LinkIcon } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import TextField from '../components/TextField';
import { resetPassword } from '@/api/auth.api';

const schema = z
  .object({
    new_password: z.string().min(8, 'Use at least 8 characters'),
    confirm_password: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.new_password === v.confirm_password, {
    path: ['confirm_password'],
    message: 'Passwords do not match',
  });

// A bad or expired token comes back as 400/401/404 depending on the backend; the form cannot recover from it.
const isTokenProblem = (err) => [400, 401, 404, 410].includes(err.status);

function InvalidLink() {
  return (
    <div className="text-center">
      <div className="hq-done-icon" style={{ background: '#fef2f2', color: 'var(--hq-danger)' }}>
        <LinkIcon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="hq-display mt-5">This link has expired</h1>
      <p className="hq-muted mt-2">
        Reset links work once and expire after 15 minutes. Request a new one to continue.
      </p>
      <div className="mt-7 space-y-3">
        <Link to="/forgot-password" className="hq-btn hq-btn-primary w-full">
          Request a new link
        </Link>
        <Link to="/login" className="hq-btn hq-btn-outline w-full">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const [tokenRejected, setTokenRejected] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { new_password: '', confirm_password: '' } });

  const onSubmit = async ({ new_password }) => {
    setServerError(null);
    try {
      await resetPassword({ token, new_password });
      setDone(true);
    } catch (err) {
      if (isTokenProblem(err) && /token|expired|invalid/i.test(err.message)) {
        setTokenRejected(true);
      } else if (err.status === 429) {
        setServerError('Too many attempts. Wait a few minutes and try again.');
      } else if (err.status === undefined) {
        setServerError('Cannot reach the server. Check your connection and try again.');
      } else if (err.status === 400 || err.status === 422) {
        // Password rule messages from the server (for example, too weak) are safe to show.
        setServerError(err.message || 'That password was not accepted. Try a different one.');
      } else {
        setServerError('Something went wrong. Try again.');
      }
    }
  };

  const eyeToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
      aria-pressed={showPassword}
      className="hq-icon-btn"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <AuthShell
      asideTitle="Choose a new password and pick up where you left off."
      asideText="Your interviews, jobs and results are exactly as you left them."
    >
      {!token || tokenRejected ? (
        <InvalidLink />
      ) : done ? (
        <div className="text-center">
          <div className="hq-done-icon">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="hq-display mt-5">Password updated</h1>
          <p className="hq-muted mt-2">Your password has been reset. Sign in with your new password.</p>
          <button
            type="button"
            onClick={() => navigate('/login', { replace: true })}
            className="hq-btn hq-btn-primary mt-7 w-full"
          >
            Go to sign in
          </button>
        </div>
      ) : (
        <>
          <h1 className="hq-display">Reset password</h1>
          <p className="hq-muted mt-2">Choose a new password for your HireIQ account.</p>

          {serverError && (
            <div role="alert" className="hq-alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
            <TextField
              label="New password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              error={errors.new_password?.message}
              rightSlot={eyeToggle}
              {...register('new_password')}
            />
            <TextField
              label="Confirm new password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              error={errors.confirm_password?.message}
              {...register('confirm_password')}
            />
            <button type="submit" disabled={isSubmitting} className="hq-btn hq-btn-primary w-full">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSubmitting ? 'Resetting' : 'Reset password'}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
