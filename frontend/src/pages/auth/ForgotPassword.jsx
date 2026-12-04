import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MailCheck, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthHeading from './AuthHeading';
import { Input } from '../../components/common/FormFields';
import { Spinner } from '../../components/common/Feedback';
import { authService } from '../../services/authService';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function ForgotPassword() {
  useDocumentTitle('Forgot password');
  const [sentTo, setSentTo] = useState(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async ({ email }) => {
    try { await authService.forgotPassword(email); setSentTo(email); } catch (err) { toast.error(err.message); }
  };
  if (sentTo) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint-soft text-mint"><MailCheck size={30} /></span>
        <AuthHeading title="Check your inbox" text={`If an account exists for ${sentTo}, we've sent a link to reset your password. It expires in 30 minutes.`} />
        <Link to="/login" className="btn-outline w-full py-3">Back to log in</Link>
      </div>
    );
  }
  return (
    <>
      <AuthHeading title="Forgot your password?" text="Enter your email and we'll send you a secure reset link." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email' } })} />
        <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner size={16} />}Send reset link</button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500"><Link to="/login" className="font-bold text-cobalt-600 hover:underline dark:text-cobalt-300">Back to log in</Link></p>
    </>
  );
}
