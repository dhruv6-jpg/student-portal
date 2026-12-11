export interface NavItem {
  label: string;
  route: string;
  icon: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: '▦' },
  { label: 'Students', route: '/students', icon: '☺' },
  { label: 'Courses', route: '/courses', icon: '❏' },
];
