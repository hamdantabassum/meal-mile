import { distanceKm } from './geo.js';

export const isExpired = (donation, now = Date.now()) => new Date(donation.bestBefore).getTime() <= now;

// Matched to a family, but the food went bad before anyone picked it up.
export const isMissed = (donation, now) =>
  !!donation.requestId && ['posted', 'claimed'].includes(donation.status) && isExpired(donation, now);

// Open food requests for a donation, closest first. Medical requests are never matched with food.
export function rankRequests(donation, requests) {
  return requests
    .filter((r) => r.type === 'food' && r.status === 'open')
    .map((r) => ({ ...r, km: distanceKm(donation, r) }))
    .sort((a, b) => a.km - b.km || Math.abs(a.people - donation.servings) - Math.abs(b.people - donation.servings));
}
