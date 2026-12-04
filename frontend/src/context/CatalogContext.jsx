import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { categoryService, templateService } from '../services/catalogService';
import { settingsService } from '../services/miscService';

const CatalogContext = createContext(null);

const DEFAULT_SETTINGS = { siteName: 'CVCraft', tagline: 'Build Your CV. Shape Your Future.', monetizationEnabled: false, allowGuestBuilder: true, allowRegistration: true, aiSuggestionsEnabled: true, supportEmail: 'asadokz18@gmail.com', announcement: '' };

/** Loads categories, templates and public site settings once and shares them app-wide. */
export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [styles, setStyles] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, t, s] = await Promise.all([categoryService.list(), templateService.list(), settingsService.get()]);
      setCategories(c.categories);
      setTemplates(t.templates);
      setStyles(t.styles || []);
      setSettings({ ...DEFAULT_SETTINGS, ...s.settings });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => {
    const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
    const templateBySlug = Object.fromEntries(templates.map((t) => [t.slug, t]));
    return {
      categories, templates, styles, settings, loading, error, reload: load,
      getCategory: (slug) => categoryBySlug[slug],
      getTemplate: (slug) => templateBySlug[slug] || templates[0],
    };
  }, [categories, templates, styles, settings, loading, error, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
