import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ShieldCheck, User } from 'lucide-react';
import { AuthCard, InputField, Button, FormError } from '../components/AuthComponents';
import { toast } from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [step, setStep] = useState(1);
  const [resolvedEmail, setResolvedEmail] = useState('');
  const [formData, setFormData] = useState({
    identifier: '',
    otp: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    if (globalError) setGlobalError('');
  };

  const handleRequestOtp = async () => {
    if (!formData.identifier) {
      setErrors({ identifier: "Email or Phone Number is required" });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/send-login-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: formData.identifier })
      });
      const data = await response.json();
      
      if (data.success) {
        setResolvedEmail(data.email || formData.identifier);
        setStep(2);
        toast.success(`OTP Sent to ${data.email || 'your email'}! 🔐`, { duration: 6000 });
      } else {
        setGlobalError(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setGlobalError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData.otp) {
      setErrors({ otp: "OTP is required" });
      return;
    }
    if (formData.otp.length !== 6) {
      setErrors({ otp: "OTP must be 6 digits" });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-login-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resolvedEmail, otp: formData.otp })
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userProfile', JSON.stringify(data.data));
        toast.success('Successfully logged in!', { icon: '👋' });
        navigate('/');
      } else {
        setGlobalError(data.message || 'Invalid OTP code.');
      }
    } catch (err) {
      setGlobalError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step === 1) handleRequestOtp();
    else handleVerifyOtp();
  };

  return (
    <AuthCard title="Welcome Back" subtitle="Securely access your civic dashboard">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2">
        <FormError message={globalError} />
        
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <InputField 
              label="Email Address or Phone Number"
              name="identifier"
              type="text"
              placeholder="e.g. citizen@citysync.com or 9876543210"
              icon={User}
              value={formData.identifier}
              onChange={handleChange}
              error={errors.identifier}
            />
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <InputField 
              label="Secure OTP Code"
              name="otp"
              type="text"
              placeholder="123456"
              icon={ShieldCheck}
              value={formData.otp}
              onChange={handleChange}
              error={errors.otp}
              maxLength={6}
            />
            <p className="text-[11px] font-bold text-slate-500 text-center -mt-2 mb-4 bg-indigo-50 py-1.5 rounded-lg">Check your email for the 6-digit verification code.</p>
          </div>
        )}

        <Button type="submit" isLoading={isLoading}>
          {step === 1 ? 'Send OTP' : 'Sign In'}
        </Button>

        {step === 2 && (
          <button type="button" onClick={() => setStep(1)} className="text-xs text-center font-bold text-slate-500 hover:text-indigo-600 mt-2">
            Change Email/Phone
          </button>
        )}

        <div className="text-center mt-6">
          <span className="text-sm font-medium text-slate-500">Don't have an account? </span>
          <Link to="/signup" className="text-sm font-black text-indigo-600 hover:text-indigo-800 hover:underline transition-colors">
            Create an account
          </Link>
        </div>
      </form>
    </AuthCard>
  );
};

export default Login;
