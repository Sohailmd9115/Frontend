import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, Loader2, MailCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import TextField from '../components/TextField';
import { forgotPassword } from '@/api/auth.api';

const schema = z.object({
  email: z.string().min(1, 'Enter your email').email('Enter a valid email address'),
});

function messageFor(err) {
  if (err.status === 429) return 'Too many requests. Wait a few minutes and try again.';
  if (err.status === undefined) return 'Cannot reach the server. Check your connection and try again.';
  if (err.status === 422) return 'Enter a valid email address.';
  return 'Something went wrong. Try again.';
}

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState(null);
  const [sentTo, setSentTo] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    setServerError(null);
    try {
      await forgotPassword({ email });
      setSentTo(email.trim());
    } catch (err) {
      setServerError(messageFor(err));
    }
  };

  return (
    <AuthShell
      asideTitle="Locked out? We will get you back in."
      asideText="Enter your email and we will send you a link to choose a new password."
    >
      {sentTo ? (
        <div className="text-center">
          <div className="hq-done-icon">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="hq-display mt-5">Check your email</h1>
          {/* The API gives the same answer whether or not the account exists, so the wording stays neutral. */}
          <p className="hq-muted mt-2">
            If an account exists for <strong className="text-[var(--hq-ink)]">{sentTo}</strong>, a password
            reset link is on its way. The link expires in 15 minutes and works once.
          </p>
          <p className="hq-muted mt-4 text-sm">Nothing yet? Check your spam folder, or try again.</p>
          <div className="mt-7 space-y-3">
            <button type="button" onClick={() => setSentTo(null)} className="hq-btn hq-btn-outline w-full">
              Use a different email
            </button>
            <Link to="/login" className="hq-btn hq-btn-primary w-full">
              Back to sign in
            </Link>
          </div>
        </div>
      ) : (
        <>
          <h1 className="hq-display">Forgot password?</h1>
          <p className="hq-muted mt-2">Enter the email for your HireIQ account and we will send you a reset link.</p>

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
            <button type="submit" disabled={isSubmitting} className="hq-btn hq-btn-primary w-full">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSubmitting ? 'Sending link' : 'Send reset link'}
            </button>
          </form>

          <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--hq-petrol)] hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </>
      )}
    </AuthShell>
  );
}
