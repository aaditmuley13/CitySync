import geopandas as gpd
from shapely.geometry import Point
import time

def load_ward_data(geojson_path):
    """
    Load the GeoJSON boundary data into a GeoDataFrame.
    This step might take a few seconds depending on the file size,
    so in a real backend, you'd load this once at startup and keep it in memory.
    """
    print(f"Loading boundary data from {geojson_path}...")
    start_time = time.time()
    # Read the GeoJSON file into a GeoPandas dataframe
    gdf = gpd.read_file(geojson_path)
    print(f"Loaded {len(gdf)} boundaries in {time.time() - start_time:.2f} seconds.")
    return gdf

def get_ward_for_location(lat, lng, gdf, name_column='NAME'):
    """
    Find which polygon (ward/village) contains the given (lat, lng) point.
    """
    # Note: Longitude (X) comes before Latitude (Y) in Shapely !
    point = Point(lng, lat)
    
    # Check which polygon contains the point
    # We use .contains() to find the matching row(s)
    match = gdf[gdf.geometry.contains(point)]
    
    if not match.empty:
        # Take the first match and return its name
        return match.iloc[0][name_column]
    else:
        return "Unknown Location"

if __name__ == "__main__":
    # Path to your geojson file
    geojson_file = "mh1.geojson"
    
    # 1. Load the data
    gdf = load_ward_data(geojson_file)
    
    # 2. Example 1: Let's test a coordinate that we know is in Maharashtra
    #    (e.g., somewhere in Nagpur/Gondia based on your file)
    test_lat, test_lng = 21.050, 80.120 # Adjust these to a known point in your dataset
    ward = get_ward_for_location(test_lat, test_lng, gdf, name_column='NAME')
    print(f"\nPoint ({test_lat}, {test_lng}) is resolved to Ward/Village: {ward}\n")
    
    # Example 2: Another point
    test_lat2, test_lng2 = 21.458, 80.200 # Adjust as needed
    ward2 = get_ward_for_location(test_lat2, test_lng2, gdf, name_column='NAME')
    print(f"Point ({test_lat2}, {test_lng2}) is resolved to Ward/Village: {ward2}\n")
