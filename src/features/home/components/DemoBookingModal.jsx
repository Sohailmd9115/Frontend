import { forwardRef, useId, useState } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { createDemoBooking } from '@/api/demoBooking.api';
import '../demo-modal.css';

// "microsoft.com" is accepted and sent as "https://microsoft.com".
const normalizeUrl = (value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`);

function isValidUrl(value) {
  try {
    const { hostname } = new URL(normalizeUrl(value));
    return hostname.includes('.');
  } catch {
    return false;
  }
}

const isValidPhone = (value) => {
  const digits = value.replace(/\D/g, '');
  return /^\+?[\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
};

const schema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name'),
  company_name: z.string().trim().min(2, 'Enter your company name'),
  website_url: z
    .string()
    .trim()
    .refine((v) => !v || isValidUrl(v), 'Enter a valid website, for example https://example.com'),
  contact_number: z.string().trim().min(1, 'Enter your contact number').refine(isValidPhone, 'Enter a valid phone number'),
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
});

function messageFor(err) {
  if (err.status === 429) return 'Too many requests. Wait a few minutes and try again.';
  if (err.status === undefined) return 'Cannot reach the server. Check your connection and try again.';
  if (err.status === 422 || err.status === 400) return err.message || 'Please check the details and try again.';
  return 'Something went wrong. Try again.';
}

const TextField = forwardRef(function TextField({ label, optional, error, className = '', ...props }, ref) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="hq-dm-label">
        {label}
        {optional && <span className="hq-dm-optional"> (optional)</span>}
      </label>
      <input
        ref={ref}
        id={id}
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

function DemoBookingForm({ onClose }) {
  const [serverError, setServerError] = useState(null);
  const [submitted, setSubmitted] = useState(null); // { name, email } once the booking is created

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { full_name: '', company_name: '', website_url: '', contact_number: '', email: '' },
  });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await createDemoBooking({
        ...values,
        website_url: values.website_url ? normalizeUrl(values.website_url) : '',
        contact_number: values.contact_number.replace(/[\s()-]/g, ''),
      });
      setSubmitted({ name: values.full_name.split(' ')[0], email: values.email });
    } catch (err) {
      setServerError(messageFor(err));
    }
  };

  if (submitted) {
    return (
      <div className="hq-dm-done">
        <span className="hq-dm-done-icon">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <DialogTitle className="hq-h2 hq-dm-title !pr-0" style={{ fontSize: '2rem' }}>
          Thanks, {submitted.name}
        </DialogTitle>
        <p className="hq-lede">
          We have received your demo request. Our team will contact you at {submitted.email} shortly.
        </p>
        <div className="hq-dm-actions" style={{ justifyContent: 'center' }}>
          <button type="button" className="hq-btn hq-btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <DialogTitle className="hq-h2 hq-dm-title" style={{ fontSize: '2rem' }}>
        Book a live demo
      </DialogTitle>
      <p className="hq-muted mt-2">Tell us a little about you and we will set up a walkthrough of HireIQ.</p>

      {serverError && (
        <div role="alert" className="hq-dm-alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="hq-dm-grid">
          <TextField label="Full name" autoComplete="name" placeholder="Jane Doe" error={errors.full_name?.message} {...register('full_name')} />
          <TextField label="Company name" autoComplete="organization" placeholder="Acme Inc." error={errors.company_name?.message} {...register('company_name')} />
          <TextField label="Email" type="email" autoComplete="email" placeholder="name@company.com" error={errors.email?.message} {...register('email')} />
          <TextField label="Contact number" type="tel" inputMode="tel" autoComplete="tel" placeholder="9876543210" error={errors.contact_number?.message} {...register('contact_number')} />
          <TextField
            className="hq-dm-full"
            label="Website"
            optional
            inputMode="url"
            autoComplete="url"
            placeholder="https://yourcompany.com"
            error={errors.website_url?.message}
            {...register('website_url')}
          />
        </div>

        <div className="hq-dm-actions">
          <button type="button" className="hq-btn hq-btn-outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="hq-btn hq-btn-primary hq-dm-btn" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? 'Submitting' : 'Request demo'}
          </button>
        </div>
      </form>
    </>
  );
}

export default function DemoBookingModal({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[60]">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className="fixed inset-0 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
        <DialogPanel className="hq hq-home hq-dm-panel">
          <button type="button" className="hq-dm-close" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          {/* Headless UI unmounts the panel when closed, so the form starts empty every time. */}
          <DemoBookingForm onClose={onClose} />
        </DialogPanel>
      </div>
    </Dialog>
  );
}