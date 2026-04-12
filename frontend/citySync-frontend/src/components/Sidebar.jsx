import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Map as MapIcon, List, Settings, FileText, HelpCircle, ShieldAlert } from 'lucide-react';

const Sidebar = () => {
  const mainLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Submit Complaint', path: '/submit', icon: PlusCircle },
    { name: 'Track Status', path: '/track', icon: List },
    { name: 'Live Map', path: '/map', icon: MapIcon },
  ];

  const secondaryLinks = [
    { name: 'Authority Portal', path: '/admin', icon: ShieldAlert },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Help Center', path: '/help', icon: HelpCircle },
  ];

  return (
    <div className="h-full flex flex-col bg-white/40 p-4">
      <div className="mb-8 px-4 pt-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Main Menu</h3>
        <nav className="flex flex-col gap-2">
          {mainLinks.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all duration-300 hover-lift ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-lg shadow-indigo-500/25' 
                    : 'text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-md'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="px-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Preferences</h3>
        <nav className="flex flex-col gap-2">
          {secondaryLinks.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all duration-300 ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100' 
                    : 'text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-md'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="bg-gradient-to-br from-indigo-100 to-blue-50 rounded-2xl p-4 border border-indigo-200/50 shadow-inner relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-all"></div>
          <h4 className="font-bold text-indigo-900 mb-1 text-sm">Download App</h4>
          <p className="text-xs text-indigo-700/70 mb-3 leading-relaxed">Get CitySync on your mobile for faster updates.</p>
          <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all hover-lift">
            Get it now
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
