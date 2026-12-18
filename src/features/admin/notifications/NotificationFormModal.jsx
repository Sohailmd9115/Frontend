import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCreateNotification } from '@/api/admin.hooks';
import { useAuth } from '@/features/auth/AuthContext';
import { titleCase } from '@/utils/formatters';
import { Modal, Select, Textarea } from '../../super-admin/components/ui';
import { InlineError } from '../../super-admin/components/ai';
import { NOTIFICATION_CHANNELS, NOTIFICATION_TYPES } from '../../super-admin/components/constants';
import { toUtcIso } from '../../super-admin/components/time';

const EMPTY = {
  audience: 'company', // 'company' = everyone in the company, 'me' = only this admin
  notification_type: 'SYSTEM',
  channel: 'IN_APP',
  title: '',
  message: '',
  is_reminder: false,
  remind_at: '',
  recipient_email: '',
};

function NotificationForm({ onClose, onSaved }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const mutation = useCreateNotification();

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const title = form.title.trim();
    if (!title) next.title = 'Enter a title.';
    if (!form.message.trim()) next.message = 'Enter a message.';
    if (form.recipient_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.recipient_email.trim()))
      next.recipient_email = 'Enter a valid email.';
    if (form.is_reminder && !form.remind_at) next.remind_at = 'Choose when to remind.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setError('');
    // company_id is not sent: the backend uses the signed-in admin's own company.
    const payload = {
      notification_type: form.notification_type,
      channel: form.channel,
      title,
      message: form.message.trim(),
      ...(form.audience === 'me' ? { user_id: user.id } : {}),
      ...(form.is_reminder ? { is_reminder: true, remind_at: toUtcIso(form.remind_at) } : {}),
      ...(form.recipient_email.trim() ? { recipient_email: form.recipient_email.trim() } : {}),
    };
    try {
      await mutation.mutateAsync(payload);
      onSaved('Notification created');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Send to" value={form.audience} onChange={set('audience')}>
          <option value="company">Everyone in the company</option>
          <option value="me">Only me</option>
        </Select>
        <Select label="Type" value={form.notification_type} onChange={set('notification_type')}>
          {NOTIFICATION_TYPES.map((t) => (
            <option key={t} value={t}>
              {titleCase(t)}
            </option>
          ))}
        </Select>
        <Select label="Channel" value={form.channel} onChange={set('channel')}>
          {NOTIFICATION_CHANNELS.map((c) => (
            <option key={c} value={c}>
              {titleCase(c)}
            </option>
          ))}
        </Select>
        {form.channel !== 'IN_APP' && (
          <Input
            label="Recipient email (optional)"
            type="email"
            value={form.recipient_email}
            onChange={set('recipient_email')}
            error={errors.recipient_email}
          />
        )}
      </div>

      <Input label="Title" maxLength={200} value={form.title} onChange={set('title')} error={errors.title} />
      <Textarea label="Message" value={form.message} onChange={set('message')} error={errors.message} />

      <div className="space-y-3 rounded-lg border border-line p-4">
        <label className="flex items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={form.is_reminder}
            onChange={(e) => setForm((f) => ({ ...f, is_reminder: e.target.checked }))}
            className="h-4 w-4 rounded border-slate-500"
          />
          This is a reminder
        </label>
        {form.is_reminder && (
          <Input
            label="Remind at"
            type="datetime-local"
            value={form.remind_at}
            onChange={set('remind_at')}
            error={errors.remind_at}
          />
        )}
      </div>

      <InlineError>{error}</InlineError>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Create notification
        </Button>
      </div>
    </form>
  );
}

export default function NotificationFormModal({ open, onClose, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title="New notification" size="lg">
      {open && <NotificationForm onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}