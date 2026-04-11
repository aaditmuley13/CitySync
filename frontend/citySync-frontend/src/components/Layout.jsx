import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-400/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-400/20 rounded-full blur-[100px] pointer-events-none"></div>
      
      <Navbar />
      
      <div className="flex flex-1 overflow-hidden pt-16">
        {/* Responsive Sidebar - hidden on smaller screens */}
        <div className="hidden lg:block w-64 flex-shrink-0 z-10 glass-card mx-4 my-6 rounded-3xl overflow-hidden h-[calc(100vh-8rem)] sticky top-24">
          <Sidebar />
        </div>
        
        <main className="flex-1 w-full overflow-y-auto p-4 md:p-6 lg:p-8 hide-scrollbar z-10">
          <div className="max-w-7xl mx-auto pb-20">
             <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
