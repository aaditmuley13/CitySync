import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { AuthCard, InputField, PasswordInput, Button, FormError } from '../components/AuthComponents';
import { toast } from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [loginMethod, setLoginMethod] = useState('password');
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
    
    if (loginMethod === 'password' && !formData.password) newErrors.password = "Password is required";
    if (loginMethod === 'otp' && otpSent && !otp) newErrors.otp = "OTP is required";
    return newErrors;
  };

  const handleChange = (e) => {
    if (e.target.name === 'otp') {
       setOtp(e.target.value);
       if (errors.otp) setErrors({ ...errors, otp: '' });
    } else {
       setFormData({ ...formData, [e.target.name]: e.target.value });
       if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    }
    if (globalError) setGlobalError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (loginMethod === 'otp' && !otpSent) {
        setIsLoading(true);
        setTimeout(() => {
           setIsLoading(false);
           setOtpSent(true);
           toast.success('Your secure OTP is 123456 🔐', { duration: 6000 });
        }, 1000);
        return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      
      if (loginMethod === 'password') {
          if (formData.email === 'demo@citysync.com' && formData.password === 'password') {
             localStorage.setItem('isAuthenticated', 'true');
             toast.success('Successfully logged in!', { icon: '👋' });
             navigate('/');
          } else {
             setGlobalError('Invalid email or password. Hint: demo@citysync.com / password');
          }
      } else {
          if (otp === '123456') {
             localStorage.setItem('isAuthenticated', 'true');
             toast.success('OTP Verified. Welcome Back!', { icon: '✅' });
             navigate('/');
          } else {
             setGlobalError('Invalid OTP code. Try 123456');
          }
      }
    }, 1500);
  };

  return (
    <AuthCard title="Welcome Back" subtitle="Securely access your civic dashboard">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2">
        
        <div className="flex bg-slate-100 p-1.5 rounded-xl mb-4 text-sm font-bold shadow-inner">
           <button 
              type="button" 
              onClick={() => { setLoginMethod('password'); setOtpSent(false); setGlobalError(''); setErrors({}); }} 
              className={`flex-1 py-1.5 rounded-lg transition-all ${loginMethod === 'password' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Password
           </button>
           <button 
              type="button" 
              onClick={() => { setLoginMethod('otp'); setGlobalError(''); setErrors({}); }} 
              className={`flex-1 py-1.5 rounded-lg transition-all ${loginMethod === 'otp' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
           >
             OTP Login
           </button>
        </div>

        <FormError message={globalError} />
        
        <InputField 
          label="Email Address"
          name="email"
          type="email"
          placeholder="e.g. citizen@citysync.com"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          disabled={otpSent}
        />
        
        {loginMethod === 'password' && (
          <div className="relative animate-in fade-in slide-in-from-top-2 duration-300">
            <PasswordInput 
              label="Password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />
            <Link to="#" className="absolute -top-1.5 right-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
              Forgot password?
            </Link>
          </div>
        )}

        {loginMethod === 'otp' && otpSent && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-300">
            <InputField 
              label="Secure OTP Code"
              name="otp"
              type="text"
              placeholder="123456"
              icon={ShieldCheck}
              value={otp}
              onChange={handleChange}
              error={errors.otp}
              maxLength={6}
            />
            <p className="text-[11px] font-bold text-slate-500 text-center -mt-2 mb-4 bg-indigo-50 py-1.5 rounded-lg">Check your email for the 6-digit verification code.</p>
          </div>
        )}

        <Button type="submit" isLoading={isLoading}>
          {loginMethod === 'otp' && !otpSent ? 'Request OTP' : 'Sign In'}
        </Button>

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
