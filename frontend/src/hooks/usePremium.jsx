import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';

/** Premium template access (only enforced when the admin enables monetisation). */
export default function usePremium() {
  const { user } = useAuth();
  const { settings } = useCatalog();
  const hasPremium = user?.plan === 'premium' || user?.role === 'admin';
  const isLocked = useCallback((t) => Boolean(settings.monetizationEnabled && t?.isPremium && !hasPremium), [settings.monetizationEnabled, hasPremium]);
  const explainLocked = useCallback((t) => {
    toast((x) => (
      <span className="text-sm">
        <b>{t.name}</b> is a Premium template.{' '}
        <a className="font-bold text-cobalt-600 underline" href={`mailto:${settings.supportEmail}?subject=${encodeURIComponent('Upgrade to CVCraft Premium')}`} onClick={() => toast.dismiss(x.id)}>Contact us to upgrade</a>
      </span>
    ), { icon: '👑', duration: 6000 });
  }, [settings.supportEmail]);
  return { hasPremium, isLocked, explainLocked };
}
