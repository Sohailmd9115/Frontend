import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useGenerateReminders } from '@/api/super-admin.hooks';
import { Modal } from '../components/ui';
import { InlineError } from '../components/ai';

function Form({ onClose, onDone }) {
  const [hours, setHours] = useState(24);
  const [days, setDays] = useState(7);
  const [error, setError] = useState('');
  const mutation = useGenerateReminders();

  const submit = async (e) => {
    e.preventDefault();
    const h = Number(hours);
    const d = Number(days);
    if (!Number.isInteger(h) || h < 1 || h > 720) return setError('Hours ahead must be a whole number from 1 to 720.');
    if (!Number.isInteger(d) || d < 1 || d > 90) return setError('Days ahead must be a whole number from 1 to 90.');
    setError('');
    try {
      const res = await mutation.mutateAsync({ hours_ahead: h, subscription_days_ahead: d });
      onDone(`Generated ${res.data?.generated_count ?? 0} reminder(s)`);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Interviews starting within (hours)"
        type="number"
        min="1"
        max="720"
        helper="Scheduled and invited interviews."
        value={hours}
        onChange={(e) => setHours(e.target.value)}
      />
      <Input
        label="Subscriptions ending within (days)"
        type="number"
        min="1"
        max="90"
        helper="Active subscriptions."
        value={days}
        onChange={(e) => setDays(e.target.value)}
      />
      <p className="text-xs text-ink-soft">Entries that already have an open reminder are skipped.</p>
      <InlineError>{error}</InlineError>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={mutation.isPending}>
          Generate reminders
        </Button>
      </div>
    </form>
  );
}

export default function GenerateRemindersModal({ open, onClose, onDone }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate reminders"
      description="Create reminders for upcoming interviews and expiring subscriptions."
    >
      {open && <Form onClose={onClose} onDone={onDone} />}
    </Modal>
  );
}
