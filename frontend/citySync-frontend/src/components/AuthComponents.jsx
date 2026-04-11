import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const AuthCard = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden p-4">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="glass-card w-full max-w-md rounded-[2.5rem] p-8 sm:p-10 relative z-10 border border-white/60 shadow-[0_20px_50px_-12px_rgba(31,38,135,0.15)] animate-in fade-in zoom-in duration-700">
        
        {/* Subtle top glare */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"></div>
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 shadow-lg shadow-indigo-500/30 mb-6">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v1H9V7zm5 0h1v1h-1V7zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">{title}</h1>
          <p className="text-slate-500 font-medium text-sm">{subtitle}</p>
        </div>
        
        {children}
      </div>
    </div>
  );
};

export const InputField = ({ label, icon: Icon, error, ...props }) => {
  return (
    <div className="space-y-1.5 mb-4 group relative">
      <label className="block text-sm font-bold text-slate-700 ml-1 transition-colors group-focus-within:text-indigo-600">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500 text-slate-400">
          <Icon className="w-5 h-5" />
        </div>
        <input 
          {...props}
          className={`w-full bg-white/60 border ${error ? 'border-red-300 focus:ring-red-500/30' : 'border-slate-200 focus:ring-indigo-500/30'} rounded-2xl pl-11 pr-4 py-3.5 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:border-indigo-500 transition-all font-medium text-slate-800 shadow-sm group-hover:shadow-md`}
        />
      </div>
      {error && <p className="text-xs font-bold text-red-500 mt-1 ml-1 animate-in fade-in">{error}</p>}
    </div>
  );
};

export const PasswordInput = ({ label, error, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-1.5 mb-4 group relative">
      <label className="block text-sm font-bold text-slate-700 ml-1 transition-colors group-focus-within:text-indigo-600">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500 text-slate-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
        </div>
        <input 
          {...props}
          type={showPassword ? "text" : "password"}
          className={`w-full bg-white/60 border ${error ? 'border-red-300 focus:ring-red-500/30' : 'border-slate-200 focus:ring-indigo-500/30'} rounded-2xl pl-11 pr-12 py-3.5 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:border-indigo-500 transition-all font-medium text-slate-800 shadow-sm group-hover:shadow-md`}
        />
        <button 
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-indigo-600 transition-colors focus:outline-none"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
      {error && <p className="text-xs font-bold text-red-500 mt-1 ml-1 animate-in fade-in">{error}</p>}
    </div>
  );
};

export const Button = ({ children, isLoading, ...props }) => {
  return (
    <button 
      {...props}
      disabled={isLoading || props.disabled}
      className={`w-full py-3.5 rounded-2xl font-black text-white shadow-xl transition-all duration-300 relative overflow-hidden group mt-6
        ${isLoading || props.disabled ? 'bg-slate-400 cursor-not-allowed opacity-80' : 'bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 hover:shadow-indigo-500/40 hover:-translate-y-1'}`}
    >
      {/* Shine effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"></div>
      
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Processing...
        </span>
      ) : (
        <span className="relative z-10">{children}</span>
      )}
    </button>
  );
};

export const FormError = ({ message }) => {
  if (!message) return null;
  return (
    <div className="bg-red-50/50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2 mb-4 animate-in fade-in zoom-in-95">
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      {message}
    </div>
  );
};
