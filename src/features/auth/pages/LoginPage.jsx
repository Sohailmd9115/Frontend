import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import Logo from '@/components/common/Logo';
import '@/styles/hq-pages.css';
import './signin.css';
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
    <div className="hi-login">
      <aside className="hi-visual">
        <Link to="/" aria-label="HireIQ home" className="hi-logo"><Logo inverted /></Link>
        <div className="hi-story">
          <span className="hi-kicker"><i /> THE INTELLIGENCE BEHIND EVERY HIRE</span>
          <h2>Every great hire starts with a <em>conversation.</em></h2>
          <p>Give every candidate an opportunity to be heard. Give your team the clarity to make better hiring decisions.</p>
        </div>
        <div className="hi-orbit" aria-hidden="true">
          <div className="hi-ring hi-ring-one"/><div className="hi-ring hi-ring-two"/><div className="hi-ring hi-ring-three"/>
          <div className="hi-core"><span>H</span><small>AI INTELLIGENCE</small></div>
          <div className="hi-float hi-float-one"><b>✳</b><span>AI interview<small>Conversation in progress</small></span><i/></div>
          <div className="hi-float hi-float-two"><b>↗</b><span>Candidate insights<small>Structured evaluation</small></span></div>
          <div className="hi-float hi-float-three"><b>✓</b><span>Recruiter review<small>Human decision</small></span></div>
        </div>
        <p className="hi-foot">© {new Date().getFullYear()} HireIQ <span>Human potential. Intelligent hiring.</span></p>
      </aside>
      <main className="hi-main">
        <div className="hi-form">
          <Link to="/" className="hi-back"><ArrowLeft size={16}/> Back to home</Link>
          <h1>Welcome back<span>.</span></h1>
          <p className="hi-subtitle">Sign in to your HireIQ account to continue.</p>
      {serverError && (
        <div role="alert" className="hi-alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="hi-fields">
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
              className="hi-eye"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <div className="hi-forgot">
          <Link to="/forgot-password" >
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={isSubmitting} className="hi-submit">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Signing in…' : <>Sign in <ArrowRight size={18}/></>}
        </button>
      </form>
        </div>
        <p className="hi-main-foot">Intelligent recruitment starts with better conversations.</p>
      </main>
    </div>
  );
}