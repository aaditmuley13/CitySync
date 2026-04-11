import { useState } from 'react';
import { MapPin, Navigation, Info, ListFilter } from 'lucide-react';
import { complaints } from '../utils/dummyData';
import { StatusBadge, PriorityBadge } from '../components/Badges';

const MapPage = () => {
  const [activePin, setActivePin] = useState(null);

  return (
    <div className="h-[calc(100vh-10rem)] min-h-[600px] flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      <div className="flex justify-between items-center mb-6">
        <div>
           <h1 className="text-3xl font-black text-slate-800 tracking-tight">Live Issue Map</h1>
           <p className="text-slate-500 font-medium">Explore reported issues geographically.</p>
        </div>
        <button className="flex items-center gap-2 bg-white/80 backdrop-blur border border-slate-200 px-4 py-2 rounded-xl shadow-sm text-sm font-bold text-slate-700 hover:bg-white hover:text-indigo-600 transition-colors">
          <ListFilter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="flex-1 glass-card rounded-3xl border-white/60 overflow-hidden relative shadow-2xl">
        
        {/* Full placeholder map background */}
        <div className="absolute inset-0 bg-slate-100 cursor-crosshair">
          <img 
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000" 
            alt="Map Base" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-indigo-900/10 backdrop-blur-[1px]"></div>
        </div>

        {/* Map UI Overlay Controls */}
        <div className="absolute right-4 bottom-4 flex flex-col gap-2">
          <button className="w-10 h-10 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors">
            <span className="text-xl font-bold leading-none">+</span>
          </button>
          <button className="w-10 h-10 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 hover:bg-slate-50 transition-colors">
            <span className="text-xl font-bold leading-none">-</span>
          </button>
          <button className="w-10 h-10 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white hover:bg-indigo-700 transition-colors mt-2">
            <Navigation className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Legend */}
        <div className="absolute left-4 top-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 w-48">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-3">Priority Legend</h4>
          <div className="space-y-2 text-sm font-medium text-slate-600">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse"></div> Urgent</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]"></div> High</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div> Medium</div>
          </div>
        </div>

        {/* Mock Map Pins */}
        <div 
          className="absolute top-[30%] left-[40%] group cursor-pointer"
          onClick={() => setActivePin(complaints[0])}
        >
          <div className={`w-8 h-8 flex items-center justify-center bg-orange-500 rounded-full border-4 border-white shadow-lg relative ${activePin?.id === complaints[0].id ? 'scale-125 z-20' : 'hover:scale-110 z-10'} transition-transform`}>
            <MapPin className="w-3 h-3 text-white" />
            <div className="absolute -bottom-1 w-2 h-2 bg-white rotate-45 border-r border-b border-orange-500 translate-y-1/2"></div>
          </div>
        </div>

        <div 
          className="absolute top-[50%] left-[60%] group cursor-pointer"
          onClick={() => setActivePin(complaints[1])}
        >
          <div className={`w-8 h-8 flex items-center justify-center bg-indigo-500 rounded-full border-4 border-white shadow-lg relative ${activePin?.id === complaints[1].id ? 'scale-125 z-20' : 'hover:scale-110 z-10'} transition-transform`}>
            <MapPin className="w-3 h-3 text-white" />
            <div className="absolute -bottom-1 w-2 h-2 bg-white rotate-45 border-r border-b border-indigo-500 translate-y-1/2"></div>
          </div>
        </div>

        <div 
          className="absolute top-[65%] left-[30%] group cursor-pointer"
          onClick={() => setActivePin(complaints[3])}
        >
          <div className={`w-8 h-8 flex items-center justify-center bg-red-500 rounded-full border-4 border-white shadow-lg relative animate-bounce ${activePin?.id === complaints[3].id ? 'scale-125 z-20' : 'hover:scale-110 z-10'} transition-transform`}>
            <MapPin className="w-3 h-3 text-white" />
            <div className="absolute -bottom-1 w-2 h-2 bg-white rotate-45 border-r border-b border-red-500 translate-y-1/2"></div>
          </div>
        </div>

        {/* Popup Detail Card */}
        {activePin && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 animate-in fade-in slide-in-from-bottom-4 z-50">
            <div className="bg-white/95 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white relative">
              <button 
                onClick={() => setActivePin(null)}
                className="absolute top-3 right-3 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
               >
                 &times;
              </button>
              
              <div className="flex gap-2 mb-2 pr-6 flex-wrap">
                <StatusBadge status={activePin.status} />
                <PriorityBadge priority={activePin.priority} />
              </div>
              
              <h3 className="font-black text-slate-800 text-lg mb-1 leading-tight">{activePin.title}</h3>
              <p className="text-xs text-slate-500 mb-3 flex items-center">
                 <MapPin className="w-3 h-3 mr-1" />
                 {activePin.location.address}
              </p>
              
              <a 
                href={`/complaint/${activePin.id}`}
                className="block w-full py-2 bg-indigo-50 text-indigo-700 text-center text-sm font-bold rounded-xl border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
              >
                View Full Details
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MapPage;
