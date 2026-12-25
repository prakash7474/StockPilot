import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { cn } from '@/utils/cn';

export interface MenuPanelProps {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  role?: 'menu' | 'dialog';
}

/** Floating panel shared by the notification and profile dropdowns. */
export function MenuPanel({ id, label, children, className, role = 'menu' }: MenuPanelProps) {
  return (
    <div
      id={id}
      role={role}
      aria-label={label}
      className={cn(
        'absolute right-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-1.5 shadow-popover',
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface MenuLinkItemProps {
  to: string;
  icon: IconName;
  label: string;
  description?: string;
  onSelect: () => void;
}

export function MenuLinkItem({ to, icon, label, description, onSelect }: MenuLinkItemProps) {
  return (
    <NavLink
      to={to}
      role="menuitem"
      onClick={onSelect}
      className="flex items-start gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-canvas focus-visible:bg-canvas"
    >
      <Icon name={icon} className="mt-0.5 h-4 w-4 text-ink-muted" />
      <span className="min-w-0">
        <span className="block font-medium">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs text-ink-muted">{description}</span>
        ) : null}
      </span>
    </NavLink>
  );
}
