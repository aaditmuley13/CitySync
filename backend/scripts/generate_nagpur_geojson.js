import fs from 'fs';
import * as turf from '@turf/turf';

// 10 Official Nagpur Municipal Corporation (NMC) Zones
const zones = [
  {
    id: 1,
    name: 'Laxmi Nagar Zone (Zone 1)',
    zone_no: 1,
    center: [79.055, 21.110], // [lng, lat]
    localities: ['Laxmi Nagar', 'Pratap Nagar', 'Trimurti Nagar', 'Bajaj Nagar', 'Deo Nagar', 'Khamla', 'Tatya Tope Nagar', 'Somalwada', 'Jaiprakash Nagar', 'Sneha Nagar'],
    hq: 'Laxmi Nagar Ward Office, Water Tank, Laxmi Nagar'
  },
  {
    id: 2,
    name: 'Dharampeth Zone (Zone 2)',
    zone_no: 2,
    center: [79.058, 21.148],
    localities: ['Dharampeth', 'Ramdaspeth', 'Civil Lines', 'Shivaji Nagar', 'Gokulpeth', 'Ambazari', 'Ravi Nagar', 'Futala', 'Seminary Hills', 'Hill Top'],
    hq: 'Dharampeth Zone Office, Near Gokulpeth Market'
  },
  {
    id: 3,
    name: 'Hanuman Nagar Zone (Zone 3)',
    zone_no: 3,
    center: [79.105, 21.118],
    localities: ['Hanuman Nagar', 'Reshimbagh', 'Medical Square', 'Sakkardara', 'Ayodhya Nagar', 'Chandan Nagar', 'Sanjay Nagar', 'Subhash Nagar', 'Omkar Nagar'],
    hq: 'Hanuman Nagar Zone Office, Medical Road, Reshimbagh'
  },
  {
    id: 4,
    name: 'Dhantoli Zone (Zone 4)',
    zone_no: 4,
    center: [79.083, 21.132],
    localities: ['Dhantoli', 'Congress Nagar', 'Sitabuldi', 'Rahate Colony', 'Chhatrapati Nagar', 'Ujjwal Nagar', 'Wardha Road', 'Ajni', 'Vivekanand Nagar'],
    hq: 'Dhantoli Zone Office, Near Mehadia Square, Dhantoli'
  },
  {
    id: 5,
    name: 'Nehru Nagar Zone (Zone 5)',
    zone_no: 5,
    center: [79.138, 21.125],
    localities: ['Nehru Nagar', 'Nandanvan', 'Dighori', 'Kharbi', 'Hasanbagh', 'Tajbagh', 'Shrikrishna Nagar', 'Bhande Plot', 'Wathoda'],
    hq: 'Nehru Nagar Zone Office, Nandanvan Main Road'
  },
  {
    id: 6,
    name: 'Gandhibagh Zone (Zone 6)',
    zone_no: 6,
    center: [79.108, 21.149],
    localities: ['Gandhibagh', 'Mahal', 'Itwari', 'Hansapuri', 'Badkas Chowk', 'Maskasath', 'Kalyaneshwar', 'Kotwali', 'Timki', 'Chitar Oli'],
    hq: 'Gandhibagh Zone Office, Near Gandhisagar Lake'
  },
  {
    id: 7,
    name: 'Satranjipura Zone (Zone 7)',
    zone_no: 7,
    center: [79.118, 21.168],
    localities: ['Satranjipura', 'Shanti Nagar', 'Mehdi Bagh', 'Itwari Rly Stn', 'Nal Saheb Chowk', 'Mominpura', 'Lalganj', 'Bhandewadi'],
    hq: 'Satranjipura Zone Office, Shanti Nagar Road'
  },
  {
    id: 8,
    name: 'Lakadganj Zone (Zone 8)',
    zone_no: 8,
    center: [79.148, 21.155],
    localities: ['Lakadganj', 'Wardhaman Nagar', 'Kalamna', 'Pardi', 'Surya Nagar', 'Bharatwada', 'Ghar Sansar', 'Bhavani Nagar'],
    hq: 'Lakadganj Zone Office, Central Avenue Road, Wardhaman Nagar'
  },
  {
    id: 9,
    name: 'Ashi Nagar Zone (Zone 9)',
    zone_no: 9,
    center: [79.115, 21.192],
    localities: ['Ashi Nagar', 'Kamal Chowk', 'Pachpaoli', 'Vaishali Nagar', 'Yashodhara Nagar', 'Teka', 'Indora', 'Misal Layout', 'Toli', 'Kapil Nagar'],
    hq: 'Ashi Nagar Zone Office, Near Kamal Talkies Chowk'
  },
  {
    id: 10,
    name: 'Mangalwari Zone (Zone 10)',
    zone_no: 10,
    center: [79.072, 21.182],
    localities: ['Mangalwari', 'Sadar', 'Jaripatka', 'Katol Road', 'Gittikhadan', 'Mankapur', 'Friends Colony', 'Chaoni', 'Borgaon', 'Gorewada'],
    hq: 'Mangalwari Zone Office, Near Poonam Chambers, Chhindwara Road'
  }
];

// Nagpur Bounding Box [min_lon, min_lat, max_lon, max_lat]
const bbox = [79.00, 21.06, 79.20, 21.24];

// Build Voronoi polygon collection using Turf
const featurePoints = turf.featureCollection(
  zones.map(z => turf.point(z.center, { ...z }))
);

const voronoiPolygons = turf.voronoi(featurePoints, { bbox });

// Map properties back onto the voronoi polygons
const finalFeatures = voronoiPolygons.features.map((poly, index) => {
  let matchingZone = zones[index];
  for (const z of zones) {
    const pt = turf.point(z.center);
    if (turf.booleanPointInPolygon(pt, poly)) {
      matchingZone = z;
      break;
    }
  }

  return {
    type: 'Feature',
    geometry: poly.geometry,
    properties: {
      NAME: matchingZone.name,
      ZONE_NO: matchingZone.zone_no,
      DISTRICT: 'Nagpur',
      CITY: 'Nagpur',
      STATE: 'Maharashtra',
      CENTER: matchingZone.center,
      LOCALITIES: matchingZone.localities,
      HQ: matchingZone.hq
    }
  };
});

const nagpurGeoJSON = {
  type: 'FeatureCollection',
  name: 'Nagpur_Municipal_Corporation_Zones',
  crs: {
    type: 'name',
    properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' }
  },
  features: finalFeatures
};

const outputPath = 'data/nagpur_zones.geojson';
fs.writeFileSync(outputPath, JSON.stringify(nagpurGeoJSON, null, 2), 'utf8');

// Also write to root for convenience
fs.writeFileSync('../nagpur_zones.geojson', JSON.stringify(nagpurGeoJSON, null, 2), 'utf8');

console.log(`Successfully created nagpur_zones.geojson with ${finalFeatures.length} zones!`);
