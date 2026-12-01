import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as turf from '@turf/turf';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let geojsonCache = null;

function loadGeojson() {
    if (geojsonCache !== null) return geojsonCache;

    const candidatePaths = [
        process.env.WARD_GEOJSON_PATH,
        path.join(__dirname, '../data/nagpur_zones.geojson'),
        path.join(process.cwd(), 'data/nagpur_zones.geojson'),
        path.join(process.cwd(), 'nagpur_zones.geojson'),
        path.join(process.cwd(), '..', 'nagpur_zones.geojson'),
        path.join(__dirname, '../data/mh1.geojson')
    ].filter(Boolean);

    for (const p of candidatePaths) {
        if (fs.existsSync(p)) {
            try {
                const raw = fs.readFileSync(p, 'utf8');
                geojsonCache = JSON.parse(raw);
                console.log(`[wardResolver] Loaded zone boundaries from ${p} (${geojsonCache.features?.length || 0} zones)`);
                return geojsonCache;
            } catch (err) {
                console.warn(`[wardResolver] Failed to parse ${p}:`, err.message);
            }
        }
    }

    console.warn('[wardResolver] No zone GeoJSON found.');
    geojsonCache = false;
    return geojsonCache;
}

// Locality to NMC Zone Mapping for address keyword matching
const LOCALITY_TO_ZONE = {
    // Zone 1
    'laxmi nagar': 'Laxmi Nagar Zone (Zone 1)',
    'pratap nagar': 'Laxmi Nagar Zone (Zone 1)',
    'trimurti nagar': 'Laxmi Nagar Zone (Zone 1)',
    'bajaj nagar': 'Laxmi Nagar Zone (Zone 1)',
    'deo nagar': 'Laxmi Nagar Zone (Zone 1)',
    'khamla': 'Laxmi Nagar Zone (Zone 1)',
    'somalwada': 'Laxmi Nagar Zone (Zone 1)',
    'jaiprakash nagar': 'Laxmi Nagar Zone (Zone 1)',
    'sneha nagar': 'Laxmi Nagar Zone (Zone 1)',
    'tatya tope nagar': 'Laxmi Nagar Zone (Zone 1)',

    // Zone 2
    'dharampeth': 'Dharampeth Zone (Zone 2)',
    'ramdaspeth': 'Dharampeth Zone (Zone 2)',
    'civil lines': 'Dharampeth Zone (Zone 2)',
    'shivaji nagar': 'Dharampeth Zone (Zone 2)',
    'gokulpeth': 'Dharampeth Zone (Zone 2)',
    'ambazari': 'Dharampeth Zone (Zone 2)',
    'ravi nagar': 'Dharampeth Zone (Zone 2)',
    'futala': 'Dharampeth Zone (Zone 2)',
    'seminary hills': 'Dharampeth Zone (Zone 2)',
    'hill top': 'Dharampeth Zone (Zone 2)',

    // Zone 3
    'hanuman nagar': 'Hanuman Nagar Zone (Zone 3)',
    'reshimbagh': 'Hanuman Nagar Zone (Zone 3)',
    'medical square': 'Hanuman Nagar Zone (Zone 3)',
    'medical college': 'Hanuman Nagar Zone (Zone 3)',
    'sakkardara': 'Hanuman Nagar Zone (Zone 3)',
    'ayodhya nagar': 'Hanuman Nagar Zone (Zone 3)',
    'chandan nagar': 'Hanuman Nagar Zone (Zone 3)',
    'omkar nagar': 'Hanuman Nagar Zone (Zone 3)',

    // Zone 4
    'dhantoli': 'Dhantoli Zone (Zone 4)',
    'sitabuldi': 'Dhantoli Zone (Zone 4)',
    'congress nagar': 'Dhantoli Zone (Zone 4)',
    'rahate colony': 'Dhantoli Zone (Zone 4)',
    'chhatrapati nagar': 'Dhantoli Zone (Zone 4)',
    'ajni': 'Dhantoli Zone (Zone 4)',
    'wardha road': 'Dhantoli Zone (Zone 4)',

    // Zone 5
    'nehru nagar': 'Nehru Nagar Zone (Zone 5)',
    'nandanvan': 'Nehru Nagar Zone (Zone 5)',
    'dighori': 'Nehru Nagar Zone (Zone 5)',
    'kharbi': 'Nehru Nagar Zone (Zone 5)',
    'hasanbagh': 'Nehru Nagar Zone (Zone 5)',
    'tajbagh': 'Nehru Nagar Zone (Zone 5)',
    'wathoda': 'Nehru Nagar Zone (Zone 5)',

    // Zone 6
    'gandhibagh': 'Gandhibagh Zone (Zone 6)',
    'mahal': 'Gandhibagh Zone (Zone 6)',
    'itwari': 'Gandhibagh Zone (Zone 6)',
    'hansapuri': 'Gandhibagh Zone (Zone 6)',
    'badkas chowk': 'Gandhibagh Zone (Zone 6)',
    'kotwali': 'Gandhibagh Zone (Zone 6)',
    'timki': 'Gandhibagh Zone (Zone 6)',

    // Zone 7
    'satranjipura': 'Satranjipura Zone (Zone 7)',
    'shanti nagar': 'Satranjipura Zone (Zone 7)',
    'mehdi bagh': 'Satranjipura Zone (Zone 7)',
    'mominpura': 'Satranjipura Zone (Zone 7)',
    'lalganj': 'Satranjipura Zone (Zone 7)',
    'bhandewadi': 'Satranjipura Zone (Zone 7)',

    // Zone 8
    'lakadganj': 'Lakadganj Zone (Zone 8)',
    'wardhaman nagar': 'Lakadganj Zone (Zone 8)',
    'kalamna': 'Lakadganj Zone (Zone 8)',
    'pardi': 'Lakadganj Zone (Zone 8)',
    'surya nagar': 'Lakadganj Zone (Zone 8)',
    'bharatwada': 'Lakadganj Zone (Zone 8)',

    // Zone 9
    'ashi nagar': 'Ashi Nagar Zone (Zone 9)',
    'kamal chowk': 'Ashi Nagar Zone (Zone 9)',
    'pachpaoli': 'Ashi Nagar Zone (Zone 9)',
    'vaishali nagar': 'Ashi Nagar Zone (Zone 9)',
    'yashodhara nagar': 'Ashi Nagar Zone (Zone 9)',
    'teka': 'Ashi Nagar Zone (Zone 9)',
    'indora': 'Ashi Nagar Zone (Zone 9)',
    'kapil nagar': 'Ashi Nagar Zone (Zone 9)',

    // Zone 10
    'mangalwari': 'Mangalwari Zone (Zone 10)',
    'sadar': 'Mangalwari Zone (Zone 10)',
    'jaripatka': 'Mangalwari Zone (Zone 10)',
    'katol road': 'Mangalwari Zone (Zone 10)',
    'gittikhadan': 'Mangalwari Zone (Zone 10)',
    'mankapur': 'Mangalwari Zone (Zone 10)',
    'friends colony': 'Mangalwari Zone (Zone 10)',
    'koradi road': 'Mangalwari Zone (Zone 10)',
    'gorewada': 'Mangalwari Zone (Zone 10)'
};

