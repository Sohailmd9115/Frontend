import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { apiErrorMessage } from '@/api/super-admin.api';
import { useCreateInterview, useUpdateInterview } from '@/api/super-admin.hooks';
import { Modal, Select } from '../components/ui';
import { InlineError } from '../components/ai';
import { toLocalInput, toUtcIso } from '../components/time';
import InvitationLink from './InvitationLink';

const inRange = (value, min, max) => Number.isInteger(Number(value)) && Number(value) >= min && Number(value) <= max;

function InterviewForm({ interview, candidates, onClose, onSaved }) {
  const editing = Boolean(interview);
  const [form, setForm] = useState({
    candidate_id: '',
    scheduled_at: toLocalInput(interview?.scheduled_at),
    duration_minutes: interview?.duration_minutes ?? 30,
    interview_type: interview?.interview_type ?? 'TECHNICAL',
    generate_invitation: true,
    expires_in_hours: 72,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const create = useCreateInterview();
  const update = useUpdateInterview();
  const saving = create.isPending || update.isPending;

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!editing && !form.candidate_id) next.candidate_id = 'Choose a candidate.';
    if (!form.scheduled_at) next.scheduled_at = 'Choose a date and time.';
    if (!inRange(form.duration_minutes, 5, 480)) next.duration_minutes = 'Enter whole minutes from 5 to 480.';
    const type = form.interview_type.trim();
    if (type.length < 2 || type.length > 50) next.interview_type = 'Enter 2 to 50 characters.';
    if (!editing && form.generate_invitation) {
      if (!inRange(form.expires_in_hours, 1, 720)) next.expires_in_hours = 'Enter whole hours from 1 to 720.';
      else if (form.scheduled_at && new Date(form.scheduled_at).getTime() - Date.now() >= form.expires_in_hours * 3600000)
        next.expires_in_hours = 'The link would expire before the interview starts.';
    }
    return next;
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setError('');
    const base = {
      scheduled_at: toUtcIso(form.scheduled_at),
      duration_minutes: Number(form.duration_minutes),
      interview_type: form.interview_type.trim(),
    };
    try {
      if (editing) {
        await update.mutateAsync({ interviewId: interview.id, ...base });
        onSaved('Interview updated');
        return;
      }
      const result = await create.mutateAsync({
        candidate_id: Number(form.candidate_id),
        ...base,
        generate_invitation: form.generate_invitation,
        ...(form.generate_invitation ? { expires_in_hours: Number(form.expires_in_hours) } : {}),
      });
      if (result.data?.invitation) setCreated(result.data.invitation);
      else onSaved('Interview scheduled');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  if (created) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-ink">Interview scheduled. Share this link with the candidate.</p>
        <InvitationLink invitation={created} />
        <div className="flex justify-end pt-2">
          <Button type="button" onClick={() => onSaved('Interview scheduled')}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {!editing && (
        <Select label="Candidate" value={form.candidate_id} onChange={set('candidate_id')} error={errors.candidate_id}>
          <option value="">Choose a candidate</option>
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {c.full_name} ({c.email})
            </option>
          ))}
        </Select>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Date and time"
          type="datetime-local"
          value={form.scheduled_at}
          onChange={set('scheduled_at')}
          error={errors.scheduled_at}
        />
        <Input
          label="Duration (minutes)"
          type="number"
          min="5"
          max="480"
          value={form.duration_minutes}
          onChange={set('duration_minutes')}
          error={errors.duration_minutes}
        />
        <Input
          label="Interview type"
          maxLength={50}
          value={form.interview_type}
          onChange={set('interview_type')}
          error={errors.interview_type}
        />
      </div>

      {!editing && (
        <div className="space-y-3 rounded-lg border border-line p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.generate_invitation}
              onChange={(e) => setForm((f) => ({ ...f, generate_invitation: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-500"
            />
            Generate a candidate link now
          </label>
          {form.generate_invitation && (
            <Input
              label="Link expires after (hours)"
              type="number"
              min="1"
              max="720"
              value={form.expires_in_hours}
              onChange={set('expires_in_hours')}
              error={errors.expires_in_hours}
            />
          )}
        </div>
      )}

      {editing && (
        <p className="text-xs text-ink-soft">Rescheduling does not change the link expiry. Generate a new link if needed.</p>
      )}

      <InlineError>{error}</InlineError>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {editing ? 'Save changes' : 'Schedule interview'}
        </Button>
      </div>
    </form>
  );
}

// `interview` = null schedules a new one, an interview object reschedules it.
export default function InterviewFormModal({ open, interview, candidates, onClose, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title={interview ? 'Reschedule interview' : 'Schedule interview'}>
      {open && <InterviewForm interview={interview} candidates={candidates} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}
