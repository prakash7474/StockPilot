import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { NavItem } from '@/types';
import { navItems } from '@/data/navigation';
import { demoUser } from '@/data/store';
import { Icon } from '@/components/ui/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { layoutTokens } from '@/styles/tokens';
import { cn } from '@/utils/cn';

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      to="/"
      aria-label="StockPilot overview"
      className="flex items-center gap-2.5 rounded-lg px-1 py-1"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-700 text-white">
        <Icon name="package" className="h-5 w-5" />
      </span>
      {!collapsed ? (
        <span className="min-w-0">
          <span className="block text-base font-semibold leading-tight tracking-tight text-ink">
            StockPilot
          </span>
          <span className="block text-[11px] leading-tight text-ink-muted">
            Retail inventory
          </span>
        </span>
      ) : null}
    </Link>
  );
}

function NavList({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4">
      {!collapsed ? (
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">
          Workspace
        </p>
      ) : null}
      <ul className="space-y-1">
        {navItems.map((item: NavItem) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-label={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors',
                  collapsed && 'justify-center px-0',
                  isActive
                    ? 'bg-primary-50 font-semibold text-primary-800'
                    : 'font-medium text-ink-muted hover:bg-canvas hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    className={cn(
                      'h-[18px] w-[18px]',
                      isActive ? 'text-primary-700' : 'text-ink-subtle group-hover:text-ink-muted',
                    )}
                  />
                  {!collapsed ? (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.sprint ? (
                        <span
                          aria-hidden="true"
                          className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-subtle"
                        >
                          S{item.sprint}
                        </span>
                      ) : null}
                    </>
                  ) : null}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ProfileFooter({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="border-t border-line p-3">
      <div className={cn('flex items-center gap-3', collapsed && 'flex-col gap-2')}>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-800"
          title={collapsed ? `${demoUser.name} · ${demoUser.role}` : undefined}
        >
          {demoUser.initials}
        </span>
        {!collapsed ? (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{demoUser.name}</p>
            <p className="truncate text-xs text-ink-muted">{demoUser.role}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface DesktopSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function DesktopSidebar({ collapsed, onToggleCollapse }: DesktopSidebarProps) {
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    <aside
      aria-label="Sidebar"
      className="fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex"
      style={{ width: collapsed ? layoutTokens.sidebarCollapsedWidth : layoutTokens.sidebarWidth }}
    >
      <div className={cn('flex h-16 items-center border-b border-line px-4', collapsed && 'justify-center px-2')}>
        <Brand collapsed={collapsed} />
      </div>

      <NavList collapsed={collapsed} />

      <div className="border-t border-line p-3">
        <div className={cn('flex items-center gap-3', collapsed && 'flex-col gap-2')}>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-800"
            title={collapsed ? `${demoUser.name} · ${demoUser.role}` : undefined}
          >
            {demoUser.initials}
          </span>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{demoUser.name}</p>
              <p className="truncate text-xs text-ink-muted">{demoUser.role}</p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-canvas hover:text-ink',
              !collapsed && 'ml-auto',
            )}
          >
            <Icon
              name={collapsed ? 'chevrons-right' : 'chevrons-left'}
              className="h-4 w-4"
            />
          </button>
        </div>
      </div>
    </aside>
  );
}

export interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useDismiss(panelRef, onClose, open);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-ink/40" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface shadow-popover"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <Brand collapsed={false} />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-muted hover:bg-canvas hover:text-ink"
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>

        <NavList collapsed={false} onNavigate={onClose} />
        <ProfileFooter collapsed={false} />
      </div>
    </div>
  );
}
