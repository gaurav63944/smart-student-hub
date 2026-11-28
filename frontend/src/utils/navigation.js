import { Activity, LayoutDashboard, Users } from 'lucide-react';

const system = { to: '/system', label: 'System status', icon: Activity };

// Sidebar entries by role. Later phases append items here.
const byRole = {
  student: [{ to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true }, system],
  faculty: [{ to: '/faculty', label: 'Dashboard', icon: LayoutDashboard, end: true }, system],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    system,
  ],
  management: [{ to: '/management', label: 'Dashboard', icon: LayoutDashboard, end: true }, system],
};

export const getNavigation = (role) => byRole[role] || [];
