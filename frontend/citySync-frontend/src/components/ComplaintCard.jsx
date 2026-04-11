import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowRight } from 'lucide-react';
import { StatusBadge, PriorityBadge } from './Badges';

const ComplaintCard = ({ complaint }) => {
  const date = new Date(complaint.date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <div className="glass-card rounded-3xl p-5 hover-lift transition-all duration-300 group relative border border-white/60">
      
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex gap-2 flex-wrap">
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
        <span className="text-xs font-bold text-slate-400 whitespace-nowrap bg-slate-100/50 px-2 py-1 rounded-lg">
          {complaint.id}
        </span>
      </div>
      
      <h3 className="font-black text-lg text-slate-800 mb-2 line-clamp-1 group-hover:text-indigo-700 transition-colors">
        {complaint.title}
      </h3>
      
      <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">
        {complaint.description}
      </p>
      
      <div className="space-y-2 mb-5">
        <div className="flex items-center text-xs font-medium text-slate-600 bg-slate-50/50 p-2 rounded-xl border border-slate-100">
          <MapPin className="w-4 h-4 mr-2 text-indigo-500 shrink-0" />
          <span className="truncate">{complaint.location.address}</span>
        </div>
        <div className="flex justify-between items-center text-xs font-medium text-slate-500 px-1">
          <div className="flex items-center">
            <Calendar className="w-3.5 h-3.5 mr-1.5 opacity-70" />
            {date}
          </div>
          <span className="text-indigo-600/80 font-semibold">{complaint.department}</span>
        </div>
      </div>
      
      <Link 
        to={`/complaint/${complaint.id}`}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm group-hover:shadow-indigo-500/25"
      >
        View Details
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
};

export default ComplaintCard;
