import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

const DEFAULT_OPTIONS = {
  radius: 32,
  blur: 22,
  maxZoom: 17,
  minOpacity: 0.4,
  gradient: {
    0.2: '#3b82f6',
    0.45: '#22c55e',
    0.7: '#f59e0b',
    1.0: '#ef4444'
  }
};

const HeatmapLayer = ({ points = [], options = {} }) => {
  const map = useMap();
  const serialized = JSON.stringify(points);

  useEffect(() => {
    let cancelled = false;
    let layer = null;

    const mount = async () => {
      if (typeof window !== 'undefined' && !window.L) {
        window.L = L;
      }
      if (!L.heatLayer && !window.L?.heatLayer) {
        await import('leaflet.heat');
      }
      if (cancelled || !map) return;

      const parsed = serialized ? JSON.parse(serialized) : [];
      if (!parsed.length) return;

      const heatFactory = L.heatLayer || window.L.heatLayer;
      if (!heatFactory) {
        console.error('leaflet.heat did not attach L.heatLayer');
        return;
      }

      layer = heatFactory(parsed, { ...DEFAULT_OPTIONS, ...options }).addTo(map);
      setTimeout(() => map.invalidateSize(), 80);
    };

    mount();

    return () => {
      cancelled = true;
      if (layer && map) {
        map.removeLayer(layer);
      }
    };
  }, [map, serialized]);

  return null;
};

export default HeatmapLayer;
