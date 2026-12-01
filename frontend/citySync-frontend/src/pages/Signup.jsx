import { useState, useEffect } from 'react';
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

  useEffect(() => {
    const isAuthed = localStorage.getItem('isAuthenticated') === 'true' || Boolean(localStorage.getItem('token'));
    if (isAuthed) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = "Invalid email format";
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
        if (data.devOtp) {
          setFormData(prev => ({ ...prev, otp: data.devOtp }));
          toast.success(`[Dev Mode] OTP auto-filled: ${data.devOtp}`, { duration: 8000 });
        } else {
          toast.success('Verification code sent to your email! 📧', { duration: 6000 });
        }
      } else {
        setGlobalError(data.message || 'Failed to send OTP.');
      }
    } catch {
      setGlobalError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData.otp || formData.otp.length !== 6) {
      setErrors({ otp: "OTP must be 6 digits" });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-signup-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data));
        localStorage.setItem('userProfile', JSON.stringify(data.data));
        toast.success('Account created successfully! Welcome! 🎉');
        navigate('/', { replace: true });
      } else {
        setGlobalError(data.message || 'Verification failed.');
      }
    } catch {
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
              label="Phone Number (Optional)"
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
            <p className="text-[11px] font-bold text-slate-500 text-center -mt-2 mb-4 bg-indigo-50 py-1.5 rounded-lg">
              {formData.otp ? `[Dev Mode] Auto-filled OTP: ${formData.otp}` : "Check your email for the 6-digit verification code."}
            </p>
          </div>
        )}

        <Button type="submit" isLoading={isLoading}>
          {step === 1 ? 'Verify Email' : 'Create Account'}
        </Button>

        {step === 2 && (
          <button type="button" onClick={() => setStep(1)} className="text-xs text-center font-bold text-slate-500 hover:text-indigo-600 mt-2">
            Go Back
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
