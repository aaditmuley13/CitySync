import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Phone, User, ShieldCheck, Lock } from 'lucide-react';
import { AuthCard, InputField, Button, FormError } from '../components/AuthComponents';
import { toast } from 'react-hot-toast';

const Signup = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    if (globalError) setGlobalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userProfile', JSON.stringify(data.data)); // Store full user object
        toast.success('Account created securely!', { icon: '🎉' });
        navigate('/');
      } else {
        setGlobalError(data.message || 'Failed to create account.');
      }
    } catch (err) {
      setGlobalError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthCard title="Create Account" subtitle="Join CitySync and start reporting issues">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2">
        <FormError message={globalError} />
        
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

          <InputField 
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />
        </div>

        <Button type="submit" isLoading={isLoading}>
          Create Account
        </Button>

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
