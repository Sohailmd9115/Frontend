import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthContext';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCreateAdmin, useUpdateAdmin } from '@/api/super-admin.hooks';
import { Modal } from '../components/ui';

const baseFields = {
  full_name: z.string().trim().min(2, 'Enter the full name'),
  email: z.string().trim().min(1, 'Enter an email address').email('Enter a valid email address'),
};

// The password is only asked for when creating an admin.
const createSchema = z.object({
  ...baseFields,
  password: z.string().min(8, 'Use at least 8 characters'),
});
const editSchema = z.object(baseFields);

function AdminForm({ admin, onClose, onSaved }) {
  const isEdit = Boolean(admin);
  const { user } = useAuth();
  const [serverError, setServerError] = useState(null);
  const create = useCreateAdmin();
  const update = useUpdateAdmin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: {
      full_name: admin?.full_name ?? '',
      email: admin?.email ?? '',
      password: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      if (isEdit) {
        // PUT /users/{id}
        await update.mutateAsync({
          userId: admin.id,
          full_name: values.full_name,
          email: values.email,
        });
        onSaved('Admin updated');
      } else {
        // POST /users/ (role ADMIN is added by the API layer; company comes from the signed-in user)
        await create.mutateAsync({
          full_name: values.full_name,
          email: values.email,
          password: values.password,
          company_id: user.company_id,
        });
        onSaved('Admin created');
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
        autoComplete="off"
        error={errors.email?.message}
        {...register('email')}
      />
      {!isEdit && (
        <Input
          label="Temporary password"
          type="password"
          autoComplete="new-password"
          helper="Share this with the admin so they can sign in."
          error={errors.password?.message}
          {...register('password')}
        />
      )}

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
          ? 'Update the name and email for this admin.'
          : 'Create an admin account for your company.'
      }
    >
      <AdminForm admin={admin} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}
