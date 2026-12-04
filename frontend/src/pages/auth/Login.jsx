import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthHeading from './AuthHeading';
import PasswordInput from './PasswordInput';
import { Input } from '../../components/common/FormFields';
import { Spinner } from '../../components/common/Feedback';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function Login() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const redirect = params.get('redirect') || '/dashboard';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirect, { replace: true });
    } catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <AuthHeading title="Welcome back" text="Log in to access your saved CVs." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="Enter your email address" error={errors.email?.message} {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email' } })} />
        <PasswordInput label="Password" placeholder="Enter your password" error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-semibold text-cobalt-600 hover:underline dark:text-cobalt-300">Forgot password?</Link></div>
        <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner size={16} />}Log in</button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">New to CVCraft? <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="font-bold text-cobalt-600 hover:underline dark:text-cobalt-300">Create a free account</Link></p>
      <p className="mt-3 text-center text-xs text-ink-400">Or <Link to="/categories" className="font-semibold underline">continue without an account</Link> — your draft stays in this browser.</p>
    </>
  );
}
