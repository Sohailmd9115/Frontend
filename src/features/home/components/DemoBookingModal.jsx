import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { createDemoBooking } from '@/api/demoBooking.api';
import '../demo-modal.css';

const schema = z.object({
  full_name: z.string().trim().min(1, 'Enter your full name'),
  company_name: z.string().trim().min(1, 'Enter your company name'),
  email: z.string().trim().min(1, 'Enter your work email').email('Enter a valid email address'),
  contact_number: z
    .string()
    .trim()
    .min(1, 'Enter your contact number')
    .regex(/^[+\d][\d\s\-()]{6,19}$/, 'Enter a valid contact number'),
  website_url: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/\S+\.\S+$/i.test(v), 'Enter a full URL, e.g. https://example.com'),
});

const DEFAULTS = { full_name: '', company_name: '', email: '', contact_number: '', website_url: '' };

function messageFor(err) {
  if (err.status === undefined) return 'Cannot reach the server. Check your connection and try again.';
  if (err.status === 429) return 'Too many requests. Wait a few minutes and try again.';
  return err.message || 'Something went wrong. Try again.';
}

const Field = forwardRef(function Field({ label, optional, error, className = '', ...props }, ref) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="hq-dm-label">
        {label} {optional && <span className="hq-dm-optional">(optional)</span>}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className="hq-dm-input"
        {...props}
      />
      {error && (
        <p id={errorId} className="hq-dm-error">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
});

export default function DemoBookingModal({ open, onClose }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const [serverError, setServerError] = useState(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS });

  // Fresh form every time the dialog opens; focus the first field.
  useEffect(() => {
    if (!open) return;
    reset(DEFAULTS);
    setServerError(null);
    setDone(false);
    setFocus('full_name');
  }, [open, reset, setFocus]);

  // Esc closes, and the page behind does not scroll while the dialog is open.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await createDemoBooking(values);
      setDone(true);
    } catch (err) {
      setServerError(messageFor(err));
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="hq hq-home hq-dm-panel"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="hq-dm-close">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {done ? (
          <div role="status" className="hq-dm-done">
            <span className="hq-dm-done-icon">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 id={titleId} className="hq-display hq-dm-title" style={{ fontSize: '1.75rem', paddingRight: 0 }}>
              Thanks, we&rsquo;ve got your request
            </h2>
            <p className="hq-lede">Our team will contact you shortly to schedule your demo.</p>
            <div className="hq-dm-actions" style={{ justifyContent: 'center' }}>
              <button type="button" onClick={onClose} className="hq-btn hq-btn-primary">
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 id={titleId} className="hq-display hq-dm-title" style={{ fontSize: '1.75rem' }}>
              Book a demo
            </h2>
            <p className="hq-lede" style={{ marginTop: '0.5rem' }}>
              Tell us a little about you and we&rsquo;ll set up a walkthrough.
            </p>

            {serverError && (
              <div role="alert" className="hq-dm-alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="hq-dm-grid">
                <Field label="Full name" autoComplete="name" error={errors.full_name?.message} {...register('full_name')} />
                <Field label="Company name" autoComplete="organization" error={errors.company_name?.message} {...register('company_name')} />
                <Field label="Work email" type="email" autoComplete="email" placeholder="name@company.com" error={errors.email?.message} {...register('email')} />
                <Field label="Contact number" type="tel" autoComplete="tel" error={errors.contact_number?.message} {...register('contact_number')} />
                <Field label="Website" optional type="url" placeholder="https://example.com" className="hq-dm-full" error={errors.website_url?.message} {...register('website_url')} />
              </div>

              <div className="hq-dm-actions">
                <button type="button" onClick={onClose} className="hq-btn hq-btn-outline hq-dm-btn">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="hq-btn hq-btn-primary hq-dm-btn">
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {isSubmitting ? 'Sending' : 'Request demo'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}