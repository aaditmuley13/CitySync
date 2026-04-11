import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Phone, User, ShieldCheck } from 'lucide-react';
import { AuthCard, InputField, Button, FormError } from '../components/AuthComponents';
import { toast } from 'react-hot-toast';

const Signup = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    otp: ''
  });
  const [errors, setErrors] = useState({});

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.phone) newErrors.phone = "Phone Number is required";
    
    return newErrors;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.otp) newErrors.otp = "OTP is required";
    else if (formData.otp.length !== 6) newErrors.otp = "OTP must be 6 digits";
    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    if (globalError) setGlobalError('');
  };

  const handleRequestOtp = async () => {
    const validationErrors = validateStep1();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/send-signup-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, phone: formData.phone })
      });
      const data = await response.json();
      
      if (data.success) {
        setStep(2);
        toast.success(`Verification code sent to ${formData.email}`, { duration: 6000 });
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
    const validationErrors = validateStep2();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-signup-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData) // Includes name, email, phone, otp
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userProfile', JSON.stringify(data.data)); // Store full user object
        toast.success('Account created securely!', { icon: '🎉' });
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
    <AuthCard title="Create Account" subtitle="Join CitySync and start reporting issues">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2">
        <FormError message={globalError} />
        
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <InputField 
              label="Full Name"
              name="name"
              type="text"
              placeholder="Alex Citizen"
              icon={User}
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
            />

            <InputField 
              label="Email Address"
              name="email"
              type="email"
              placeholder="citizen@citysync.com"
              icon={Mail}
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />
            
            <InputField 
              label="Phone Number"
              name="phone"
              type="tel"
              placeholder="9876543210"
              icon={Phone}
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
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
          {step === 1 ? 'Verify Email' : 'Create Account'}
        </Button>

        {step === 2 && (
          <button type="button" onClick={() => setStep(1)} className="text-xs text-center font-bold text-slate-500 hover:text-indigo-600 mt-2">
            Go back and edit details
          </button>
        )}

        <div className="text-center mt-6">
          <span className="text-sm font-medium text-slate-500">Already have an account? </span>
          <Link to="/login" className="text-sm font-black text-indigo-600 hover:text-indigo-800 hover:underline transition-colors">
            Sign In
          </Link>
        </div>
      </form>
    </AuthCard>
  );
};

export default Signup;
