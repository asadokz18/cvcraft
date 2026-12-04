import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';

/** Favourite templates for signed-in users (stored on the user document). */
export default function useSavedTemplates() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const ids = (user?.savedTemplates || []).map((x) => (typeof x === 'string' ? x : x._id));
  const isSaved = useCallback((t) => ids.includes(t._id), [ids]);
  const toggle = useCallback(async (t) => {
    if (!user) { toast('Log in to save templates.', { icon: '💙' }); navigate(`/login?redirect=${encodeURIComponent('/templates')}`); return; }
    try {
      const res = await userService.toggleSavedTemplate(t._id);
      setUser((u) => ({ ...u, savedTemplates: res.savedTemplates }));
      toast.success(res.message);
    } catch (err) { toast.error(err.message); }
  }, [user, setUser, navigate]);
  return { isSaved, toggle, enabled: Boolean(user) };
}
