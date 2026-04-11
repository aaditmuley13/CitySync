import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Building, Flag, CheckCircle, PackageOpen, ImageIcon } from 'lucide-react';
import { complaints } from '../utils/dummyData';
import { StatusBadge, PriorityBadge } from '../components/Badges';

const ComplaintDetail = () => {
  const { id } = useParams();
  
  // In a real app, fetch from API. Here we just find it.
  const complaint = complaints.find(c => c.id === id) || complaints[0];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      
      <Link to="/track" className="inline-flex items-center text-slate-500 font-bold text-sm hover:text-indigo-600 transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Track Issues
      </Link>

      <div className="glass-card rounded-[2.5rem] p-6 md:p-10 relative overflow-hidden">
        {/* Aesthetic Background Splashes */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-[80px]"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8">
          
          {/* Main Info Column */}
          <div className="flex-1 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 bg-slate-100 text-slate-700 font-black rounded-lg text-sm border border-slate-200">
                {complaint.id}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-slate-800 leading-tight">
              {complaint.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Clock className="w-4 h-4 mr-2 text-indigo-500" />
                {new Date(complaint.date).toLocaleDateString()}
              </div>
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Building className="w-4 h-4 mr-2 text-indigo-500" />
                {complaint.department}
              </div>
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Flag className="w-4 h-4 mr-2 text-indigo-500" />
                {complaint.category}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/60">
              <h3 className="font-bold text-slate-800 mb-2">Description</h3>
              <p className="text-slate-600 leading-relaxed">
                {complaint.description}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200/60">
              <h3 className="font-bold text-slate-800 mb-2">Location</h3>
              <div className="flex items-start bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <MapPin className="w-5 h-5 mr-3 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 font-medium">
                  {complaint.location.address}<br/>
                  <span className="text-xs text-slate-400">Lat: {complaint.location.lat}, Lng: {complaint.location.lng}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar Area (Timeline & Photo) */}
          <div className="w-full md:w-80 space-y-6">
            
            {/* Image Evidience */}
            <div className="bg-slate-50 p-2 rounded-3xl border border-slate-200/60">
              <h3 className="font-bold text-slate-800 px-3 pt-2 mb-2 text-sm flex items-center">
                 <ImageIcon className="w-4 h-4 mr-2 text-slate-400" /> Evidence
              </h3>
              {complaint.image ? (
                <div className="rounded-2xl overflow-hidden h-48 relative group">
                  <img src={complaint.image} alt={complaint.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white/90 text-sm font-bold px-3 py-1 rounded-full shadow-lg">View Full</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl h-32 bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
                  <PackageOpen className="w-6 h-6 mb-1" />
                  <span className="text-xs font-semibold">No Image Provided</span>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="bg-white/60 p-5 rounded-3xl border border-indigo-100/50 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10"></div>
              <h3 className="font-black text-slate-800 mb-6 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                Status Updates
              </h3>
              
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-indigo-200 before:to-transparent">
                {complaint.updates.map((update, index) => (
                  <div key={index} className="relative flex items-start gap-4">
                    <div className="absolute left-2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-indigo-500 shadow-[0_0_0_4px_white]"></div>
                    <div className="pl-6">
                      <div className="text-xs font-bold text-indigo-600/80 mb-1">
                        {new Date(update.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                      <div className="text-sm text-slate-700 font-medium leading-snug">
                        {update.message}
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Current Status Node */}
                <div className="relative flex items-start gap-4 pt-2">
                  <div className={`absolute left-2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center shadow-[0_0_0_4px_white] z-10 
                    ${complaint.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}>
                    {complaint.status === 'Resolved' && <CheckCircle className="w-3 h-3 text-white" />}
                  </div>
                  <div className="pl-6">
                    <div className={`text-sm font-black ${complaint.status === 'Resolved' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {complaint.status}
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
