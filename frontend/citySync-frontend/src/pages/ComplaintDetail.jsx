import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, MapPin, Building, Flag, CheckCircle, PackageOpen, ImageIcon, BrainCircuit, Activity } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../components/Badges';

const ComplaintDetail = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await fetch(`/api/complaints/${id}`);
        const result = await response.json();
        if (result.success && result.data) {
          setComplaint(result.data);
        }
      } catch (err) {
        console.error('Failed to load complaint', err);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 text-slate-500 max-w-4xl mx-auto">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
      <p className="font-bold">Loading detail view...</p>
    </div>
  );

  if (!complaint) return (
    <div className="max-w-4xl mx-auto py-20 text-center">
      <h2 className="text-2xl font-black text-slate-800">Complaint Not Found</h2>
      <p className="text-slate-500 mt-2">The ticket ID may be invalid or it was removed.</p>
    </div>
  );

  const displayId = complaint._id || complaint.id;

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
              <span className="px-3 py-1 bg-slate-100 text-slate-700 font-black rounded-lg text-xs border border-slate-200 uppercase tracking-widest">
                ID: {displayId.slice(-8)}
              </span>
              <StatusBadge status={complaint.status || 'Pending'} />
              <PriorityBadge priority={complaint.priority || 'Medium'} />
            </div>

            <h1 className="text-3xl md:text-3xl font-black text-slate-800 leading-tight">
              {complaint.title || 'Untitled Complaint'}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Clock className="w-4 h-4 mr-2 text-indigo-500" />
                {new Date(complaint.createdAt || complaint.date || Date.now()).toLocaleDateString()}
              </div>
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Building className="w-4 h-4 mr-2 text-indigo-500" />
                {complaint.ward && complaint.ward !== 'Unknown' ? complaint.ward : 'Generic Ward'}
              </div>
              <div className="flex items-center bg-indigo-50/50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <Flag className="w-4 h-4 mr-2 text-indigo-500" />
                {complaint.category || complaint.department || 'General'}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/60">
              <h3 className="font-bold text-slate-800 mb-2">Description</h3>
              <p className="text-slate-600 leading-relaxed bg-white/50 p-4 rounded-2xl border border-white">
                {complaint.description}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200/60">
              <h3 className="font-bold text-slate-800 mb-2">Location</h3>
              <div className="flex items-start bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <MapPin className="w-5 h-5 mr-3 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 font-medium">
                  {complaint.address || complaint?.location?.address}<br/>
                  <span className="text-xs text-slate-400">Lat: {complaint?.location?.latitude || 'N/A'}, Lng: {complaint?.location?.longitude || 'N/A'}</span>
                </span>
              </div>
            </div>

            {/* AI Diagnostics Box */}
            <div className="pt-4 border-t border-slate-200/60">
               <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                 <BrainCircuit className="w-5 h-5 text-indigo-600" /> AI routing Diagnostics
               </h3>
               <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-2xl border border-indigo-100/50 shadow-inner">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="flex items-start gap-3">
                        <Activity className="w-5 h-5 text-indigo-400 mt-0.5" />
                        <div>
                           <p className="text-xs font-bold text-slate-500 uppercase">Categorization Heuristics</p>
                           <p className="text-sm font-medium text-slate-700">
                              Based on NLP patterns matching <span className="font-bold text-indigo-700">"{complaint.category || complaint.department || 'General'}"</span> algorithms.
                           </p>
                           {complaint.aiClassification && (
                              <p className="text-xs text-slate-500 mt-1">
                                Engine: {complaint.aiClassification.modelUsed || 'Heuristic Fallback'} • Confidence: {(complaint.aiClassification.confidence * 100 || 85).toFixed(1)}%
                              </p>
                           )}
                        </div>
                     </div>
                     <div className="flex items-start gap-3">
                        <BrainCircuit className="w-5 h-5 text-amber-400 mt-0.5" />
                        <div>
                           <p className="text-xs font-bold text-slate-500 uppercase">Priority Reasoning</p>
                           <p className="text-sm font-medium text-slate-700">
                              Base metric was <span className="font-bold text-amber-600">{complaint.aiPriority?.baseTier || 'MEDIUM'}</span>.
                           </p>
                           {complaint.aiPriority?.escalationApplied ? (
                              <p className="text-xs text-red-600 font-bold mt-1">
                                Escalated: {complaint.aiPriority.escalationReason}
                              </p>
                           ) : (
                              <p className="text-xs text-slate-500 mt-1">Standard contextual risk.</p>
                           )}
                        </div>
                     </div>
                  </div>
               </div>
            </div>
            
          </div>

          {/* Sidebar Area (Timeline) */}
          <div className="w-full md:w-80 space-y-6">
            
            {/* Timeline */}
            <div className="bg-white/60 p-5 rounded-3xl border border-indigo-100/50 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-10"></div>
              <h3 className="font-black text-slate-800 mb-6 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                Status Updates
              </h3>
              
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-indigo-200 before:to-transparent">
                
                {/* Initial Creation Node */}
                <div className="relative flex items-start gap-4">
                  <div className="absolute left-2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-indigo-400 shadow-[0_0_0_4px_white]"></div>
                  <div className="pl-6">
                    <div className="text-xs font-bold text-indigo-600/80 mb-1">
                      {new Date(complaint.createdAt || complaint.date || Date.now()).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </div>
                    <div className="text-sm text-slate-700 font-medium leading-snug">
                      Complaint submitted and routed to {complaint.ward}.
                    </div>
                  </div>
                </div>
                
                {/* Current Status Node */}
                <div className="relative flex items-start gap-4 pt-2">
                  <div className={`absolute left-2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center shadow-[0_0_0_4px_white] z-10 
                    ${complaint.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}>
                    {complaint.status === 'Resolved' && <CheckCircle className="w-3 h-3 text-white" />}
                  </div>
                  <div className="pl-6">
                    <div className={`text-sm font-black ${complaint.status === 'Resolved' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {complaint.status || 'Pending Review'}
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
