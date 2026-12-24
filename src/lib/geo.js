export const AREAS = {
  'Gulshan-e-Iqbal': [24.918, 67.097],
  'Gulistan-e-Johar': [24.921, 67.134],
  'North Nazimabad': [24.937, 67.042],
  'Nazimabad': [24.912, 67.032],
  'Naya Nazimabad': [24.983, 67.031],
  'Federal B Area': [24.932, 67.073],
  'Saddar': [24.856, 67.022],
  'Clifton': [24.814, 67.03],
  'DHA': [24.8, 67.065],
  'PECHS': [24.868, 67.064],
  'Korangi': [24.832, 67.131],
  'Landhi': [24.846, 67.196],
  'Malir': [24.894, 67.207],
  'Orangi Town': [24.95, 66.999],
  'Lyari': [24.871, 66.999],
  'New Karachi': [24.999, 67.064],
};

export function place(area) {
  const [lat, lng] = AREAS[area];
  return { area, lat, lng };
}

// Haversine distance in kilometres
export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
