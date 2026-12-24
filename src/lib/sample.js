import { place } from './geo.js';

// Made-up data so every demo dashboard has something to show.
export function sampleData() {
  const at = (hours) => {
    const d = new Date(Date.now() + hours * 36e5);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };
  const donation = (food, servings, area, status, volunteerId, requestId, age) => ({
    donorId: 'demo-donor', donorName: 'Demo Donor', food, servings, address: 'Sample hall', ...place(area),
    pickupAt: at(1), bestBefore: at(8), status, volunteerId, requestId, createdAt: Date.now() - age,
  });
  const request = (familyId, type, people, area, status, donationId, age) => ({
    familyId, type, people, ...place(area), status, donationId, createdAt: Date.now() - age,
  });
  const contact = (name, details = '') => ({ name, phone: '0000-0000000', address: 'Sample street 1', details });

  return {
    'donations/d1': donation('Chicken biryani', 25, 'Gulshan-e-Iqbal', 'posted', null, null, 1),
    'donations/d2': donation('Daal chawal', 10, 'North Nazimabad', 'claimed', 'demo-volunteer', 'r2', 2),
    'donations/d3': donation('Roti and qorma', 15, 'PECHS', 'delivered', 'demo-volunteer', 'r3', 3),
    'requests/r1': request('sample-family-1', 'food', 6, 'Gulistan-e-Johar', 'open', null, 1),
    'requests/r1/private/contact': contact('Sample Family A'),
    'requests/r2': request('demo-family', 'food', 5, 'Nazimabad', 'matched', 'd2', 2),
    'requests/r2/private/contact': contact('Sample Family B'),
    'requests/r3': request('demo-family', 'food', 8, 'Saddar', 'matched', 'd3', 3),
    'requests/r3/private/contact': contact('Sample Family B'),
    'requests/r4': request('sample-family-2', 'medical', 3, 'Malir', 'open', null, 4),
    'requests/r4/private/contact': contact('Sample Family C', 'Needs medicine for a fever.'),
  };
}
