import { Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthHeading from './AuthHeading';
import PasswordInput from './PasswordInput';
import { Input } from '../../components/common/FormFields';
import { Spinner } from '../../components/common/Feedback';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AdminLogin() {
  useDocumentTitle('Admin login');
  const { login, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  if (isAdmin) return <Navigate to="/admin" replace />;

  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      if (user.role !== 'admin') { await logout(); toast.error('This account does not have admin access.'); return; }
      toast.success('Welcome to the admin panel.');
      navigate('/admin', { replace: true });
    } catch (err) { toast.error(err.message); }
  };
  return (
    <>
      <span className="mb-4 inline-grid h-12 w-12 place-items-center rounded-xl bg-ink text-marker dark:bg-white dark:text-ink"><ShieldCheck size={24} /></span>
      <AuthHeading title="Admin login" text="Restricted area for CVCraft administrators." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Admin email" type="email" icon={Mail} autoComplete="email" placeholder="Enter your admin email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
        <PasswordInput label="Password" placeholder="Enter your password" error={errors.password?.message} {...register('password', { required: 'Password is required' })} />
        <button type="submit" className="btn-dark w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner size={16} />}Log in as admin</button>
      </form>
    </>
  );
}
