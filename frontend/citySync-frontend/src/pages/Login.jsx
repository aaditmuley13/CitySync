import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ShieldCheck, User, Lock } from 'lucide-react';
import { AuthCard, InputField, Button, FormError } from '../components/AuthComponents';
import { toast } from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [formData, setFormData] = useState({
    identifier: '', // Email or Phone
    password: ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.identifier) newErrors.identifier = "Email or Phone Number is required";
    if (!formData.password) newErrors.password = "Password is required";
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
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userProfile', JSON.stringify(data.data)); // Store full user object
        toast.success('Successfully logged in!', { icon: '👋' });
        navigate('/');
      } else {
        setGlobalError(data.message || 'Invalid credentials.');
      }
    } catch (err) {
      setGlobalError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome Back" subtitle="Securely access your civic dashboard">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2">
        <FormError message={globalError} />
        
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
          Sign In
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
