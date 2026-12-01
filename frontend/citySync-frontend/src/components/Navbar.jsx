import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Map as MapIcon, List, Bell, User, Menu, LogOut, Mail, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Submit', path: '/submit', icon: PlusCircle },
  { name: 'Track', path: '/track', icon: List },
  { name: 'Map', path: '/map', icon: MapIcon },
];

const Navbar = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [userData, setUserData] = useState({ name: 'Guest User', email: 'guest@citysync.com' });

  useEffect(() => {
    const savedUser = localStorage.getItem('userProfile');
    if (savedUser) {
      try {
        setUserData(JSON.parse(savedUser));
      } catch (err) {
        console.error("Error parsing user data", err);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userProfile');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="fixed top-0 w-full z-50 glass border-b border-indigo-100/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v1H9V7zm5 0h1v1h-1V7zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1z" />
              </svg>
            </div>
            <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-blue-600 tracking-tight">
              CitySync
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all duration-300 ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30' 
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-indigo-600'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            <button className="relative p-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white/50 rounded-full hover:bg-white/80 shadow-sm border border-slate-100">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-3 pl-4 border-l border-slate-200 hover:opacity-80 transition-opacity"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 border border-indigo-200 flex items-center justify-center shadow-sm">
                  <User className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-sm font-bold text-slate-700 leading-tight truncate max-w-[120px]">{userData.name}</span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Citizen Account</span>
                </div>
              </button>

              {/* Profile Dropdown */}
              {profileMenuOpen && (
                <div className="absolute right-0 mt-4 w-64 bg-white rounded-2xl shadow-2xl border border-indigo-50 py-3 animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5">
                   <div className="px-4 py-2 border-b border-slate-50 mb-2">
                      <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-1">Signed in as</p>
                      <p className="text-sm font-bold text-slate-800 truncate">{userData.name}</p>
                      <div className="flex items-center gap-1.5 mt-1 text-slate-500 font-medium overflow-hidden">
                        <Mail className="w-3 h-3 flex-shrink-0" />
                        <span className="text-[11px] truncate">{userData.email}</span>
                      </div>
                   </div>
                   
                   <button className="w-full flex items-center gap-3 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                     <Shield className="w-4 h-4" />
                     Account Settings
                   </button>
                   
                   <button 
                     onClick={handleLogout}
                     className="w-full flex items-center gap-3 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors mt-1"
                   >
                     <LogOut className="w-4 h-4" />
                     Sign Out
                   </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden gap-3">
            <button className="relative p-2 text-slate-500">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-500 hover:text-indigo-600 bg-white/50 rounded-lg border border-slate-100"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-t border-indigo-100/50 p-4 absolute w-full shadow-2xl flex flex-col gap-2 rounded-b-3xl">
          <div className="flex items-center gap-3 px-4 py-3 bg-indigo-50/50 rounded-2xl mb-2">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
              <User className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">{userData.name}</p>
              <p className="text-[10px] text-slate-500 font-medium">{userData.email}</p>
            </div>
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          ))}
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-colors mt-2"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
