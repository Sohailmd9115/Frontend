import { useState } from 'react';
import { BellPlus, CheckCheck, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { apiErrorMessage } from '@/api/super-admin.api';
import {
  useDismissNotification,
  useDueReminders,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/api/admin.hooks';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, StatusBadge } from '../../super-admin/components/ui';
import { BlockSkeleton, EmptyState, ErrorState, NoticeBanner, useNotice } from '../../super-admin/components/feedback';
import { formatUtcDateTime } from '../../super-admin/components/time';
import NotificationFormModal from './NotificationFormModal';
import GenerateRemindersModal from './GenerateRemindersModal';

const PAGE_SIZE = 10;
const TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'reminders', label: 'Reminders' },
];
const LINK = 'text-sm font-medium text-primary hover:underline disabled:opacity-60';

function NotificationItem({ item, onRead, onDismiss, busy }) {
  return (
    <li className={`flex flex-wrap items-start justify-between gap-4 px-6 py-4 ${item.is_read ? '' : 'bg-primary-light/40'}`}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {!item.is_read && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
          <p className="font-medium text-ink">{item.title}</p>
          {item.status && <StatusBadge status={item.status} />}
        </div>
        <p className="mt-1 text-sm text-ink-soft">{item.message}</p>
        <p className="mt-2 text-xs text-ink-soft">
          {[
            item.notification_type && titleCase(item.notification_type),
            item.channel && titleCase(item.channel),
            item.created_at && formatUtcDateTime(item.created_at),
            item.is_reminder && item.remind_at ? `Remind ${formatUtcDateTime(item.remind_at)}` : null,
            item.related_entity_type
              ? `${titleCase(item.related_entity_type)}${item.related_entity_id != null ? ` #${item.related_entity_id}` : ''}`
              : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {item.email_error && <p className="mt-1 text-xs text-error-text">Email not sent: {item.email_error}</p>}
      </div>
      <div className="flex items-center gap-4">
        {!item.is_read && (
          <button type="button" className={LINK} disabled={busy} onClick={() => onRead(item)}>
            Mark read
          </button>
        )}
        {item.status !== 'DISMISSED' && (
          <button type="button" className={`${LINK} !text-ink-soft`} disabled={busy} onClick={() => onDismiss(item)}>
            Dismiss
          </button>
        )}
      </div>
    </li>
  );
}

function Pager({ skip, count, hasNext, setSkip }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3">
      <p className="text-sm text-ink-soft">
        Showing {skip + 1}–{skip + count}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" disabled={skip === 0} onClick={() => setSkip(Math.max(0, skip - PAGE_SIZE))}>
          Previous
        </Button>
        <Button variant="secondary" disabled={!hasNext} onClick={() => setSkip(skip + PAGE_SIZE)}>
          Next
        </Button>
      </div>
    </div>
  );
}

export default function AdminNotificationsPage() {
  const [tab, setTab] = useState('all');
  const [skip, setSkip] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [notice, showNotice] = useNotice();

  const isReminders = tab === 'reminders';
  const list = useNotifications({ unread_only: tab === 'unread' ? true : '', skip, limit: PAGE_SIZE + 1 });
  const due = useDueReminders();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const dismiss = useDismissNotification();
  const busy = markRead.isPending || dismiss.isPending;

  const rows = list.data?.items ?? [];
  const items = rows.slice(0, PAGE_SIZE);
  const hasNext = rows.length > PAGE_SIZE;
  const unread = list.data?.unread_count ?? 0;

  const onError = (err) => showNotice(apiErrorMessage(err), 'error');
  const read = (item) => markRead.mutate(item.id, { onError });
  const dismissItem = (item) =>
    dismiss.mutate(item.id, { onSuccess: () => showNotice('Notification dismissed'), onError });
  const readAll = () =>
    markAll.mutate(undefined, {
      onSuccess: (res) => {
        const n = res?.updated_count;
        showNotice(n != null ? `${n} notification(s) marked as read` : 'All notifications marked as read');
      },
      onError,
    });

  const changeTab = (id) => {
    setTab(id);
    setSkip(0);
  };

  const active = isReminders ? due : list;
  const shown = isReminders ? due.data ?? [] : items;

  return (
    <Page>
      <PageHeader
        title="Notifications"
        subtitle="Messages and reminders for your account."
        action={
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setRemindersOpen(true)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Generate reminders
            </Button>
            <Button variant="secondary" loading={markAll.isPending} disabled={unread === 0} onClick={readAll}>
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark all read
            </Button>
            <Button onClick={() => setFormOpen(true)}>
              <BellPlus className="h-4 w-4" aria-hidden="true" />
              New notification
            </Button>
          </div>
        }
      />

      <NoticeBanner notice={notice} />

      <div role="tablist" aria-label="Notification filter" className="mt-6 inline-flex rounded-lg border border-line bg-surface p-1">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => changeTab(id)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${
              tab === id ? 'bg-primary text-white' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {label}
            {id === 'unread' && unread > 0 ? ` (${unread})` : ''}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-card border border-line bg-surface">
        {active.isPending ? (
          <BlockSkeleton rows={4} />
        ) : active.isError ? (
          <ErrorState error={active.error} onRetry={() => active.refetch()} />
        ) : shown.length === 0 ? (
          <EmptyState
            title={isReminders ? 'No due reminders' : tab === 'unread' ? 'You are all caught up' : 'No notifications yet'}
            message={isReminders ? 'Use Generate reminders to create them from interviews and subscriptions.' : undefined}
          />
        ) : (
          <>
            <ul className="divide-y divide-line">
              {shown.map((item) => (
                <NotificationItem key={item.id} item={item} onRead={read} onDismiss={dismissItem} busy={busy} />
              ))}
            </ul>
            {!isReminders && <Pager skip={skip} count={items.length} hasNext={hasNext} setSkip={setSkip} />}
          </>
        )}
      </div>

      <NotificationFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={(message) => {
          setFormOpen(false);
          showNotice(message);
        }}
      />
      <GenerateRemindersModal
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        onDone={(message) => {
          setRemindersOpen(false);
          showNotice(message);
          changeTab('reminders');
        }}
      />
    </Page>
  );
}