import type { BottomNavItem } from '../components/BottomNav';

export const CLIENT_NAV_ITEMS: BottomNavItem[] = [
  { key: 'home', label: 'الرئيسية', icon: '🏠', href: '/home' },
  { key: 'bookings', label: 'طلباتي', icon: '🧾', href: '/bookings' },
  { key: 'profile', label: 'حسابي', icon: '👤', href: '/profile' },
];

export const CRAFTSMAN_NAV_ITEMS: BottomNavItem[] = [
  { key: 'dashboard', label: 'لوحتي', icon: '📋', href: '/dashboard' },
  { key: 'profile', label: 'ملفي', icon: '👤', href: '/craftsman-profile' },
];
