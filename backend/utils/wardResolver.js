import fs from 'fs';
import path from 'path';
import * as turf from '@turf/turf';

let geojsonCache = null;

function loadGeojson() {
    if (geojsonCache !== null) return geojsonCache;
    const geoPath =
        process.env.WARD_GEOJSON_PATH ||
        path.join(process.cwd(), '..', 'mh1.geojson');
    if (!fs.existsSync(geoPath)) {
        console.warn(`[wardResolver] GeoJSON not found at ${geoPath}`);
        geojsonCache = false;
        return geojsonCache;
    }
    const raw = fs.readFileSync(geoPath, 'utf8');
    geojsonCache = JSON.parse(raw);
    return geojsonCache;
}

/**
 * Resolve ward/village name for a lat/lng using boundary polygons (NAME property).
 */
export function resolveWardForLocation(lat, lng, nameProperty = 'NAME') {
    if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
        return 'Unknown';
    }
    const data = loadGeojson();
    if (!data || !data.features?.length) return 'Unknown';

    const pt = turf.point([lng, lat]);
    for (const feature of data.features) {
        const geom = feature.geometry;
        if (!geom || (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon')) continue;
        try {
            if (turf.booleanPointInPolygon(pt, feature)) {
                return feature.properties?.[nameProperty] ?? 'Unknown';
            }
        } catch {
            continue;
        }
    }
    return 'Unknown';
}
