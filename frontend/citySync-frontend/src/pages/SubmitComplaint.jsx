import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { MapPin, Navigation, ListOrdered, FileText } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import MapPicker from '../components/MapPicker';

const categories = [
  "Infrastructure", "Sanitation", "Traffic", "Safety", "Noise", "Utilities", "Other"
];

const SubmitComplaint = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    address: '',
    city: '',
    state: '',
    latitude: null,
    longitude: null
  });
  const [exifLocation, setExifLocation] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleGeocodeAddress = async () => {
    if (!formData.address && !formData.city) return;
    setIsGeocoding(true);

    const queryParts = [formData.address, formData.city, formData.state].filter(Boolean);
    const searchQuery = queryParts.join(', ');

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        
        setExifLocation({ lat, lng: lon });
        setFormData(prev => ({ ...prev, latitude: lat, longitude: lon }));
        toast.success('Address found! Map updated.', { icon: '🗺️' });
      } else {
        toast.error('Address not found on map. Try being more specific.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to search address.');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleFileSelect = (file, gps) => {
     if (gps) {
         setExifLocation(gps);
         setFormData(prev => ({ ...prev, latitude: gps.lat, longitude: gps.lng }));
     }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocationSelect = (lat, lng) => {
    setFormData({ ...formData, latitude: lat, longitude: lng });
    toast.success('Location pinned securely!');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} glass-card p-6 rounded-3xl flex flex-col items-center shadow-2xl border-emerald-200/50 min-w-[300px]`}>
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h3 className="text-xl font-black text-slate-800 mb-1">Submitted!</h3>
          <p className="text-sm font-medium text-slate-500 mb-4 text-center">Ticket ID: <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">CS-{Math.floor(Math.random() * 9000) + 1000}</span></p>
          <button 
             onClick={() => toast.dismiss(t.id)}
             className="w-full bg-slate-900 text-white font-bold py-2 rounded-xl"
          >
            Got it
          </button>
        </div>
      ), { duration: 5000 });
      
      setIsSubmitting(false);
      navigate('/track');
    }, 2000);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-4">
          Report an Issue
        </h1>
        <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-2xl mx-auto">
           Help us improve the city by reporting infrastructure, safety, or environmental issues.
        </p>
      </div>

      <div className="glass-card p-6 md:p-10 rounded-[2.5rem] relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-indigo-100 to-transparent rounded-tr-[2.5rem] opacity-50 z-0 pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
            
            <div className="space-y-2">
              <label className="flex items-center text-sm font-bold text-slate-700">
                <ListOrdered className="w-4 h-4 mr-2 text-indigo-500" />
                Category
              </label>
              <div className="relative">
                <select 
                  required
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-slate-700"
                >
                  <option value="" disabled>Select a category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
                <MapPin className="w-4 h-4 mr-2 text-indigo-500" />
                Location Details (Address, City, State)
              </label>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <input 
                  name="state"
                  value={formData.state || ''}
                  onChange={handleChange}
                  type="text" 
                  placeholder="State (e.g. CA, TX)" 
                  className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                />
                <input 
                  name="city"
                  value={formData.city || ''}
                  onChange={handleChange}
                  type="text" 
                  placeholder="City" 
                  className="w-full bg-white/60 border border-slate-200 rounded-2xl px-4 py-3 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                />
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
                  disabled={isGeocoding || (!formData.address && !formData.city)}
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
