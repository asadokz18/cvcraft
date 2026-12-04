import { ICONS } from '../../utils/iconMap';

/** Renders the Lucide icon whose name is stored on a category. */
export default function CategoryIcon({ name, size = 22, ...props }) {
  const Icon = ICONS[name] || ICONS.Briefcase;
  return <Icon size={size} {...props} />;
}
