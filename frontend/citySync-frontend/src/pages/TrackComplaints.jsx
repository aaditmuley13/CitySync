import { useState } from 'react';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import ComplaintCard from '../components/ComplaintCard';
import { complaints } from '../utils/dummyData';

const TrackComplaints = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Infrastructure', 'Sanitation', 'Traffic', 'Safety'];

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' || c.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">
            Track Issues
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Monitor the status of your reported city complaints.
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
            placeholder="Search by ticket ID or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-transparent border-none rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none font-medium placeholder:text-slate-400 text-slate-700"
          />
        </div>
        <div className="w-px bg-slate-200 hidden md:block"></div>
        <button className="flex items-center justify-center gap-2 px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors">
          <Filter className="w-4 h-4" />
          More Filters
        </button>
      </div>

      {filteredComplaints.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map(complaint => (
            <ComplaintCard key={complaint.id} complaint={complaint} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 rounded-3xl flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-300">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
            <Search className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-black text-slate-700 mb-2">No complaints found</h3>
          <p className="text-slate-500 font-medium">Try adjusting your filters or search terms.</p>
        </div>
      )}
    </div>
  );
};

export default TrackComplaints;
