import { forwardRef, useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Input } from '../../components/common/FormFields';

export const passwordRules = {
  required: 'Password is required',
  minLength: { value: 8, message: 'At least 8 characters' },
  validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use letters and at least one number',
};

const PasswordInput = forwardRef(({ className = '', ...props }, ref) => {
  const [show, setShow] = useState(false);
  return (
    <div className={`relative ${className}`}>
      <Input ref={ref} type={show ? 'text' : 'password'} icon={Lock} autoComplete="current-password" {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-[34px] rounded p-1 text-ink-400 hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    </div>
  );
});
export default PasswordInput;
