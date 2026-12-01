export function getLatLng(complaint) {
  const loc = complaint?.location;
  if (!loc) return null;
  const lat = Number(loc.latitude ?? loc.lat);
  const lng = Number(loc.longitude ?? loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
}

export function priorityIntensity(priority) {
  const p = String(priority || 'Medium');
  if (p === 'Urgent') return 1;
  if (p === 'High') return 0.8;
  if (p === 'Low') return 0.35;
  return 0.55;
}

export function toHeatPoints(complaints) {
  return (complaints || [])
    .map((c) => {
      const ll = getLatLng(c);
      if (!ll) return null;
      return [ll[0], ll[1], priorityIntensity(c.priority)];
    })
    .filter(Boolean);
}
