import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Camera, MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Input } from '../../components/common/FormFields';
import { Spinner } from '../../components/common/Feedback';
import Modal from '../../components/common/Modal';
import { Avatar } from '../../components/layout/UserMenu';
import PasswordInput, { passwordRules } from '../auth/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { authService } from '../../services/authService';
import { validateImage } from '../../utils/image';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const Card = ({ title, text, children, danger }) => (
  <section className={`card p-6 ${danger ? 'border-red-200 dark:border-red-500/30' : ''}`}>
    <h2 className={`text-lg font-bold ${danger ? 'text-red-600' : ''}`}>{title}</h2>
    {text && <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{text}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

export default function AccountSettings() {
  useDocumentTitle('Account settings');
  const { user, setUser, applyAuth, logout } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const profile = useForm({ defaultValues: { name: user.name, headline: user.headline || '' } });
  const pwd = useForm();
  const del = useForm();

  const saveProfile = async (data) => {
    try { const r = await userService.updateProfile(data); setUser(r.user); toast.success('Profile updated.'); profile.reset(data); } catch (e) { toast.error(e.message); }
  };
  const changePassword = async ({ currentPassword, newPassword }) => {
    try { const r = await userService.changePassword({ currentPassword, newPassword }); applyAuth(r); toast.success('Password changed.'); pwd.reset(); } catch (e) { toast.error(e.message); }
  };
  const uploadAvatar = async (file) => {
    const err = validateImage(file, 2);
    if (err) { toast.error(err); return; }
    setUploading(true);
    try { const r = await userService.uploadAvatar(file); setUser(r.user); toast.success('Profile photo updated.'); } catch (e) { toast.error(e.message); } finally { setUploading(false); if (fileRef.current) fileRef.current.value = ''; }
  };
  const deleteAccount = async ({ password }) => {
    try { await userService.deleteAccount(password); await logout(); toast.success('Your account has been deleted.'); navigate('/'); } catch (e) { toast.error(e.message); }
  };
  const resend = async () => { try { toast.success((await authService.resendVerification()).message); } catch (e) { toast.error(e.message); } };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><h1 className="text-3xl font-extrabold">Account settings</h1><p className="mt-1 text-ink-500 dark:text-ink-300">Manage your profile, password and account.</p></div>

      <Card title="Profile" text="Your name is shown in the dashboard.">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative">
            <Avatar user={user} size={72} />
            {uploading && <span className="absolute inset-0 grid place-items-center rounded-full bg-white/70 dark:bg-ink-900/70"><Spinner /></span>}
          </div>
          <div>
            <button type="button" className="btn-outline py-2 text-xs" onClick={() => fileRef.current?.click()} disabled={uploading}><Camera size={14} />Change photo</button>
            <p className="mt-1 text-xs text-ink-400">JPG, PNG or WEBP, max 2 MB.</p>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
          </div>
        </div>
        <form onSubmit={profile.handleSubmit(saveProfile)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Input label="Full name" placeholder="Enter your full name" error={profile.formState.errors.name?.message} {...profile.register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' }, maxLength: { value: 80, message: 'Max 80 characters' } })} />
          <Input label="Email" value={user.email} disabled hint={user.isVerified ? 'Verified' : undefined} readOnly />
          <Input label="Headline" className="sm:col-span-2" placeholder="Enter your professional headline" error={profile.formState.errors.headline?.message} {...profile.register('headline', { maxLength: { value: 120, message: 'Max 120 characters' } })} />
          <div className="flex items-center gap-3 sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={profile.formState.isSubmitting || !profile.formState.isDirty}>{profile.formState.isSubmitting && <Spinner size={15} />}Save changes</button>
            {!user.isVerified && <button type="button" className="btn-ghost text-xs" onClick={resend}><MailCheck size={14} />Resend verification email</button>}
          </div>
        </form>
      </Card>

      <Card title="Change password" text="Changing your password signs you out on other devices.">
        <form onSubmit={pwd.handleSubmit(changePassword)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <PasswordInput label="Current password" className="sm:col-span-2" error={pwd.formState.errors.currentPassword?.message} {...pwd.register('currentPassword', { required: 'Enter your current password' })} />
          <PasswordInput label="New password" autoComplete="new-password" error={pwd.formState.errors.newPassword?.message} {...pwd.register('newPassword', passwordRules)} />
          <PasswordInput label="Confirm new password" autoComplete="new-password" error={pwd.formState.errors.confirm?.message} {...pwd.register('confirm', { validate: (v) => v === pwd.watch('newPassword') || 'Passwords do not match' })} />
          <div className="sm:col-span-2"><button type="submit" className="btn-primary" disabled={pwd.formState.isSubmitting}>{pwd.formState.isSubmitting && <Spinner size={15} />}Update password</button></div>
        </form>
      </Card>

      <Card title="Delete account" text="Permanently delete your account and all of your CVs. This cannot be undone." danger>
        <button type="button" className="btn-danger" onClick={() => setDeleteOpen(true)}>Delete my account</button>
      </Card>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?" size="sm">
        <form onSubmit={del.handleSubmit(deleteAccount)} className="space-y-4 p-5" noValidate>
          <p className="text-sm text-ink-500 dark:text-ink-300">All your CVs will be deleted permanently. Enter your password to confirm.</p>
          <PasswordInput label="Password" error={del.formState.errors.password?.message} {...del.register('password', { required: 'Password is required' })} />
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setDeleteOpen(false)}>Cancel</button>
            <button type="submit" className="btn-danger" disabled={del.formState.isSubmitting}>{del.formState.isSubmitting && <Spinner size={15} />}Delete forever</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
