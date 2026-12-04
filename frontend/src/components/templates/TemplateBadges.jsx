import { Crown, ScanLine, Sparkles } from 'lucide-react';
import Badge from '../common/Badge';
import { useCatalog } from '../../context/CatalogContext';

export default function TemplateBadges({ template, recommended = false }) {
  const { settings } = useCatalog();
  return (
    <div className="flex flex-wrap gap-1.5">
      {template.isPremium
        ? <Badge tone="premium"><Crown size={14} strokeWidth={2.5} aria-hidden="true" />Premium</Badge>
        : settings.monetizationEnabled && <Badge tone="free">Free</Badge>}
      {template.isAtsFriendly && <Badge tone="ats"><ScanLine size={11} />ATS</Badge>}
      {recommended && <Badge tone="info"><Sparkles size={11} />Recommended</Badge>}
    </div>
  );
}
