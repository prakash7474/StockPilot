import { useRef, useState } from 'react';
import { demoStore, demoUser } from '@/data/store';
import { Icon } from '@/components/ui/Icon';
import { MenuLinkItem, MenuPanel } from '@/components/ui/Menu';
import { useDismiss } from '@/hooks/useDismiss';

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = 'profile-menu';

  const close = () => setOpen(false);

  useDismiss(containerRef, close, open);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open profile menu"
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
        className="flex items-center gap-1.5 rounded-full border border-line bg-surface p-1 pr-1 sm:pr-2"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-[11px] font-semibold text-primary-800">
          {demoUser.initials}
        </span>
        <Icon name="chevron-down" className="hidden h-3.5 w-3.5 text-ink-subtle sm:block" />
      </button>

      {open ? (
        <MenuPanel id={panelId} label="Profile menu">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-800">
              {demoUser.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{demoUser.name}</p>
              <p className="truncate text-xs text-ink-muted">
                {demoUser.role} · {demoStore.name}
              </p>
            </div>
          </div>

          <div className="border-t border-line py-1">
            <MenuLinkItem
              to="/settings"
              icon="settings"
              label="Settings"
              description="Store profile, users and permissions."
              onSelect={close}
            />
          </div>

          <div className="border-t border-line px-3 py-2.5">
            <p className="text-[11px] leading-relaxed text-ink-muted">
              Demo profile. Real sign-in and roles arrive in Sprint 2.
            </p>
          </div>
        </MenuPanel>
      ) : null}
    </div>
  );
}
