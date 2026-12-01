import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import TrackComplaints from './pages/TrackComplaints';
import MapPage from './pages/MapPage';
import ComplaintDetail from './pages/ComplaintDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = 
    localStorage.getItem('isAuthenticated') === 'true' || 
    Boolean(localStorage.getItem('token')) || 
    Boolean(localStorage.getItem('userProfile'));
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'glass-card border-none rounded-2xl shadow-xl',
          style: {
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            color: '#1e293b',
          },
        }} 
      />
      
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="submit" element={<SubmitComplaint />} />
          <Route path="track" element={<TrackComplaints />} />
          <Route path="map" element={<MapPage />} />
          <Route path="complaint/:id" element={<ComplaintDetail />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
