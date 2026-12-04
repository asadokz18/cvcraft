import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthHeading from './AuthHeading';
import PasswordInput, { passwordRules } from './PasswordInput';
import { Spinner } from '../../components/common/Feedback';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function ResetPassword() {
  useDocumentTitle('Reset password');
  const { token } = useParams();
  const navigate = useNavigate();
  const { applyAuth } = useAuth();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async ({ password }) => {
    try {
      const res = await authService.resetPassword(token, password);
      applyAuth(res);
      toast.success('Password updated. You are now logged in.');
      navigate('/dashboard', { replace: true });
    } catch (err) { toast.error(err.message); }
  };
  return (
    <>
      <AuthHeading title="Choose a new password" text="Your new password must be at least 8 characters and include a number." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <PasswordInput label="New password" autoComplete="new-password" placeholder="Enter your new password" error={errors.password?.message} {...register('password', passwordRules)} />
        <PasswordInput label="Confirm new password" autoComplete="new-password" placeholder="Confirm your new password" error={errors.confirm?.message} {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
        <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner size={16} />}Update password</button>
      </form>
    </>
  );
}
