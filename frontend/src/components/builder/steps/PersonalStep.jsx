import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AtSign, Globe, Link2, MapPin, Phone } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { Input } from '../../common/FormFields';
import { Toggle } from '../../common/FormFields';
import ImagePicker from '../ImagePicker';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { useBuilder } from '../../../context/BuilderContext';

const URL_RX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/[^\s]*)?$/i;
const urlRule = { validate: (v) => !v || URL_RX.test(v.trim()) || 'Enter a valid URL (e.g. linkedin.com/in/you)' };

/** Personal information – managed with React Hook Form and synced live into the CV. */
export default function PersonalStep() {
  const { cv, update, category, template } = useBuilder();
  const { photo: _initialPhoto, ...defaultValues } = cv.personal;
  const { register, watch, formState: { errors } } = useForm({ defaultValues, mode: 'onChange' });

  useEffect(() => {
    // Photo is managed by ImagePicker outside React Hook Form, so avoid overwriting it with stale defaultValues.
    const sub = watch((values, info) => {
      if (info?.name) {
        update(`personal.${info.name}`, values[info.name]);
        return;
      }
      const { photo: _photo, ...fields } = values;
      update('personal', (prev) => ({ ...prev, ...fields }));
    });
    return () => sub.unsubscribe();
  }, [watch, update]);

  const highlight = category?.highlightFields || [];
  const rec = (k) => (highlight.includes(k) ? `Recommended for ${category.name}` : undefined);
  const photoHiddenByTemplate = template?.layout === 'ats';

  return (
    <div>
      <StepHeader title="Personal information" text="How recruiters will contact you. Fields marked * are recommended." tips={STEP_TIPS.personal} />
      <div className="card mb-5 space-y-4 p-4">
        <ImagePicker value={cv.personal.photo} onChange={(v) => update('personal.photo', v)} />
        <Toggle checked={cv.customization.showPhoto !== false} onChange={(v) => update('customization.showPhoto', v)} label="Show photo on CV"
          description={photoHiddenByTemplate ? 'The ATS template never shows photos.' : 'Many employers (US/UK) prefer CVs without photos.'} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" required placeholder="Enter your full name" error={errors.fullName?.message} {...register('fullName', { required: 'Your name is required', maxLength: { value: 80, message: 'Max 80 characters' } })} />
        <Input label="Professional title" required placeholder="Enter your professional title" error={errors.title?.message} {...register('title', { required: 'Add a professional title', maxLength: { value: 100, message: 'Max 100 characters' } })} />
        <Input label="Email address" required type="email" icon={AtSign} placeholder="Enter your email address" error={errors.email?.message} {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email' } })} />
        <Input label="Phone number" required type="tel" icon={Phone} placeholder="Enter your phone number" error={errors.phone?.message} {...register('phone', { pattern: { value: /^[+\d][\d\s().-]{5,24}$/, message: 'Enter a valid phone number' } })} />
        <Input label="Country" icon={MapPin} placeholder="Enter your country" {...register('country')} />
        <Input label="City" placeholder="Enter your city" {...register('city')} />
        <Input label="Complete address (optional)" className="sm:col-span-2" placeholder="Enter your complete address" {...register('address')} />
        <Input label="LinkedIn profile" icon={FaLinkedin} placeholder="Enter your LinkedIn profile URL" hint={rec('linkedin')} error={errors.linkedin?.message} {...register('linkedin', urlRule)} />
        <Input label="GitHub profile" icon={FaGithub} placeholder="Enter your GitHub profile URL" hint={rec('github')} error={errors.github?.message} {...register('github', urlRule)} />
        <Input label="Portfolio website" icon={Link2} placeholder="Enter your portfolio website URL" hint={rec('portfolio')} error={errors.portfolio?.message} {...register('portfolio', urlRule)} />
        <Input label="Personal website" icon={Globe} placeholder="Enter your personal website URL" hint={rec('website')} error={errors.website?.message} {...register('website', urlRule)} />
        <Input label="Date of birth (optional)" type="date" max={new Date().toISOString().slice(0, 10)} {...register('dob')} />
        <Input label="Nationality (optional)" placeholder="Enter your nationality" {...register('nationality')} />
      </div>
    </div>
  );
}
