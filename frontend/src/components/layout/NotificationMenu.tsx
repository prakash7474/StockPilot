import { useRef, useState } from 'react';
import { demoNotifications } from '@/data/store';
import { Icon } from '@/components/ui/Icon';
import { MenuPanel } from '@/components/ui/Menu';
import { useDismiss } from '@/hooks/useDismiss';
import { toneSoftSurfaceClass } from '@/utils/inventory';
import { cn } from '@/utils/cn';

export function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(() => demoNotifications.length);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = 'notifications-menu';

  const close = () => setOpen(false);

  useDismiss(
    containerRef,
    () => {
      setOpen(false);
    },
    open,
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={
          unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            close();
            triggerRef.current?.focus();
          }
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
      >
        <Icon name="bell" className="h-[18px] w-[18px]" />
        {unreadCount > 0 ? (
          <span
            className="absolute right-2 top-2 h-2 w-2 rounded-full bg-critical ring-2 ring-surface"
            aria-hidden="true"
          />
        ) : null}
      </button>

      {open ? (
        <MenuPanel id={panelId} label="Notifications">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            <span className="text-xs text-ink-muted">Demo alerts</span>
          </div>

          <ul className="max-h-80 overflow-y-auto border-t border-line py-1">
            {demoNotifications.map((notification) => (
              <li
                key={notification.id}
                role="menuitem"
                tabIndex={-1}
                className="flex items-start gap-3 rounded-lg px-3 py-2"
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
                    toneSoftSurfaceClass[notification.tone],
                  )}
                >
                  <Icon name={notification.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{notification.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {notification.body}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-subtle">{notification.timeLabel}</p>
                </div>
                {unreadCount > 0 ? (
                  <span
                    className="ml-auto mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-critical"
                    aria-label="Unread"
                  />
                ) : null}
              </li>
            ))}
          </ul>

          <div className="border-t border-line p-2">
            <button
              type="button"
              role="menuitem"
              disabled={unreadCount === 0}
              onClick={() => setUnreadCount(0)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50 disabled:cursor-default disabled:text-ink-subtle disabled:hover:bg-transparent"
            >
              <Icon name="check" className="h-3.5 w-3.5" />
              {unreadCount === 0 ? 'All caught up' : 'Mark all as read'}
            </button>
          </div>
        </MenuPanel>
      ) : null}
    </div>
  );
}