/**
 * Resolve Nagpur Municipal Zone for a given Lat/Lng and optional Address string
 */
export function resolveWardForLocation(lat, lng, addressText = '', nameProperty = 'NAME') {
    // 1. Text-based locality keyword matching (instant if address provided)
    if (addressText && typeof addressText === 'string') {
        const lowerAddr = addressText.toLowerCase();
        for (const [locality, zoneName] of Object.entries(LOCALITY_TO_ZONE)) {
            if (lowerAddr.includes(locality)) {
                return zoneName;
            }
        }
    }

    if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
        return 'Nagpur Central Zone';
    }

    const data = loadGeojson();
    if (!data || !data.features?.length) {
        return 'Nagpur Central Zone';
    }

    const pt = turf.point([lng, lat]);

    // 2. Point-in-Polygon check against official Nagpur zone polygons
    for (const feature of data.features) {
        const geom = feature.geometry;
        if (!geom || (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon')) continue;
        try {
            if (turf.booleanPointInPolygon(pt, feature)) {
                return feature.properties?.[nameProperty] ?? feature.properties?.NAME ?? 'Nagpur Central Zone';
            }
        } catch {
            continue;
        }
    }

    // 3. Nearest-Zone Center Fallback (if pin is near or on the boundary border)
    let minDistance = Infinity;
    let closestZoneName = 'Nagpur Central Zone';

    for (const feature of data.features) {
        const center = feature.properties?.CENTER;
        if (Array.isArray(center) && center.length === 2) {
            const centerPt = turf.point(center);
            const dist = turf.distance(pt, centerPt, { units: 'kilometers' });
            if (dist < minDistance) {
                minDistance = dist;
                closestZoneName = feature.properties?.[nameProperty] || feature.properties?.NAME;
            }
        }
    }

    // If within 25 km of Nagpur metropolitan area, assign closest NMC zone
    if (minDistance <= 25) {
        return closestZoneName;
    }

    return 'Nagpur Municipal Zone';
}
