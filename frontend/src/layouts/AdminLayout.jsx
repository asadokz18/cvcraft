import { BarChart3, FileText, FolderKanban, LayoutTemplate, Settings, Users, ArrowLeftRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import SidebarShell from '../components/layout/SidebarShell';
import Badge from '../components/common/Badge';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: BarChart3, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/cvs', label: 'CVs', icon: FileText },
  { to: '/admin/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <SidebarShell
      nav={NAV}
      homeTo="/admin"
      badge={<Badge tone="premium">Admin</Badge>}
      extra={<NavLink to="/dashboard" className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-ink-200 px-3 py-2.5 text-sm font-semibold text-ink-600 hover:bg-ink-100 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"><ArrowLeftRight size={18} />User dashboard</NavLink>}
    />
  );
}
