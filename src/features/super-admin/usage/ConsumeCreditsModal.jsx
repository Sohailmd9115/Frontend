import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useConsumeCredits } from '@/api/super-admin.hooks';
import { Modal, Textarea } from '../components/ui';
import { InlineError } from '../components/ai';

function Form({ onClose, onDone }) {
  const [form, setForm] = useState({ amount: '', description: '', reference_type: '', reference_id: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const mutation = useConsumeCredits();
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount < 1 || amount > 10000) next.amount = 'Enter a whole number from 1 to 10,000.';
    const description = form.description.trim();
    if (description.length < 2 || description.length > 500) next.description = 'Enter 2 to 500 characters.';
    if (form.reference_type.length > 50) next.reference_type = 'Use 50 characters or fewer.';
    if (form.reference_id !== '' && !Number.isInteger(Number(form.reference_id))) next.reference_id = 'Enter a whole number.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setError('');
    try {
      // company_id is not sent: the backend uses the Super Admin's own company.
      const res = await mutation.mutateAsync({
        amount,
        description,
        ...(form.reference_type.trim() ? { reference_type: form.reference_type.trim() } : {}),
        ...(form.reference_id !== '' ? { reference_id: Number(form.reference_id) } : {}),
      });
      onDone(`${amount} credit(s) deducted. Balance: ${res.data?.account?.balance ?? '—'}`);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input
        label="Credits to deduct"
        type="number"
        min="1"
        max="10000"
        value={form.amount}
        onChange={set('amount')}
        error={errors.amount}
      />
      <Textarea label="Reason" value={form.description} onChange={set('description')} error={errors.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Reference type (optional)"
          placeholder="e.g. JOB"
          maxLength={50}
          value={form.reference_type}
          onChange={set('reference_type')}
          error={errors.reference_type}
        />
        <Input
          label="Reference ID (optional)"
          type="number"
          value={form.reference_id}
          onChange={set('reference_id')}
          error={errors.reference_id}
        />
      </div>
      <p className="text-xs text-ink-soft">This removes credits from your company balance and cannot be undone here.</p>
      <InlineError>{error}</InlineError>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" loading={mutation.isPending}>
          Deduct credits
        </Button>
      </div>
    </form>
  );
}

export default function ConsumeCreditsModal({ open, onClose, onDone }) {
  return (
    <Modal open={open} onClose={onClose} title="Record credit usage" description="Manually deduct credits for a usage event.">
      {open && <Form onClose={onClose} onDone={onDone} />}
    </Modal>
  );
}
