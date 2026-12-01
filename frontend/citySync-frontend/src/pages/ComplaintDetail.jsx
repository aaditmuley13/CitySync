import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
    ArrowLeft, Clock, MapPin, Building, Flag, CheckCircle, PackageOpen, 
    ImageIcon, BrainCircuit, Activity, Upload, ShieldCheck, AlertCircle, Calendar, Sparkles
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import { toast } from 'react-hot-toast';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('Pending');
  const [proofFile, setProofFile] = useState(null);

  // Simple role check based on the project's simulated admin naming
  const profileRaw = localStorage.getItem('userProfile');
  const currentUser = profileRaw ? JSON.parse(profileRaw) : null;
  const isAdmin = currentUser?.name?.toLowerCase().includes('admin') || 
                  currentUser?.email?.toLowerCase().includes('admin');
  const isCreator = currentUser?._id === complaint?.createdBy?._id;

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await fetch(`/api/complaints/${id}`);
      const result = await response.json();
      if (result.success && result.data) {
        setComplaint(result.data);
        setUpdateStatus(result.data.status);
      }
    } catch (err) {
      console.error('Failed to load complaint', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setIsUpdating(true);

    const formData = new FormData();
    formData.append('status', updateStatus);
    if (proofFile) formData.append('image', proofFile);

    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${currentUser?.token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Complaint status updated to ${updateStatus}`);
        fetchComplaint();
        setProofFile(null);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleVerifyClose = async () => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/complaints/verify/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${currentUser?.token}` }
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Problem verified as solved! Ticket closed.");
        fetchComplaint();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error("Failed to verify resolution");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 text-slate-500 max-w-4xl mx-auto">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
      <p className="font-bold">Syncing workflow data...</p>
    </div>
  );

  if (!complaint) return (
    <div className="max-w-4xl mx-auto py-20 text-center">
      <h2 className="text-2xl font-black text-slate-800">Complaint Not Found</h2>
      <p className="text-slate-500 mt-2">The ticket ID may be invalid or it was removed.</p>
    </div>
  );

  const displayId = complaint._id || complaint.id;
  const resolveExpiryDate = complaint.resolvedAt 
    ? new Date(new Date(complaint.resolvedAt).getTime() + 7 * 24 * 60 * 60 * 1000)
    : null;

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      
      <Link to="/track" className="inline-flex items-center text-slate-500 font-bold text-sm hover:text-indigo-600 transition-colors mb-6 group">
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Track Issues
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-[2.5rem] p-6 md:p-10 relative overflow-hidden h-fit">
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-[80px]"></div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 bg-slate-100 text-slate-700 font-black rounded-lg text-xs border border-slate-200 uppercase tracking-widest">
                  ID: {displayId.slice(-8)}
                </span>
                <StatusBadge status={complaint.status || 'Pending'} />
                <PriorityBadge priority={complaint.priority || 'Medium'} />
              </div>

              <h1 className="text-3xl font-black text-slate-800 leading-tight">
                {complaint.title || 'Untitled Complaint'}
              </h1>

              <div className="flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                <div className="flex items-center bg-white/80 px-3 py-2 rounded-xl border border-slate-100 shadow-sm">
                  <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                  Reported: {new Date(complaint.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center bg-white/80 px-3 py-2 rounded-xl border border-slate-100 shadow-sm text-indigo-700">
                  <Building className="w-4 h-4 mr-2" />
                  Ward: {complaint.ward}
                </div>
              </div>

              {/* AI Department Routing & Diagnostics Panel */}
              {(() => {
                const isNoDept = complaint.department === 'No Department Recognised' || complaint.category === 'No Department Recognised';
                return (
                  <div className={`border rounded-3xl p-5 shadow-sm ${
                    isNoDept
                      ? 'bg-amber-50/90 border-amber-200/90'
                      : 'bg-gradient-to-r from-indigo-50/90 via-blue-50/70 to-slate-50 border-indigo-200/80'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold shadow-md shrink-0 ${
                          isNoDept ? 'bg-amber-600 text-white' : 'bg-indigo-600 text-white'
                        }`}>
                          {isNoDept ? <AlertCircle className="w-5 h-5" /> : <Building className="w-5 h-5" />}
                        </div>
                        <div>
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                            isNoDept ? 'text-amber-800 bg-amber-100' : 'text-indigo-600 bg-indigo-100/70'
                          }`}>
                            {isNoDept ? 'Triage Status' : 'Reported To Department'}
                          </span>
                          <h3 className={`text-lg font-black leading-tight mt-0.5 ${
                            isNoDept ? 'text-amber-950' : 'text-slate-900'
                          }`}>
                            {complaint.department || `${complaint.category || 'Municipal Civic Services'} Department`}
                          </h3>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Category</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border inline-block ${
                          isNoDept ? 'bg-amber-100/60 text-amber-800 border-amber-200' : 'bg-white text-slate-700 border-slate-200'
                        }`}>
                          {complaint.category || 'No Department Recognised'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3 pt-3 border-t border-slate-200/60">
                      <div className="bg-white/80 rounded-xl p-2.5 border border-slate-100">
                        <span className="text-[9px] font-bold uppercase text-slate-400 block">AI Priority Tier</span>
                        <span className="text-xs font-black text-slate-800 flex items-center gap-1 mt-0.5">
                          {complaint.aiPriority?.baseTier && complaint.aiPriority.baseTier !== complaint.priority
                            ? `${complaint.aiPriority.baseTier} → `
                            : ''}
                          {complaint.priority || 'Medium'}
                        </span>
                      </div>
                      <div className="bg-white/80 rounded-xl p-2.5 border border-slate-100">
                        <span className="text-[9px] font-bold uppercase text-slate-400 block">AI Confidence</span>
                        <span className="text-xs font-black text-slate-800 flex items-center gap-1 mt-0.5">
                          <Sparkles className={`w-3.5 h-3.5 ${isNoDept ? 'text-amber-500' : 'text-indigo-500'}`} />
                          {isNoDept ? '0%' : `${Math.round((complaint.aiClassification?.confidence || 0.85) * 100)}%`}
                        </span>
                      </div>
                      <div className="bg-white/80 rounded-xl p-2.5 border border-slate-100 col-span-2 sm:col-span-1">
                        <span className="text-[9px] font-bold uppercase text-slate-400 block">Geo Ward Boundary</span>
                        <span className="text-xs font-bold text-slate-800 truncate block mt-0.5">
                          {complaint.ward || 'General Ward'}
                        </span>
                      </div>
                    </div>

                    {complaint.aiPriority?.escalationReason && (
                      <div className="mt-3 p-2.5 bg-amber-50/90 border border-amber-200/80 rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <p className="text-xs font-bold text-amber-900">
                          {complaint.aiPriority.escalationReason}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="p-5 bg-slate-50/50 rounded-3xl border border-slate-100 shadow-inner">
                 <h4 className="text-xs font-black text-slate-400 uppercase mb-2">Description</h4>
                 <p className="text-slate-700 font-medium leading-relaxed">{complaint.description}</p>
              </div>

              {/* Evidence Photos Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                 {/* Original User Proof */}
                 <div className="space-y-3">
                    <h4 className="text-xs font-black text-slate-800 uppercase flex items-center gap-2">
                       <ImageIcon className="w-4 h-4 text-indigo-500" /> Evidence Photo
                    </h4>
                    {complaint.image ? (
                       <div className="group relative rounded-2xl overflow-hidden border-2 border-slate-100 shadow-sm">
                          <img src={complaint.image} alt="Evidence" className="w-full h-48 object-cover transition-transform group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                             <p className="text-white text-xs font-bold">Uploaded by Reporter</p>
                          </div>
                       </div>
                    ) : (
                       <div className="w-full h-48 bg-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200">
                          <ImageIcon className="w-8 h-8 mb-2 opacity-30" />
                          <span className="text-[10px] font-bold uppercase">No Photo Provided</span>
                       </div>
                    )}
                 </div>

                 {/* Admin Resolution Proof */}
                 <div className="space-y-3">
                    <h4 className="text-xs font-black text-emerald-600 uppercase flex items-center gap-2">
                       <CheckCircle className="w-4 h-4" /> Resolution Proof
                    </h4>
                    {complaint.resolutionImage ? (
                       <div className="group relative rounded-2xl overflow-hidden border-2 border-emerald-100 shadow-sm">
                          <img src={complaint.resolutionImage} alt="Resolution" className="w-full h-48 object-cover transition-transform group-hover:scale-105" />
                          <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                             <p className="text-white text-xs font-bold">Uploaded by Admin</p>
                          </div>
                       </div>
                    ) : (
                       <div className="w-full h-48 bg-emerald-50/50 rounded-2xl flex flex-col items-center justify-center text-emerald-300 border border-dashed border-emerald-100">
                          {complaint.status === 'Resolved' || complaint.status === 'Closed' ? (
                             <>
                                <ImageIcon className="w-8 h-8 mb-2 opacity-30" />
                                <span className="text-[10px] font-bold uppercase">Resolution confirmed by desk</span>
                             </>
                          ) : (
                             <>
                                <Clock className="w-8 h-8 mb-2 opacity-30" />
                                <span className="text-[10px] font-bold uppercase text-center px-4">Waiting for resolution photo...</span>
                             </>
                          )}
                       </div>
                    )}
                 </div>
              </div>

              {/* Map/Location Mini-View */}
              <div className="pt-6 border-t border-slate-100">
                 <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 shadow-inner">
                       <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400">Incident Location</p>
                        <p className="text-sm font-bold text-slate-800">{complaint.address || 'Address not logged'}</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Actions Column */}
        <div className="space-y-6">
          
          {/* Status Timeline */}
          <div className="glass-card p-6 rounded-[2rem] shadow-lg border border-white">
             <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" /> Timeline
             </h3>
             <div className="space-y-6 relative ml-2">
                {/* Submit Step */}
                <div className="relative border-l-2 border-indigo-200 pl-6 pb-2">
                   <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-indigo-400 shadow-sm"></div>
                   <p className="text-[10px] font-black text-slate-400 mb-1">STEP 1 • REPORTED</p>
                   <p className="text-xs font-bold text-slate-700">{new Date(complaint.createdAt).toLocaleString()}</p>
                </div>

                {/* Resolve Step */}
                <div className={`relative border-l-2 pl-6 pb-2 ${complaint.resolvedAt ? 'border-indigo-200' : 'border-slate-100'}`}>
                   <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 shadow-sm ${complaint.resolvedAt ? 'bg-white border-indigo-400' : 'bg-slate-50 border-slate-200'}`}></div>
                   <p className="text-[10px] font-black text-slate-400 mb-1">STEP 2 • RESOLVED</p>
                   {complaint.resolvedAt ? (
                      <p className="text-xs font-bold text-slate-700">{new Date(complaint.resolvedAt).toLocaleString()}</p>
                   ) : (
                      <p className="text-xs font-medium text-slate-400 italic">Work in progress...</p>
                   )}
                </div>

                {/* Final Step */}
                <div className={`relative pl-6`}>
                   <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 shadow-sm ${complaint.status === 'Closed' ? 'bg-emerald-500 border-white' : 'bg-slate-50 border-slate-200'}`}>
                      {complaint.status === 'Closed' && <ShieldCheck className="w-2 h-2 text-white m-auto mt-[3px]" />}
                   </div>
                   <p className="text-[10px] font-black text-slate-400 mb-1">STEP 3 • CLOSED</p>
                   {complaint.status === 'Closed' ? (
                      <p className="text-xs font-bold text-emerald-600">Issue finalized</p>
                   ) : (
                      <p className="text-xs font-medium text-slate-400 italic">Pending user verification</p>
                   )}
                </div>
             </div>
          </div>

          {/* Verification Box (For User) */}
          {complaint.status === 'Resolved' && isCreator && !complaint.userVerified && (
             <div className="bg-gradient-to-br from-emerald-600 to-teal-500 p-6 rounded-[2rem] shadow-xl text-white animate-bounce-slow">
                <CheckCircle className="w-8 h-8 mb-4 border-2 border-white/40 rounded-full p-1" />
                <h3 className="text-lg font-black mb-2">Issue Solved?</h3>
                <p className="text-sm font-medium text-emerald-50/80 mb-6">
                  The municipal team has marked this as fixed. Please verify the solution to close this ticket.
                </p>
                <div className="space-y-3">
                   <button 
                     onClick={handleVerifyClose}
                     disabled={isUpdating}
                     className="w-full bg-white text-emerald-600 font-bold py-3 rounded-xl shadow-lg hover:bg-emerald-50 transition-colors flex items-center justify-center gap-2"
                   >
                     {isUpdating ? 'Closing...' : 'Yes, Problem Solved ✓'}
                   </button>
                   <div className="bg-black/10 p-3 rounded-xl border border-white/10">
                      <p className="text-[10px] font-bold text-white/90 leading-tight">
                        Note: If you don't respond, this ticket will automatically close on: {resolveExpiryDate?.toLocaleDateString()}
                      </p>
                   </div>
                </div>
             </div>
          )}

          {/* Admin Control Panel (Only if simulated Admin) */}
          {isAdmin && complaint.status !== 'Closed' && (
             <div className="bg-slate-900 p-6 rounded-[2rem] shadow-xl text-white border border-slate-700">
                <div className="flex items-center gap-2 mb-6">
                   <ShieldCheck className="w-5 h-5 text-indigo-400" />
                   <h3 className="text-sm font-black uppercase tracking-widest">Admin Control</h3>
                </div>
                
                <form onSubmit={handleUpdateStatus} className="space-y-5">
                   <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Update Stage</label>
                      <select 
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                         <option value="Pending">Pending Review</option>
                         <option value="In Progress">Move to In-Progress</option>
                         <option value="Resolved">Set to Resolved</option>
                      </select>
                   </div>

                   {updateStatus === 'Resolved' && (
                      <div className="animate-in fade-in duration-300">
                         <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Upload Resolve Proof</label>
                         <div className="relative group">
                            <input 
                              type="file" 
                              onChange={(e) => setProofFile(e.target.files[0])}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                            />
                            <div className="w-full bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center transition-colors group-hover:border-indigo-500">
                               <Upload className="w-5 h-5 text-indigo-400 mb-1" />
                               <span className="text-[10px] font-bold text-slate-500">
                                 {proofFile ? proofFile.name : 'Select or Drop Photo'}
                               </span>
                            </div>
                         </div>
                      </div>
                   )}

                   <button 
                     type="submit" 
                     disabled={isUpdating}
                     className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                   >
                     {isUpdating ? 'Updating...' : 'Commit Status Change'}
                   </button>
                </form>
             </div>
          )}

          {/* General Info */}
          {complaint.status === 'Closed' && (
             <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2rem] text-center">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-lg font-black text-emerald-800">Ticket Finalized</h3>
                <p className="text-xs font-medium text-emerald-600"> This complaint has been successfully resolved and verified. No further action is required.</p>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
