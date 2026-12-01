import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin } from 'lucide-react';

// Fix Leaflet marker icon issue for React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper component to handle map clicks and sync position
const LocationSelector = ({ position, setPosition, onLocationSelect }) => {
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });

  // Fly to the new position if it's updated from outside (e.g., Geolocation API)
  useEffect(() => {
    if (position) {
      map.flyTo(position, 16, {
        animate: true,
        duration: 1.5
      });
    }
  }, [position, map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>
        <span className="font-bold text-slate-800">Selected Location</span><br/>
        <span className="text-xs text-slate-500">
           {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
        </span>
      </Popup>
    </Marker>
  );
};

const MapPicker = ({ onLocationSelect, externalPosition }) => {
  // Default center: India (20.5937, 78.9629)
  const defaultPosition = [21.1458, 79.0882];
  const [position, setPosition] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (externalPosition && externalPosition.lat && externalPosition.lng) {
      setPosition(externalPosition);
    }
  }, [externalPosition]);

  const handleGetLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          };
          setPosition(loc);
          if (onLocationSelect) {
            onLocationSelect(loc.lat, loc.lng);
          }
          setIsLocating(false);
        },
        (error) => {
          console.error("Error getting location: ", error);
          alert("Could not get your location. Please ensure location permissions are granted.");
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsLocating(false);
    }
  };

  return (
    <div className="w-full relative glass-card p-2 rounded-[2rem] border border-white/60 shadow-xl overflow-hidden mt-2">
      
      {/* Absolute top HUD stats overlay */}
      {(position) && (
        <div className="absolute top-4 left-4 z-[400] bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-3 border border-white/80 shadow-lg animate-in fade-in zoom-in duration-300">
           <MapPin className="text-indigo-600 w-5 h-5 animate-bounce" />
           <div className="flex flex-col">
             <span className="text-[10px] uppercase font-black text-slate-500 tracking-wider">Coordinates</span>
             <span className="text-sm font-bold text-slate-800">
               {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
             </span>
           </div>
        </div>
      )}

      {/* Button to detect location */}
      <button 
        type="button"
        onClick={handleGetLocation}
        disabled={isLocating}
        className={`absolute top-4 right-4 z-[400] ${isLocating ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/40 flex items-center gap-2 transition-all hover-lift`}
      >
        {isLocating ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Locating...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            Use My Location
          </span>
        )}
      </button>

      {/* Instructional toast overlay */}
      {!position && (
         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] bg-slate-900/80 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-2xl animate-pulse whitespace-nowrap pointer-events-none">
            Click anywhere on the map to drop a pin
         </div>
      )}

      {/* Leaflet Map */}
      <div className="rounded-[1.5rem] overflow-hidden border border-slate-200">
        <MapContainer 
          center={defaultPosition} 
          zoom={12} 
          style={{ height: "350px", width: "100%", zIndex: 1 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationSelector 
             position={position} 
             setPosition={setPosition} 
             onLocationSelect={onLocationSelect} 
          />
        </MapContainer>
      </div>
    </div>
  );
};

export default MapPicker;
