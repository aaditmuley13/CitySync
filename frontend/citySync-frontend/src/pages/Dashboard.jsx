import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, AlertTriangle, Map as MapIcon } from 'lucide-react';
import StatCard from '../components/StatCard';
import ComplaintCard from '../components/ComplaintCard';
import { stats as dummyStats, complaints as dummyComplaints } from '../utils/dummyData';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import HeatmapLayer from '../components/HeatmapLayer';
import { getLatLng, toHeatPoints } from '../utils/complaintLocation';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icon for Urgent Pins
const urgentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle map centering logic dynamically
const MapCenterController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2 && center[0] !== 0) {
      map.setView(center, 12);
    }
  }, [center, map]);
  return null;
};

const Dashboard = () => {
  const [liveComplaints, setLiveComplaints] = useState([]);
  const [liveStats, setLiveStats] = useState(dummyStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const poll = setInterval(fetchData, 15000);
    return () => clearInterval(poll);
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/complaints');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        setLiveComplaints(result.data);
        
        // Compute live stats
        const data = result.data;
        const pendingCount = data.filter(c => c.status === 'Pending').length;
        const resolvedCount = data.filter(c => c.status === 'Resolved').length;
        const urgentCount = data.filter(c => c.priority === 'Urgent' || c.priority === 'High').length;
        
        setLiveStats({
          total: data.length,
          pending: pendingCount,
          resolved: resolvedCount,
          urgent: urgentCount
        });
      }
    } catch (err) {
      console.error('Failed to fetch live dashboard data:', err);
      // Fallback is handled automatically as liveComplaints starts empty and liveStats defaults to dummy
    } finally {
      setLoading(false);
    }
  };

  const displayList = liveComplaints.length > 0 ? liveComplaints : dummyComplaints;
  const recentList = displayList.slice(0, 4);
  const urgentList = displayList.filter(c => c.priority === 'Urgent' || c.priority === 'High').slice(0, 2);

  const validMapPoints = displayList.filter((c) => getLatLng(c));
  const heatPoints = toHeatPoints(validMapPoints);
  const mapCenter = validMapPoints.length > 0
    ? getLatLng(validMapPoints[0])
    : [21.1458, 79.0882];

  const handleGenerateReport = () => {
    if (liveComplaints.length === 0) return alert('No data to export!');
    
    const headers = ['Ticket ID', 'Title', 'Date', 'Status', 'Priority', 'Department/Category', 'Ward'];
    const csvRows = [headers.join(',')];
    
    liveComplaints.forEach(c => {
       const row = [
          c._id || c.id,
          `"${c.title?.replace(/"/g, '""') || 'N/A'}"`,
          new Date(c.createdAt || c.date).toLocaleDateString(),
          c.status || 'Pending',
          c.priority || 'Medium',
          c.category || c.department || 'General',
          c.ward || 'N/A'
       ];
       csvRows.push(row.join(','));
    });
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `CityOverview_Report_${new Date().toLocaleDateString().replace(/\//g,'-')}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-2">
            City Overview
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Real-time insights and urgent matters across the city.
          </p>
        </div>
        <button 
          onClick={handleGenerateReport}
          className="bg-white/80 backdrop-blur text-sm font-bold text-indigo-600 px-4 py-2 border border-indigo-100 rounded-xl shadow-sm hover:shadow-md hover:bg-white transition-all"
        >
          Generate Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Reports" 
          value={liveStats.total} 
          icon={FileText} 
          colorClass="bg-blue-500"
          trend="up"
          trendValue="12"
        />
        <StatCard 
          title="Pending Review" 
          value={liveStats.pending} 
          icon={Clock} 
          colorClass="bg-amber-500"
          trend="down"
          trendValue="2"
        />
        <StatCard 
          title="Resolved" 
          value={liveStats.resolved} 
          icon={CheckCircle} 
          colorClass="bg-emerald-500"
          trend="up"
          trendValue="8"
        />
        <StatCard 
          title="Urgent Matters" 
          value={liveStats.urgent} 
          icon={AlertTriangle} 
          colorClass="bg-red-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Recent Complaints */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-slate-800">Recent Complaints</h2>
            <Link to="/track" className="text-indigo-600 font-bold text-sm hover:text-indigo-800 transition-colors">
              View All →
            </Link>
          </div>
          {loading ? (
             <div className="flex justify-center items-center h-48 opacity-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentList.map(complaint => (
                <ComplaintCard key={complaint._id || complaint.id} complaint={complaint} />
              ))}
            </div>
          )}
        </div>

        {/* Urgent Highlights & Map */}
        <div className="space-y-8">
          <div className="glass-card p-6 rounded-3xl border-orange-200 bg-orange-50/30">
            <h3 className="font-black text-orange-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Urgent Attention
            </h3>
            <div className="space-y-4">
              {urgentList.map(c => (
                <Link to={`/complaint/${c._id || c.id}`} key={c._id || c.id} className="block bg-white/80 p-4 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                  <div className="text-xs font-bold text-orange-600 mb-1">{c._id ? c._id.slice(-8) : c.id}</div>
                  <div className="font-bold text-slate-800 text-sm mb-1">{c.title || 'Urgent Issue'}</div>
                  <div className="text-xs text-slate-500 truncate">{c.address || c?.location?.address || 'Location Details N/A'}</div>
                </Link>
              ))}
              {urgentList.length === 0 && (
                <p className="text-sm text-slate-500 italic">No urgent matters right now.</p>
              )}
            </div>
          </div>

          <div className="glass-card p-2 rounded-3xl overflow-hidden relative shadow-md">
            <div className="h-[250px] rounded-2xl overflow-hidden relative z-0">
               <MapContainer 
                 center={mapCenter} 
                 zoom={12} 
                 scrollWheelZoom={false} 
                 className="h-full w-full"
               >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://carto.com/">Carto</a>'
                  />
                  <MapCenterController center={mapCenter} />
                  <HeatmapLayer points={heatPoints} />
                  {validMapPoints.map(c => {
                     const position = getLatLng(c);
                     if (!position) return null;
                     return (
                       <Marker
                         key={c._id || c.id}
                         position={position}
                         icon={(c.priority === 'Urgent' || c.priority === 'High') ? urgentIcon : new L.Icon.Default()}
                         opacity={0.85}
                       >
                         <Popup>
                            <strong>{c.title || 'Issue'}</strong><br/>
                            <span className="text-xs text-slate-500">{c.category || 'General'}</span><br/>
                            <Link to={`/complaint/${c._id || c.id}`} className="text-xs text-indigo-600 font-bold mt-1 block">View Event</Link>
                         </Popup>
                       </Marker>
                     );
                  })}
               </MapContainer>
               <div className="absolute top-2 right-2 z-[400] bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm border border-slate-100 text-xs font-bold text-slate-600 flex items-center">
                 <MapIcon className="w-3.5 h-3.5 mr-1 text-indigo-500" /> Live Heatmap
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
