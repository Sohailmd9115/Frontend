import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCreateAdmin, useUpdateAdmin } from '@/api/super-admin.hooks';
import { titleCase } from '@/utils/formatters';
import { FieldError, Modal } from '../components/ui';

// Align this list with the responsibilities your backend accepts.
const RESPONSIBILITIES = [
  'PYTHON_DEVELOPER',
  'BACKEND_DEVELOPER',
  'FRONTEND_DEVELOPER',
  'DATA_ANALYST',
  'QA_ENGINEER',
  'DEVOPS_ENGINEER',
];

const schema = z.object({
  full_name: z.string().trim().min(2, 'Enter the full name'),
  email: z.string().min(1, 'Enter an email address').email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[0-9\s-]{7,16}$/.test(v), 'Enter a valid phone number'),
  responsibilities: z.array(z.string()).min(1, 'Select at least one responsibility'),
});

function AdminForm({ admin, onClose, onSaved }) {
  const isEdit = Boolean(admin);
  const [serverError, setServerError] = useState(null);
  const create = useCreateAdmin();
  const update = useUpdateAdmin();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: admin?.full_name ?? '',
      email: admin?.email ?? '',
      phone: admin?.phone ?? '',
      responsibilities: admin?.responsibilities ?? [],
    },
  });

  const selected = watch('responsibilities');
  const toggle = (value) =>
    setValue(
      'responsibilities',
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
      { shouldValidate: true, shouldDirty: true }
    );

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      if (isEdit) {
        await update.mutateAsync({
          userId: admin.id,
          full_name: values.full_name,
          responsibilities: values.responsibilities,
        });
        onSaved('Admin updated');
      } else {
        await create.mutateAsync({
          full_name: values.full_name,
          email: values.email,
          ...(values.phone && { phone: values.phone }),
          responsibilities: values.responsibilities,
        });
        onSaved('Admin created. An invitation has been sent.');
      }
    } catch (err) {
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-error-bg px-3 py-2.5 text-sm text-error-text">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}

      <Input label="Full name" error={errors.full_name?.message} {...register('full_name')} />
      <Input
        label="Email"
        type="email"
        disabled={isEdit}
        helper={isEdit ? 'Email cannot be changed.' : undefined}
        error={errors.email?.message}
        {...register('email')}
      />
      {!isEdit && (
        <Input
          label="Phone (optional)"
          type="tel"
          placeholder="+91-9XXXXXXXXX"
          error={errors.phone?.message}
          {...register('phone')}
        />
      )}

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-ink">Responsibilities</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {RESPONSIBILITIES.map((value) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-ink hover:bg-canvas"
            >
              <input
                type="checkbox"
                checked={selected.includes(value)}
                onChange={() => toggle(value)}
                className="h-4 w-4 rounded border-slate-500 accent-primary"
              />
              {titleCase(value)}
            </label>
          ))}
        </div>
        {errors.responsibilities && <FieldError>{errors.responsibilities.message}</FieldError>}
      </fieldset>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isEdit ? 'Save changes' : 'Create admin'}
        </Button>
      </div>
    </form>
  );
}

// admin = null creates a new admin; an admin object edits that admin.
export default function AdminFormModal({ open, admin, onClose, onSaved }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={admin ? 'Edit admin' : 'Add admin'}
      description={
        admin
          ? 'Update the name and responsibilities for this admin.'
          : 'The new admin receives an invitation by email.'
      }
    >
      <AdminForm admin={admin} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}