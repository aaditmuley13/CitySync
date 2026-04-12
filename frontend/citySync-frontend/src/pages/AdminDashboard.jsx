import { useState, useEffect } from 'react';
import { ShieldAlert, LogIn, MapPin, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import ComplaintCard from '../components/ComplaintCard';
import StatCard from '../components/StatCard';

const AdminDashboard = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [ward, setWard] = useState('');
  const [loading, setLoading] = useState(false);
  const [complaints, setComplaints] = useState([]);
  
  // Pre-provisioned Developer Credentials mapped strictly to Wards
  const AUTHORIZED_ACCOUNTS = {
    'admin_ward45': { password: 'password123', assignedWard: 'Ward 45' },
    'admin_andheri': { password: 'password123', assignedWard: 'Andheri' },
    'admin_amravati': { password: 'password123', assignedWard: 'Amravati' },
    'admin_bandra': { password: 'password123', assignedWard: 'Bandra' },
    'admin_nagpur': { password: 'password123', assignedWard: 'Nagpur' }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Check if the developer-provisioned account exists and password matches
    const account = AUTHORIZED_ACCOUNTS[username.toLowerCase()];
    
    if (!account) {
      return alert("Authentication failed: Unrecognized Username. Please contact the developer for your provisioning package.");
    }
    
    if (account.password !== password) {
      return alert("Authentication failed: Invalid password.");
    }

    // Securely login and bind to their strictly assigned ward
    setWard(account.assignedWard);
    setIsLoggedIn(true);
    fetchWardData(account.assignedWard);
  };

  const fetchWardData = async (targetWard) => {
    setLoading(true);
    try {
      const res = await fetch('/api/complaints');
      const data = await res.json();
      if (data.success && data.data) {
        const wardComplaints = data.data.filter(
          c => c.ward?.toLowerCase().includes(targetWard.toLowerCase())
        );
        
        // Priority Weighting for sorting
        const priorityScore = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
        
        // Sort highest priority first, then newest first
        setComplaints(wardComplaints.sort((a,b) => {
           const pA = priorityScore[a.priority] || 0;
           const pB = priorityScore[b.priority] || 0;
           if (pB !== pA) return pB - pA;
           return new Date(b.createdAt) - new Date(a.createdAt);
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setWard('');
    setUsername('');
    setPassword('');
    setComplaints([]);
  };

  if (!isLoggedIn) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
          <div className="glass-card p-10 rounded-3xl w-full max-w-md shadow-2xl border border-white/60">
             <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-6 mx-auto shadow-inner">
                <ShieldAlert className="w-8 h-8" />
             </div>
             <h2 className="text-2xl font-black text-center text-slate-800 mb-2">Restricted Access</h2>
             <p className="text-slate-500 text-center text-sm mb-8">Authorized municipal personnel only.</p>
             
             <form onSubmit={handleLogin} className="space-y-5">
                <div>
                   <label className="block text-xs font-bold text-slate-700 uppercase mb-2 ml-1">Assigned Username</label>
                   <input 
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. admin_ward45"
                      className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-medium text-slate-700"
                      required
                   />
                </div>
                <div>
                   <label className="block text-xs font-bold text-slate-700 uppercase mb-2 ml-1">Secure Password</label>
                   <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-medium text-slate-700"
                      required
                   />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 transition-colors mt-2">
                   <LogIn className="w-5 h-5" /> Authenticate
                </button>
             </form>
          </div>
       </div>
     );
  }

  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  const urgentCount = complaints.filter(c => c.priority === 'Urgent' || c.priority === 'High').length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4 bg-indigo-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
             <ShieldAlert className="w-6 h-6 text-indigo-300" />
             <span className="text-indigo-300 font-bold uppercase tracking-widest text-sm">Authority Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">
            {ward.toUpperCase()}
          </h1>
          <p className="text-indigo-200 font-medium text-lg">
            Complete overview of active issues in your jurisdiction.
          </p>
        </div>
        <button 
          onClick={handleLogout}
          className="relative z-10 bg-white/20 backdrop-blur hover:bg-white/30 text-white font-bold px-6 py-2.5 rounded-xl transition-all border border-white/20"
        >
          Sign Out
        </button>
      </div>

      {loading ? (
         <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <p className="font-bold">Syncing Ward Data...</p>
         </div>
      ) : (
         <>
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
             <StatCard 
               title="Action Required" 
               value={pendingCount} 
               icon={Clock} 
               colorClass="bg-amber-500"
             />
             <StatCard 
               title="Urgent Alerts" 
               value={urgentCount} 
               icon={AlertTriangle} 
               colorClass="bg-red-500"
             />
             <StatCard 
               title="Resolutions" 
               value={resolvedCount} 
               icon={CheckCircle} 
               colorClass="bg-emerald-500"
             />
           </div>

           <div>
              <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                 <MapPin className="text-indigo-500" /> Localized Issue Feed
              </h2>
              {complaints.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {complaints.map(complaint => (
                       <ComplaintCard key={complaint._id || complaint.id} complaint={complaint} />
                    ))}
                 </div>
              ) : (
                 <div className="glass-card p-12 rounded-3xl flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-300">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                       <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h3 className="text-xl font-black text-slate-700 mb-2">Ward Clear</h3>
                    <p className="text-slate-500 font-medium">No complaints found assigned to {ward}.</p>
                 </div>
              )}
           </div>
         </>
      )}
    </div>
  );
};

export default AdminDashboard;
