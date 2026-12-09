import { formatUtcDateTime, interviewLink } from '../components/time';
import CopyButton from '../components/CopyButton';

// The token is shown only once (the backend stores a hash), so the link must be copied now.
export default function InvitationLink({ invitation }) {
  const link = interviewLink(invitation.invitation_token);
  return (
    <div className="space-y-2 rounded-lg bg-primary-light p-4">
      <p className="text-sm font-medium text-ink">Candidate link</p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 break-all rounded bg-surface px-2 py-1.5 text-xs text-ink">{link}</code>
        <CopyButton text={link} label="Copy link" />
      </div>
      <p className="text-xs text-ink-soft">
        Expires {formatUtcDateTime(invitation.expires_at)}. This link is shown only now and is not emailed
        automatically. Generating a new one stops the old link working.
      </p>
    </div>
  );
}
