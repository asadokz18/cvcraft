import { useState } from 'react';
import { X } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';

export default function AnnouncementBar() {
  const { settings } = useCatalog();
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem('cvcraft_ann') === settings.announcement; } catch { return false; } });
  if (!settings.announcement || hidden) return null;
  const close = () => { try { sessionStorage.setItem('cvcraft_ann', settings.announcement); } catch { /* ignore */ } setHidden(true); };
  return (
    <div className="relative bg-marker px-10 py-2 text-center text-sm font-semibold text-ink">
      {settings.announcement}
      <button type="button" onClick={close} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-black/10" aria-label="Dismiss announcement"><X size={15} /></button>
    </div>
  );
}
