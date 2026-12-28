import type { DemoNotification, DemoStore, DemoUser } from '@/types';

export const demoStore: DemoStore = {
  id: 'store-001',
  name: 'Green Valley Market',
  location: 'Indiranagar, Bengaluru',
  type: 'Supermarket and apparel',
};

export const demoUser: DemoUser = {
  name: 'Ananya Rao',
  role: 'Store Manager',
  email: 'ananya.rao@greenvalleymarket.example',
  initials: 'AR',
};

export const demoNotifications: DemoNotification[] = [
  {
    id: 'ntf-001',
    title: 'New near-expiry alert',
    body: 'Amul Taaza Toned Milk 1L (batch B-2412) expires tomorrow.',
    timeLabel: '10 min ago',
    tone: 'critical',
    icon: 'clock',
  },
  {
    id: 'ntf-002',
    title: 'Low stock reached',
    body: 'Tropicana Orange Juice 1L has 12 units against a reorder level of 18.',
    timeLabel: '1 hour ago',
    tone: 'warning',
    icon: 'alert-triangle',
  },
  {
    id: 'ntf-003',
    title: 'Slow-moving stock detected',
    body: "Men's Linen Shirt - Sky Blue has been in stock for 96 days.",
    timeLabel: '3 hours ago',
    tone: 'info',
    icon: 'trending-down',
  },
];
