import { Link } from 'react-router-dom';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Bell } from 'lucide-react';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/api/admin.hooks';
import { formatUtcDateTime } from '../../super-admin/components/time';

const BELL_LIMIT = 50; // the badge shows the unread count within the latest 50
const PREVIEW = 5;

// Bell in the Admin header: unread badge plus the latest notifications. Refreshes every minute.
export default function NotificationBell() {
  const list = useNotifications({ limit: BELL_LIMIT }, { refetchInterval: 60_000 });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const items = list.data?.items ?? [];
  const unread = list.data?.unread_count ?? 0;
  const badge = unread > 9 ? '9+' : String(unread);

  return (
    <Popover className="relative">
      <PopoverButton
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-canvas"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
            {badge}
          </span>
        )}
      </PopoverButton>

      <PopoverPanel className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-card border border-line bg-surface shadow-lg">
        {({ close }) => (
          <>
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-semibold text-ink">Notifications</p>
              <button
                type="button"
                disabled={unread === 0 || markAll.isPending}
                onClick={() => markAll.mutate()}
                className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                Mark all read
              </button>
            </div>

            {list.isPending ? (
              <p className="px-4 py-6 text-center text-sm text-ink-soft">Loading…</p>
            ) : list.isError ? (
              <p className="px-4 py-6 text-center text-sm text-ink-soft">Could not load notifications.</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-ink-soft">You are all caught up.</p>
            ) : (
              <ul className="max-h-80 divide-y divide-line overflow-y-auto">
                {items.slice(0, PREVIEW).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => !item.is_read && markRead.mutate(item.id)}
                      className={`block w-full px-4 py-3 text-left hover:bg-canvas ${item.is_read ? '' : 'bg-primary-light/40'}`}
                    >
                      <span className="flex items-center gap-2">
                        {!item.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                        <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-ink-soft">{item.message}</span>
                      <span className="mt-1 block text-[11px] text-ink-soft">{formatUtcDateTime(item.created_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <Link
              to="/admin/notifications"
              onClick={() => close()}
              className="block border-t border-line px-4 py-3 text-center text-sm font-medium text-primary hover:bg-canvas"
            >
              View all notifications
            </Link>
          </>
        )}
      </PopoverPanel>
    </Popover>
  );
}