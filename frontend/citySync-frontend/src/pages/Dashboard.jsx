import { FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import StatCard from '../components/StatCard';
import ComplaintCard from '../components/ComplaintCard';
import { stats, complaints } from '../utils/dummyData';

const Dashboard = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">
            City Overview
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Real-time insights and urgent matters across the city.
          </p>
        </div>
        <button className="bg-white/80 backdrop-blur text-sm font-bold text-indigo-600 px-4 py-2 border border-indigo-100 rounded-xl shadow-sm hover:shadow-md hover:bg-white transition-all">
          Generate Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Reports" 
          value={stats.total} 
          icon={FileText} 
          colorClass="bg-blue-500"
          trend="up"
          trendValue="12"
        />
        <StatCard 
          title="Pending Review" 
          value={stats.pending} 
          icon={Clock} 
          colorClass="bg-amber-500"
          trend="down"
          trendValue="5"
        />
        <StatCard 
          title="Resolved" 
          value={stats.resolved} 
          icon={CheckCircle} 
          colorClass="bg-emerald-500"
          trend="up"
          trendValue="18"
        />
        <StatCard 
          title="Urgent Matters" 
          value={stats.urgent} 
          icon={AlertTriangle} 
          colorClass="bg-red-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-slate-800">Recent Complaints</h2>
            <a href="/track" className="text-indigo-600 font-bold text-sm hover:text-indigo-800 transition-colors">
              View All →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {complaints.slice(0, 4).map(complaint => (
              <ComplaintCard key={complaint.id} complaint={complaint} />
            ))}
          </div>
        </div>

        {/* Urgent Highlights & Mini Map Placeholder */}
        <div className="space-y-8">
          <div className="glass-card p-6 rounded-3xl border-orange-200 bg-orange-50/30">
            <h3 className="font-black text-orange-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Urgent Attention
            </h3>
            <div className="space-y-4">
              {complaints.filter(c => c.priority === 'Urgent' || c.priority === 'High').slice(0, 2).map(c => (
                <div key={c.id} className="bg-white/80 p-4 rounded-2xl border border-orange-100 shadow-sm hover-lift cursor-pointer">
                  <div className="text-xs font-bold text-orange-600 mb-1">{c.id}</div>
                  <div className="font-bold text-slate-800 text-sm mb-1">{c.title}</div>
                  <div className="text-xs text-slate-500">{c.location.address}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-2 rounded-3xl overflow-hidden relative group">
            <div className="absolute inset-0 bg-indigo-900/5 backdrop-blur-[2px] z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
               <button className="bg-white text-indigo-700 font-bold px-4 py-2 rounded-xl shadow-lg border border-indigo-100 hover:scale-105 transition-transform">
                 Open Map
               </button>
            </div>
            {/* Fake Map */}
            <div className="h-48 rounded-2xl bg-slate-200 overflow-hidden relative">
               <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800" alt="Map View" className="w-full h-full object-cover opacity-60" />
               <div className="absolute top-1/3 left-1/4 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg animate-bounce"></div>
               <div className="absolute top-1/2 left-2/3 w-4 h-4 bg-amber-500 rounded-full border-2 border-white shadow-lg"></div>
               <div className="absolute bottom-1/4 right-1/4 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
