import type { NavItem } from '@/types';

export const navItems: NavItem[] = [
  {
    label: 'Overview',
    to: '/',
    icon: 'grid',
    description: 'Store performance, stock health and daily priorities.',
    end: true,
  },
  {
    label: 'Franchise',
    to: '/franchise',
    icon: 'compass',
    description: 'Compare branches, inventory health and alerts.',
  },
  {
    label: 'My Store',
    to: '/store',
    icon: 'store',
    description: 'Interactive floor model of the physical store.',
  },
  {
    label: 'Store Builder',
    to: '/store-builder',
    icon: 'layout',
    description: 'Configure store details, floors, departments and layout.',
  },
  {
    label: 'Inventory',
    to: '/inventory',
    icon: 'package',
    description: 'Products, batches and stock levels.',
    sprint: 2,
  },
  {
    label: 'Billing / POS',
    to: '/billing',
    icon: 'receipt',
    description: 'Billing counter and automatic stock deduction.',
    sprint: 4,
  },
  {
    label: 'Expiry & Risk',
    to: '/expiry-risk',
    icon: 'clock',
    description: 'Expiry tracking, slow-moving stock and risk scoring.',
    sprint: 3,
  },
  {
    label: 'Discounts',
    to: '/discounts',
    icon: 'tag',
    description: 'Intelligent markdown recommendations.',
    sprint: 5,
  },
  {
    label: 'Analytics',
    to: '/analytics',
    icon: 'chart',
    description: 'Revenue, inventory value and performance reports.',
    sprint: 6,
  },
  {
    label: 'Suppliers',
    to: '/suppliers',
    icon: 'truck',
    description: 'Supplier records and purchase history.',
    sprint: 2,
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: 'settings',
    description: 'Store profile, users and permissions.',
    sprint: 2,
  },
];

export function findNavItem(pathname: string): NavItem | undefined {
  return navItems.find((item) => (item.end ? item.to === pathname : pathname === item.to || pathname.startsWith(`${item.to}/`)));
}
