import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthHeading from './AuthHeading';
import PasswordInput, { passwordRules } from './PasswordInput';
import { Input } from '../../components/common/FormFields';
import { Spinner } from '../../components/common/Feedback';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function Register() {
  useDocumentTitle('Create account');
  const { register: signUp } = useAuth();
  const { settings } = useCatalog();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const redirect = params.get('redirect') || '/dashboard';
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ confirm, terms, ...data }) => {
    try {
      const res = await signUp(data);
      toast.success(res.message || 'Account created! Check your email to verify it.', { duration: 5000 });
      navigate(redirect, { replace: true });
    } catch (err) { toast.error(err.message); }
  };

  if (!settings.allowRegistration) {
    return <><AuthHeading title="Registration is closed" text="New sign-ups are temporarily disabled. You can still build and download a CV without an account." /><Link to="/categories" className="btn-primary w-full py-3">Build a CV as a guest</Link></>;
  }

  return (
    <>
      <AuthHeading title="Create your account" text="Save your CVs permanently and edit them from any device." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Full name" icon={User} autoComplete="name" placeholder="Enter your full name" error={errors.name?.message} {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' }, maxLength: { value: 80, message: 'Max 80 characters' } })} />
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email' } })} />
        <PasswordInput label="Password" autoComplete="new-password" placeholder="Enter your password" hint="Use 8+ characters with letters and a number." error={errors.password?.message} {...register('password', passwordRules)} />
        <PasswordInput label="Confirm password" autoComplete="new-password" placeholder="Confirm your password" error={errors.confirm?.message} {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
        <label className="flex items-start gap-2 text-sm text-ink-500 dark:text-ink-300">
          <input type="checkbox" className="mt-0.5 h-4 w-4 rounded accent-cobalt-500" {...register('terms', { required: true })} />
          <span>I agree to the <Link to="/terms" className="font-semibold underline">Terms</Link> and <Link to="/privacy" className="font-semibold underline">Privacy Policy</Link>.{errors.terms && <span className="block text-xs font-medium text-red-600">Please accept to continue.</span>}</span>
        </label>
        <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner size={16} />}Create account</button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="font-bold text-cobalt-600 hover:underline dark:text-cobalt-300">Log in</Link></p>
    </>
  );
}
