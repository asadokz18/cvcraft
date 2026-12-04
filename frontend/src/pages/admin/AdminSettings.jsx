import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';
import { PageHeader } from '../../components/admin/AdminUI';
import { Input, Textarea, Toggle } from '../../components/common/FormFields';
import { PageLoader, Spinner } from '../../components/common/Feedback';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const TOGGLES = [
  ['monetizationEnabled', 'Enable monetisation', 'Show Free/Premium labels and lock premium templates for free users.'],
  ['allowGuestBuilder', 'Allow guest CV building', 'Visitors can build and download CVs without an account (saved in their browser).'],
  ['allowRegistration', 'Allow new registrations', 'Turn off to temporarily stop new sign-ups.'],
  ['aiSuggestionsEnabled', 'AI summary suggestions', 'Show “Suggest from my details” in the summary step.'],
];

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AdminSettings() {
  useDocumentTitle('Website settings');
  const { reload } = useCatalog();
  const { setUser } = useAuth();
  const [smtpPassSet, setSmtpPassSet] = useState(false);
  const [testing, setTesting] = useState(false);
  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting, isDirty } } = useForm();

  useEffect(() => {
    adminService.settings()
      .then((r) => { setSmtpPassSet(Boolean(r.settings?.smtpPassSet)); reset(r.settings); })
      .catch((e) => toast.error(e.message));
  }, [reset]);

  const save = async (data) => {
    try {
      const r = await adminService.updateSettings(data);
      setSmtpPassSet(Boolean(r.settings?.smtpPassSet));
      reset(r.settings);
      if (r.settings?.adminEmail) setUser((prev) => (prev ? { ...prev, email: r.settings.adminEmail } : prev));
      reload();
      toast.success('Settings saved.');
    } catch (e) { toast.error(e.message); }
  };

  const clearPass = async () => {
    try {
      const r = await adminService.updateSettings({ clearSmtpPass: true });
      setSmtpPassSet(Boolean(r.settings?.smtpPassSet));
      reset(r.settings);
      toast.success('Saved SMTP password cleared.');
    } catch (e) { toast.error(e.message); }
  };

  const sendTest = async () => {
    setTesting(true);
    try {
      const r = await adminService.testEmail(watch('adminEmail'));
      toast.success(r.message || 'Test email sent.');
    } catch (e) { toast.error(e.message); } finally { setTesting(false); }
  };

  if (!control._formValues?.key && !control._formValues?.siteName) return <PageLoader />;

  return (
    <form onSubmit={handleSubmit(save)} className="mx-auto max-w-3xl space-y-6" noValidate>
      <PageHeader title="Website settings" text="Branding, email & SMTP configuration, features and monetisation." />
      <section className="card space-y-4 p-6">
        <h2 className="font-bold">Branding</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Site name" error={errors.siteName?.message} {...register('siteName', { required: 'Required', maxLength: { value: 40, message: 'Max 40 characters' } })} />
          <Input label="Support email" type="email" error={errors.supportEmail?.message} {...register('supportEmail', { required: 'Required', pattern: { value: EMAIL_RX, message: 'Invalid email' } })} />
          <Input label="Tagline" className="sm:col-span-2" {...register('tagline', { maxLength: 120 })} />
        </div>
        <Textarea label="Announcement bar" hint="Shown at the top of public pages. Leave empty to hide." rows={2} {...register('announcement', { maxLength: 200 })} />
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold">Admin Email &amp; SMTP</h2>
            <p className="text-xs text-ink-400">Change the admin login email and outgoing email (SMTP) server settings.</p>
          </div>
          <button type="button" onClick={sendTest} disabled={testing} className="btn-outline py-1.5 text-xs">
            {testing ? <Spinner size={13} /> : <Send size={13} />}Send test email
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Admin email (login)" type="email" placeholder="Enter admin email" error={errors.adminEmail?.message}
            {...register('adminEmail', { required: 'Admin email is required', pattern: { value: EMAIL_RX, message: 'Invalid email' } })} />
          <Input label="From address (EMAIL_FROM)" placeholder='CVCraft <asadokz18@gmail.com>' {...register('emailFrom', { maxLength: 120 })} />
          <Input label="SMTP_HOST" placeholder="smtp.gmail.com" {...register('smtpHost', { maxLength: 120 })} />
          <Input label="SMTP_PORT" type="number" placeholder="587" error={errors.smtpPort?.message}
            {...register('smtpPort', { min: { value: 1, message: 'Invalid port' }, max: { value: 65535, message: 'Invalid port' } })} />
          <Input label="SMTP_USER" placeholder="Enter SMTP username or Gmail address" {...register('smtpUser', { maxLength: 120 })} />
          <div>
            <Input label="SMTP_PASS" type="password" autoComplete="new-password"
              placeholder={smtpPassSet ? 'Saved — leave blank to keep current' : 'Enter SMTP password / app password'}
              {...register('smtpPass', { maxLength: 200 })} />
            {smtpPassSet && (
              <button type="button" onClick={clearPass} className="mt-1 text-xs font-semibold text-red-600 hover:underline">
                Clear saved SMTP password
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="font-bold">Features</h2>
        {TOGGLES.map(([name, label, desc]) => (
          <Controller key={name} name={name} control={control} render={({ field }) => <Toggle checked={Boolean(field.value)} onChange={field.onChange} label={label} description={desc} />} />
        ))}
      </section>
      <div className="flex justify-end"><button type="submit" className="btn-primary" disabled={isSubmitting || !isDirty}>{isSubmitting && <Spinner size={15} />}Save settings</button></div>
    </form>
  );
}
