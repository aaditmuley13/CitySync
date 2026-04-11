const fs = require('fs');
const turf = require('@turf/turf');

function loadWardData(geojsonPath) {
    console.log(`Loading boundary data from ${geojsonPath}...`);
    console.time('LoadTime');

    // Read and parse the GeoJSON file into memory
    // In a real Express app, do this once when server starts!
    const rawData = fs.readFileSync(geojsonPath, 'utf8');
    const geojsonData = JSON.parse(rawData);

    console.timeEnd('LoadTime');
    console.log(`Loaded ${geojsonData.features.length} boundaries.`);
    return geojsonData;
}

function getWardForLocation(lat, lng, geojsonData, nameProperty = 'NAME') {
    // Note: Turf expects coordinates as [Longitude, Latitude]
    const pt = turf.point([lng, lat]);

    // Iterate through all the polygons to check which one contains our point
    for (const feature of geojsonData.features) {
        // We only check Polygon and MultiPolygon geometries
        if (feature.geometry && (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon')) {
            if (turf.booleanPointInPolygon(pt, feature)) {
                return feature.properties[nameProperty];
            }
        }
    }

    return "Unknown Location";
}

// Example usage
if (require.main === module) {
    const geojsonFile = 'mh1.geojson'; // Your ward/village boundaries

    // 1. Load data
    const wardData = loadWardData(geojsonFile);

    // 2. Test Point 1 (Should be somewhere in Maharashtra based on the dataset)
    const testLat = 20.8256231;
    const testLng = 78.6131455;

    console.time('SearchTime1');
    const ward = getWardForLocation(testLat, testLng, wardData, 'NAME');
    console.timeEnd('SearchTime1');
    console.log(`Point (${testLat}, ${testLng}) is resolved to Ward/Village: ${ward}\n`);

    // 3. Test Point 2
    const testLat2 = 21.17970;
    const testLng2 = 79.06049;
    console.time('SearchTime2');
    const ward2 = getWardForLocation(testLat2, testLng2, wardData, 'NAME');
    console.timeEnd('SearchTime2');
    console.log(`Point (${testLat2}, ${testLng2}) is resolved to Ward/Village: ${ward2}\n`);
}
