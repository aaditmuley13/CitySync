import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { MapPin, FileText, Hash } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import MapPicker from '../components/MapPicker';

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

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (formData.address && formData.city && formData.state && formData.pincode) {
        handleGeocodeAddress();
      }
    }, 1500);

    return () => clearTimeout(delayDebounceFn);
  }, [formData.address, formData.city, formData.state, formData.pincode]);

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
      // 1. Most specific: Address, City, State, Pincode
      let result = await makeQuery([formData.address, formData.city, formData.state, formData.pincode]);
      
      // 2. Fallback 1: City, State, Pincode
      if (!result && (formData.city || formData.state || formData.pincode)) {
        result = await makeQuery([formData.city, formData.state, formData.pincode]);
      }
      
      // 3. Fallback 2: Pincode only
      if (!result && formData.pincode) {
        result = await makeQuery([formData.pincode]);
      }

      // 4. Fallback 3: Try Address only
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

  const [file, setFile] = useState(null);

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
    toast.success('Location pinned securely!', { id: 'pin-toast' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const profileRaw = localStorage.getItem('userProfile');
    const profile = profileRaw ? JSON.parse(profileRaw) : null;
    const token = profile?.token;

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
      // Create FormData to send actual file + text fields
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
          // Note: Browser automatically sets 'Content-Type': 'multipart/form-data' for FormData
        },
        body: data
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to submit complaint');
      }

      const id = result.data?._id || '';
      const dept = result.data?.department;
      const priority = result.data?.priority;
      const ward = result.data?.ward;
      const conf = result.engine?.classification?.confidence;

      const engineNote = result.engineUnavailable
        ? 'Priority engine offline — saved with defaults.'
        : `Routed to ${dept || 'department'} · Priority ${priority}${conf != null ? ` · ${(conf * 100).toFixed(0)}% confidence` : ''}${ward && ward !== 'Unknown' ? ` · ${ward}` : ''}`;

      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} glass-card p-6 rounded-3xl flex flex-col items-center shadow-2xl border-emerald-200/50 min-w-[300px]`}>
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h3 className="text-xl font-black text-slate-800 mb-1">Submitted!</h3>
          <p className="text-sm font-medium text-slate-500 mb-2 text-center">
            Ticket: <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{id ? id.slice(-8) : '—'}</span>
          </p>
          <p className="text-xs font-medium text-slate-600 text-center mb-4 leading-relaxed px-1">{engineNote}</p>
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="w-full bg-slate-900 text-white font-bold py-2 rounded-xl"
          >
            Got it
          </button>
        </div>
      ), { duration: 7000 });

      navigate('/track');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-4">
          Report an Issue
        </h1>
        <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-2xl mx-auto">
           Help us improve the city by reporting infrastructure, safety, or environmental issues. Note: Issue category will be automatically determined by AI.
        </p>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-[2.5rem] relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-100 to-transparent rounded-tr-[2.5rem] opacity-50 z-0 pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          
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
              placeholder="e.g. Large pothole on 5th Ave" 
              className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
                <MapPin className="w-4 h-4 mr-2 text-indigo-500" />
                Location where the issue is present (Address, City, State, Pincode)
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="relative">
                  <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all">
                    <MapPin className="w-4 h-4 text-slate-400 mr-2" />
                    <input 
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      type="text" 
                      placeholder="State (e.g. Maharashtra)" 
                      className="w-full bg-transparent focus:outline-none font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="relative">
                  <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all">
                    <MapPin className="w-4 h-4 text-slate-400 mr-2" />
                    <input 
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      type="text" 
                      placeholder="City (e.g. Amravati)" 
                      className="w-full bg-transparent focus:outline-none font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="relative">
                  <div className="flex items-center bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all">
                    <Hash className="w-4 h-4 text-slate-400 mr-2" />
                    <input 
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      type="text" 
                      placeholder="Pincode / Postal Code" 
                      className="w-full bg-transparent focus:outline-none font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              <div className="relative flex items-center">
                <input 
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  type="text" 
                  placeholder="Street address..." 
                  className="w-full bg-white/60 border border-slate-200 rounded-2xl pl-4 pr-32 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                />
                <button 
                  type="button"
                  onClick={handleGeocodeAddress}
                  disabled={isGeocoding || (!formData.address && !formData.pincode && !formData.state && !formData.city)}
                  className="absolute right-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold px-4 py-1.5 rounded-xl text-sm transition-colors disabled:opacity-50"
                >
                  {isGeocoding ? 'Searching...' : 'Find on Map'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm font-bold text-slate-700">
                <span className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-indigo-500" />
                  Pin Location on Map
                </span>
              </label>
              <MapPicker onLocationSelect={handleLocationSelect} externalPosition={exifLocation} />
              {formData.latitude && (
                 <p className="text-xs font-bold text-emerald-600 pl-2 mt-2 flex items-center">
                   <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                   Location selected securely
                 </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Description</label>
            <textarea 
              required
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4} 
              placeholder="Provide more details about the issue..." 
              className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium resize-none shadow-inner"
            ></textarea>
          </div>

          <FileUpload onFileSelect={handleFileSelect} />

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full py-4 rounded-2xl font-black text-lg text-white shadow-xl transition-all duration-300 relative overflow-hidden group
                ${isSubmitting ? 'bg-slate-400 cursor-not-allowed text-transparent' : 'bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 hover:shadow-indigo-500/30 hover:-translate-y-1'}`}
            >
              {isSubmitting ? (
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting...
                </div>
              ) : (
                <span className="relative z-10 flex items-center justify-center">
                  Submit Complaint
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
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
