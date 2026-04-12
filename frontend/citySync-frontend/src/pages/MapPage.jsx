import { useState, useEffect } from 'react';
import { Navigation, ListFilter, MapPin } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix typical leaflet missing icon issue
delete L.Icon.Default.prototype._getIconUrl;

const normalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41]
});

const highIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41]
});

const urgentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  shadowSize: [41, 41]
});

// Component to handle map centering logic
const MapCenterController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2 && center[0] !== 0) {
      map.setView(center, 12);
    }
  }, [center, map]);
  return null;
};

const MapPage = () => {
  const [activePin, setActivePin] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([28.6139, 77.2090]); // Default to New Delhi

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch('/api/complaints');
        const result = await response.json();
        if (result.success && result.data) {
          const validComplaints = result.data.filter(c => c.location && c.location.latitude && c.location.longitude);
          setComplaints(validComplaints);
          
          if (validComplaints.length > 0) {
            setMapCenter([validComplaints[0].location.latitude, validComplaints[0].location.longitude]);
          }
        }
      } catch (err) {
        console.error('Failed to fetch complaints for Map:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  const getMarkerIcon = (priority) => {
    if (priority === 'Urgent') return urgentIcon;
    if (priority === 'High') return highIcon;
    return normalIcon;
  };

  return (
    <div className="h-[calc(100vh-10rem)] min-h-[600px] flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      <div className="flex justify-between items-center mb-6">
        <div>
           <h1 className="text-3xl font-black text-slate-800 tracking-tight">Live Issue Map</h1>
           <p className="text-slate-500 font-medium">Explore all reported issues geographically.</p>
        </div>
        <button className="flex items-center gap-2 bg-white/80 backdrop-blur border border-slate-200 px-4 py-2 rounded-xl shadow-sm text-sm font-bold text-slate-700 hover:bg-white hover:text-indigo-600 transition-colors">
          <ListFilter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="flex-1 glass-card rounded-3xl border border-white/60 overflow-hidden relative shadow-2xl z-0">
        
        {loading ? (
           <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/50 z-10">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
              <p className="font-bold text-slate-500">Loading spatial data...</p>
           </div>
        ) : (
          <MapContainer 
             center={mapCenter} 
             zoom={12} 
             className="h-full w-full absolute inset-0 z-0 bg-slate-100"
          >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">Carto</a>'
            />
            <MapCenterController center={mapCenter} />
            
            {complaints.map(c => (
              <Marker 
                key={c._id || c.id} 
                position={[c.location.latitude, c.location.longitude]}
                icon={getMarkerIcon(c.priority)}
                eventHandlers={{ click: () => setActivePin(c) }}
              />
            ))}
          </MapContainer>
        )}

        {/* Map UI Overlay Controls (visual only since Leaflet has native controls, but we keep design aesthetic) */}
        {!loading && (
          <div className="absolute right-4 bottom-4 flex flex-col gap-2 z-[400] pointer-events-none">
            <button className="pointer-events-auto w-10 h-10 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white hover:bg-indigo-700 transition-colors mt-2">
              <Navigation className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Floating Legend */}
        <div className="absolute left-4 top-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 w-48 z-[400]">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3">Priority Legend</h4>
          <div className="space-y-2 text-sm font-medium text-slate-600">
            <div className="flex items-center gap-2">
              <img src={urgentIcon.options.iconUrl} className="w-3 h-4" alt="Urgent" /> Urgent
            </div>
            <div className="flex items-center gap-2">
              <img src={highIcon.options.iconUrl} className="w-3 h-4" alt="High" /> High
            </div>
            <div className="flex items-center gap-2">
              <img src={normalIcon.options.iconUrl} className="w-3 h-4" alt="Medium" /> Medium
            </div>
          </div>
        </div>

        {/* Popup Detail Card Overlay */}
        {activePin && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 animate-in fade-in slide-in-from-bottom-4 z-[500]">
            <div className="bg-white/95 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white relative">
              <button 
                onClick={() => setActivePin(null)}
                className="absolute top-3 right-3 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
               >
                 &times;
              </button>
              
              <div className="flex gap-2 mb-2 pr-6 flex-wrap">
                <StatusBadge status={activePin.status || 'Pending'} />
                <PriorityBadge priority={activePin.priority || 'Medium'} />
              </div>
              
              <h3 className="font-black text-slate-800 text-lg mb-1 leading-tight">{activePin.title || 'Untitled'}</h3>
              <p className="text-xs text-slate-500 mb-3 flex items-center">
                 <MapPin className="w-3 h-3 mr-1 shrink-0" />
                 <span className="truncate">{activePin.address || activePin?.location?.address || 'Location Details N/A'}</span>
              </p>
              
              <Link 
                to={`/complaint/${activePin._id || activePin.id}`}
                className="block w-full py-2 bg-indigo-50 text-indigo-700 text-center text-sm font-bold rounded-xl border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
              >
                View Full Details
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MapPage;
