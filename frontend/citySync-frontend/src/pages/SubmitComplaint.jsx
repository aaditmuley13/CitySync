import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  MapPin, 
  FileText, 
  Hash, 
  Sparkles, 
  Building2, 
  CheckCircle2, 
  ArrowRight, 
  Copy, 
  Check, 
  ShieldAlert, 
  Cpu, 
  RotateCcw, 
  ListFilter,
  AlertTriangle
} from 'lucide-react';
import FileUpload from '../components/FileUpload';
import MapPicker from '../components/MapPicker';
import { PriorityBadge } from '../components/Badges';

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: null,
    longitude: null
  });
  const [exifLocation, setExifLocation] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [file, setFile] = useState(null);

  // Live AI Prediction state
  const [aiPreview, setAiPreview] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Submission success modal state
  const [submissionResult, setSubmissionResult] = useState(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Debounced address geocoding
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (formData.address && formData.city && formData.state && formData.pincode) {
        handleGeocodeAddress();
      }
    }, 1500);

    return () => clearTimeout(delayDebounceFn);
  }, [formData.address, formData.city, formData.state, formData.pincode]);

  // Debounced real-time AI prediction
  useEffect(() => {
    if ((formData.title && formData.title.trim().length > 3) || 
        (formData.description && formData.description.trim().length > 6)) {
      const timer = setTimeout(async () => {
        setIsAiLoading(true);
        try {
          const res = await fetch('/api/complaints/preview', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: formData.title,
              description: formData.description
            })
          });
          const json = await res.json();
          if (json.success && json.data) {
            setAiPreview(json.data);
          }
        } catch (err) {
          console.error("AI preview error:", err);
        } finally {
          setIsAiLoading(false);
        }
      }, 500);

      return () => clearTimeout(timer);
    } else {
      setAiPreview(null);
    }
  }, [formData.title, formData.description]);

  const handleGeocodeAddress = async () => {
    if (!formData.address && !formData.city && !formData.state && !formData.pincode) return;
    setIsGeocoding(true);

    const makeQuery = async (queryParts) => {
      const searchQuery = queryParts.filter(Boolean).join(', ');
      if (!searchQuery) return null;
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
        const data = await response.json();
        if (data && data.length > 0) {
           return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
        }
      } catch (err) {
        console.error(err);
      }
      return null;
    };

    try {
      let result = await makeQuery([formData.address, formData.city, formData.state, formData.pincode]);
      if (!result && (formData.city || formData.state || formData.pincode)) {
        result = await makeQuery([formData.city, formData.state, formData.pincode]);
      }
      if (!result && formData.pincode) {
        result = await makeQuery([formData.pincode]);
      }
      if (!result && formData.address) {
        result = await makeQuery([formData.address]);
      }

      if (result) {
        setExifLocation({ lat: result.lat, lng: result.lon });
        setFormData(prev => ({ ...prev, latitude: result.lat, longitude: result.lon }));
        toast.success('Location mapped!', { icon: '🗺️', id: 'geo-toast' });
      } else {
        toast.error('Address not found on map. Try dropping the pin manually.', { id: 'geo-toast-err' });
      }
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleFileSelect = (selectedFile, gps) => {
     setFile(selectedFile);
     if (gps) {
         setExifLocation(gps);
         setFormData(prev => ({ ...prev, latitude: gps.lat, longitude: gps.lng }));
     }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = (lat, lng) => {
    setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const profileRaw = localStorage.getItem('userProfile');
    const profile = profileRaw ? JSON.parse(profileRaw) : null;
    const token = profile?.token || localStorage.getItem('token');

    if (!token) {
      toast.error('Please log in to submit a complaint.');
      setIsSubmitting(false);
      return;
    }

    if (formData.latitude == null || formData.longitude == null) {
      toast.error('Please pin your location on the map or use address search.');
      setIsSubmitting(false);
      return;
    }

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('address', formData.address);
      data.append('city', formData.city);
      data.append('state', formData.state);
      data.append('pincode', formData.pincode);
      data.append('latitude', formData.latitude);
      data.append('longitude', formData.longitude);
      
      if (file) {
        data.append('image', file);
      }

      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to submit complaint');
      }

      // Store response to trigger confirmation modal
      const complaintData = result.data || {};
      const department = result.department || complaintData.department || 'Municipal Civic Services';
      const category = result.category || complaintData.category || 'General';
      const priority = result.priority || complaintData.priority || 'Medium';
      const ward = complaintData.ward || 'General Municipal Ward';
      const aiClassification = result.aiClassification || complaintData.aiClassification || {};
      const aiPriority = result.aiPriority || complaintData.aiPriority || {};

      setSubmissionResult({
        id: complaintData._id,
        department,
        category,
        priority,
        ward,
        aiClassification,
        aiPriority,
        address: formData.address || `${formData.city}, ${formData.state}`,
        title: formData.title
      });

      toast.success(`Complaint routed to ${department}! 🏢`, { duration: 5000 });
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyTicket = (ticketId) => {
    navigator.clipboard.writeText(ticketId);
    setCopiedTicket(true);
    toast.success('Ticket ID copied to clipboard!');
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  const handleResetForm = () => {
    setSubmissionResult(null);
    setFormData({
      title: '',
      description: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      latitude: null,
      longitude: null
    });
    setFile(null);
    setExifLocation(null);
    setAiPreview(null);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* ─── SUCCESS / AI ROUTING CONFIRMATION MODAL ────────────────── */}
      {submissionResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-xl w-full p-6 md:p-8 relative overflow-hidden animate-in zoom-in-95 duration-300">
            
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-emerald-100 to-indigo-50 rounded-full blur-2xl -z-10"></div>

            {/* Checkmark Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-3 shadow-inner">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                AI Classification Complete
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800 mt-2">
                Complaint Successfully Reported!
              </h2>
            </div>

            {/* Prominent Department Routing Box */}
            <div className={`border-2 rounded-3xl p-5 mb-5 shadow-sm ${
              submissionResult.department === 'No Department Recognised'
                ? 'bg-amber-50/80 border-amber-300'
                : 'bg-gradient-to-br from-indigo-50 via-blue-50/50 to-white border-indigo-200'
            }`}>
              <div className={`flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider ${
                submissionResult.department === 'No Department Recognised' ? 'text-amber-800' : 'text-indigo-600'
              }`}>
                {submissionResult.department === 'No Department Recognised' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                ) : (
                  <Building2 className="w-4 h-4" />
                )}
                {submissionResult.department === 'No Department Recognised' ? 'Classification Verdict' : 'Assigned Municipal Authority'}
              </div>
              <h3 className={`text-xl md:text-2xl font-black leading-snug ${
                submissionResult.department === 'No Department Recognised' ? 'text-amber-950' : 'text-indigo-900'
              }`}>
                {submissionResult.department}
              </h3>
              <p className={`text-xs mt-1 font-medium ${
                submissionResult.department === 'No Department Recognised' ? 'text-amber-800' : 'text-indigo-700/80'
              }`}>
                {submissionResult.department === 'No Department Recognised'
                  ? 'Our AI could not match this complaint to a known municipal department with sufficient confidence. It has been marked as Unclassified and queued for manual administrative review.'
                  : 'Your report has been dispatched to the official queue of this department for resolution.'}
              </p>
            </div>

            {/* AI Diagnostics & Metadata Cards */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Priority Tier
                </span>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={submissionResult.priority} />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  AI Confidence
                </span>
                <span className="text-sm font-black text-slate-800 flex items-center gap-1">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  {Math.round((submissionResult.aiClassification?.confidence || 0.85) * 100)}%
                  <span className="text-[11px] font-normal text-slate-400 ml-1">Dual-Stage</span>
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Geo Ward
                </span>
                <span className="text-xs font-bold text-slate-800 truncate block">
                  {submissionResult.ward}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Category
                </span>
                <span className="text-xs font-bold text-slate-800 truncate block">
                  {submissionResult.category}
                </span>
              </div>
            </div>

            {/* Smart Escalation Notice if applied */}
            {submissionResult.aiPriority?.escalationReason && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-5 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-amber-900 leading-relaxed">
                  {submissionResult.aiPriority.escalationReason}
                </p>
              </div>
            )}

            {/* Ticket ID Reference Box */}
            <div className="flex items-center justify-between bg-slate-100/80 rounded-2xl px-4 py-2.5 mb-6 border border-slate-200">
              <div className="truncate mr-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Reference ID</span>
                <span className="text-xs font-mono font-black text-slate-700 truncate">{submissionResult.id}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyTicket(submissionResult.id)}
                className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 border border-slate-200 shadow-sm transition-all"
              >
                {copiedTicket ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTicket ? 'Copied' : 'Copy'}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate(`/complaint/${submissionResult.id}`)}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
              >
                View Complaint Details & Timeline
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/track')}
                  className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  Track All Issues
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Report Another
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ─── MAIN FORM HEADER ────────────────────────────────────────── */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-3">
          Report an Issue
        </h1>
        <p className="text-slate-500 font-medium text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
          Help us improve the city. Enter your complaint details below — CitySync AI will automatically predict the category and route it to the respective municipal department.
        </p>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-[2.5rem] relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-100 to-transparent rounded-tr-[2.5rem] opacity-50 z-0 pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          
          {/* Issue Title */}
          <div className="space-y-2">
            <label className="flex items-center text-sm font-bold text-slate-700">
              <FileText className="w-4 h-4 mr-2 text-indigo-500" />
              Issue Title
            </label>
            <input 
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              type="text" 
              placeholder="e.g. Broken water pipeline leaking near main bus stop" 
              className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
            />
          </div>

          {/* Issue Description */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Description</label>
            <textarea 
              required
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3} 
              placeholder="Provide more details about the issue (e.g. severity, duration, hazards)..." 
              className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium resize-none shadow-inner"
            ></textarea>
          </div>

          {/* ─── REAL-TIME AI PREDICTION PREVIEW CARD ────────────────── */}
          {aiPreview && (
            <div className={`border rounded-2xl p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300 ${
              aiPreview.department === 'No Department Recognised'
                ? 'bg-amber-50/90 border-amber-200/90'
                : 'bg-gradient-to-r from-indigo-50/90 via-blue-50/80 to-purple-50/90 border-indigo-200'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-md shrink-0 ${
                    aiPreview.department === 'No Department Recognised'
                      ? 'bg-amber-600 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}>
                    {aiPreview.department === 'No Department Recognised' ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        aiPreview.department === 'No Department Recognised'
                          ? 'text-amber-800 bg-amber-100 border-amber-200'
                          : 'text-indigo-600 bg-white/80 border-indigo-100'
                      }`}>
                        {aiPreview.department === 'No Department Recognised' ? 'Classification Status' : 'AI Predicted Department'}
                      </span>
                      {isAiLoading && (
                        <span className="text-[10px] font-bold text-slate-400 animate-pulse">
                          Analyzing...
                        </span>
                      )}
                    </div>
                    <p className={`text-sm font-black mt-0.5 ${
                      aiPreview.department === 'No Department Recognised' ? 'text-amber-950' : 'text-slate-800'
                    }`}>
                      {aiPreview.department}
                    </p>
                    {aiPreview.department === 'No Department Recognised' && (
                      <p className="text-xs text-amber-700 font-medium mt-0.5">
                        No civic issue detected. Please specify keywords (e.g. pothole, garbage, streetlight, drainage).
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  {aiPreview.department !== 'No Department Recognised' && (
                    <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                      aiPreview.priority === 'High' || aiPreview.priority === 'Urgent'
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : aiPreview.priority === 'Medium'
                        ? 'bg-amber-100 text-amber-700 border border-amber-200'
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}>
                      Priority: {aiPreview.priority}
                    </span>
                  )}
                  <span className={`text-[11px] font-bold px-2 py-1 rounded-lg border shadow-xs ${
                    aiPreview.department === 'No Department Recognised'
                      ? 'text-amber-800 bg-amber-100/60 border-amber-200'
                      : 'text-slate-600 bg-white border-slate-200'
                  }`}>
                    {aiPreview.department === 'No Department Recognised' ? '0% Confidence' : `${(aiPreview.confidence * 100).toFixed(0)}% Match`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Location Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-bold text-slate-700">
                <MapPin className="w-4 h-4 mr-2 text-indigo-500" />
                Location Details (Address, City, State, Pincode)
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-3 py-2.5">
                  <input 
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    type="text" 
                    placeholder="City (e.g. Pune)" 
                    className="w-full bg-transparent focus:outline-none font-medium text-sm placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-3 py-2.5">
                  <input 
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    type="text" 
                    placeholder="State (e.g. Maharashtra)" 
                    className="w-full bg-transparent focus:outline-none font-medium text-sm placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-3 py-2.5">
                  <Hash className="w-4 h-4 text-slate-400 mr-2" />
                  <input 
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    type="text" 
                    placeholder="Pincode" 
                    className="w-full bg-transparent focus:outline-none font-medium text-sm placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="relative flex items-center">
                <input 
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  type="text" 
                  placeholder="Street address or landmark..." 
                  className="w-full bg-white/60 border border-slate-200 rounded-2xl pl-4 pr-32 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-sm"
                />
                <button 
                  type="button"
                  onClick={handleGeocodeAddress}
                  disabled={isGeocoding || (!formData.address && !formData.pincode && !formData.city)}
                  className="absolute right-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold px-3 py-1.5 rounded-xl text-xs transition-colors disabled:opacity-50"
                >
                  {isGeocoding ? 'Searching...' : 'Find on Map'}
                </button>
              </div>
            </div>

            {/* Map Pinning */}
            <div className="space-y-2">
              <label className="flex items-center text-sm font-bold text-slate-700">
                <MapPin className="w-4 h-4 mr-2 text-indigo-500" />
                Confirm Pin Location on Map
              </label>
              <MapPicker onLocationSelect={handleLocationSelect} externalPosition={exifLocation} />
              {formData.latitude && (
                 <p className="text-xs font-bold text-emerald-600 pl-2 mt-1.5 flex items-center">
                   <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                   Coordinates verified: [{formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}]
                 </p>
              )}
            </div>
          </div>

          {/* Photo Upload */}
          <FileUpload onFileSelect={handleFileSelect} />

          {/* Submit Button */}
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full py-4 rounded-2xl font-black text-lg text-white shadow-xl transition-all duration-300 relative overflow-hidden group
                ${isSubmitting ? 'bg-slate-400 cursor-not-allowed text-transparent' : 'bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 hover:shadow-indigo-500/30 hover:-translate-y-0.5'}`}
            >
              {isSubmitting ? (
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Running AI Classification & Routing...
                </div>
              ) : (
                <span className="relative z-10 flex items-center justify-center">
                  Submit Complaint & Dispatch
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitComplaint;
