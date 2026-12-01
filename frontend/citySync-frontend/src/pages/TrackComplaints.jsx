import { useState, useEffect } from 'react';
import { Search, Filter, DownloadCloud } from 'lucide-react';
import ComplaintCard from '../components/ComplaintCard';

const TrackComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // We are fetching all complaints to represent "My Reports" for this session
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch('/api/complaints');
        const result = await response.json();
        if (result.success && result.data) {
          // Sort by newest first
          const sorted = result.data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
          setComplaints(sorted);
        }
      } catch (err) {
        console.error('Failed to load complaints', err);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  const categories = ['All', 'Infrastructure', 'Water', 'Sanitation', 'Power', 'Traffic', 'Safety', 'No Department Recognised'];

  const filteredComplaints = complaints.filter(c => {
    const cid = c._id || c.id || '';
    const displayIdStr = cid.slice(-8); // the short id they see on UI
    
    // Check both title, full _id, or the short slice they might actually type
    const matchesSearch = c.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          cid.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          displayIdStr.toLowerCase().includes(searchTerm.toLowerCase());
                          
    const cat = c.category || c.department || 'General';
    const matchesFilter = filter === 'All' || cat === filter;
    
    return matchesSearch && matchesFilter;
  });

  const handleGenerateReport = () => {
    if (filteredComplaints.length === 0) return alert('No data to export!');
    
    const headers = ['Ticket ID', 'Title', 'Date', 'Status', 'Priority', 'Department/Category', 'Ward'];
    const csvRows = [headers.join(',')];
    
    filteredComplaints.forEach(c => {
       const row = [
          c._id || c.id,
          `"${c.title?.replace(/"/g, '""') || 'N/A'}"`,
          new Date(c.createdAt || c.date).toLocaleDateString(),
          c.status || 'Pending',
          c.priority || 'Medium',
          c.category || c.department || 'General',
          c.ward || 'N/A'
       ];
       csvRows.push(row.join(','));
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `CitySync_Report_${new Date().toLocaleDateString().replace(/\//g,'-')}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">
            My Submitted Reports
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Track the live status of all complaints you've raised so far.
          </p>
        </div>
        
        <div className="flex bg-white/80 backdrop-blur rounded-2xl p-1 shadow-sm border border-slate-200/60 overflow-x-auto w-full md:w-auto hide-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                filter === cat 
                  ? 'bg-slate-900 text-white shadow-md' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card mb-8 p-2 rounded-2xl flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search by ticket ID exactly as shown (or keyword)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-transparent border-none rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-medium placeholder:text-slate-400 text-slate-700"
          />
        </div>
        <div className="w-px bg-slate-200 hidden md:block border-x"></div>
        <button 
          onClick={handleGenerateReport}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-600 font-bold hover:bg-emerald-100 rounded-xl transition-colors shrink-0 border border-emerald-100"
        >
          <DownloadCloud className="w-4 h-4" />
          Generate Report (CSV)
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
           <p className="font-bold">Fetching your records...</p>
        </div>
      ) : filteredComplaints.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map(complaint => (
            <ComplaintCard key={complaint._id || complaint.id} complaint={complaint} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 rounded-3xl flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-300">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
            <Search className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-black text-slate-700 mb-2">No complaints found</h3>
          <p className="text-slate-500 font-medium">You haven't filed any reports yet, or none match your search.</p>
        </div>
      )}
    </div>
  );
};

export default TrackComplaints;
