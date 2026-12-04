import { FileText, Heart, LayoutDashboard, Settings, Shield } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import SidebarShell from '../components/layout/SidebarShell';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/cvs', label: 'My CVs', icon: FileText },
  { to: '/dashboard/templates', label: 'Saved Templates', icon: Heart },
  { to: '/dashboard/settings', label: 'Account Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { isAdmin } = useAuth();
  return (
    <SidebarShell
      nav={NAV}
      homeTo="/"
      extra={isAdmin && (
        <NavLink to="/admin" className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-ink-200 px-3 py-2.5 text-sm font-semibold text-ink-600 hover:bg-ink-100 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"><Shield size={18} />Admin panel</NavLink>
      )}
    />
  );
}
