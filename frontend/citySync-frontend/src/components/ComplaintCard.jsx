import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowRight, Grid, Bookmark, Building2 } from 'lucide-react';
import { StatusBadge, PriorityBadge } from './Badges';

const ComplaintCard = ({ complaint }) => {
  const dateStr = complaint.createdAt || complaint.date || new Date().toISOString();
  const date = new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  const cid = complaint._id || complaint.id || 'N/A';
  const displayId = cid.length > 8 ? cid.slice(-8) : cid;

  const ward = complaint.ward && complaint.ward !== 'Unknown' ? complaint.ward : 'Unassigned Ward';
  const category = complaint.category || complaint.department || 'General';
  const department = complaint.department || category;
  const isNoDept = department === 'No Department Recognised' || category === 'No Department Recognised';

  return (
    <div className="glass-card rounded-3xl p-5 hover-lift transition-all duration-300 group relative border border-white/60">
      
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex gap-2 flex-wrap">
          <StatusBadge status={complaint.status || 'Pending'} />
          <PriorityBadge priority={complaint.priority || 'Medium'} />
        </div>
        <span className="text-xs font-bold text-slate-400 whitespace-nowrap bg-slate-100/50 px-2 py-1 rounded-lg">
          {displayId}
        </span>
      </div>
      
      <h3 className="font-black text-lg text-slate-800 mb-2 line-clamp-1 group-hover:text-indigo-700 transition-colors">
        {complaint.title || 'Untitled Complaint'}
      </h3>
      
      <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">
        {complaint.description || 'No description provided.'}
      </p>
      
      <div className="space-y-2 mb-5">
        {/* Department Banner */}
        <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl border ${
          isNoDept
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : 'bg-indigo-50/80 text-indigo-800 border-indigo-100'
        }`}>
          <Building2 className={`w-3.5 h-3.5 shrink-0 ${isNoDept ? 'text-amber-600' : 'text-indigo-600'}`} />
          <span className="truncate">{department}</span>
        </div>

        <div className="flex items-center text-xs font-medium text-slate-600 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
          <MapPin className="w-4 h-4 mr-2 text-indigo-500 shrink-0" />
          <span className="truncate">{complaint.address || complaint?.location?.address || 'Location Details N/A'}</span>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
          <div className="flex items-center gap-1.5 w-1/2 truncate border-r border-slate-200 pr-2">
             <div className="w-5 h-5 rounded bg-orange-100 flex items-center justify-center shrink-0">
                <Grid className="w-3.5 h-3.5 text-orange-600" />
             </div>
             <span className="truncate font-bold text-orange-700">Ward: {ward}</span>
          </div>
          <div className="flex items-center gap-1 w-1/2 truncate pl-1">
             <Bookmark className="w-3.5 h-3.5 text-blue-500" />
             <span className="truncate">{category}</span>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs font-medium text-slate-500 px-1 pt-1">
          <div className="flex items-center">
            <Calendar className="w-3.5 h-3.5 mr-1.5 opacity-70" />
            {date}
          </div>
        </div>
      </div>
      
      <Link 
        to={`/complaint/${cid}`}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm group-hover:shadow-indigo-500/25"
      >
        View Details
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
};

export default ComplaintCard;
