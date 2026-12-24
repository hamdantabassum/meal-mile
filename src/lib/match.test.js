import test from 'node:test';
import assert from 'node:assert/strict';
import { place, distanceKm } from './geo.js';
import { rankRequests, isExpired, isMissed } from './match.js';

const donation = { ...place('Gulshan-e-Iqbal'), servings: 20 };
const req = (id, area, extra) => ({ id, ...place(area), type: 'food', status: 'open', people: 5, ...extra });

test('distance is zero for same place and sensible across the city', () => {
  assert.equal(distanceKm(donation, donation), 0);
  const km = distanceKm(donation, place('Clifton'));
  assert.ok(km > 10 && km < 16, String(km));
});

test('closest open food request comes first', () => {
  const list = rankRequests(donation, [req('far', 'Clifton'), req('near', 'Gulistan-e-Johar')]);
  assert.deepEqual(list.map((r) => r.id), ['near', 'far']);
});

test('medical and already matched requests are left out', () => {
  const list = rankRequests(donation, [
    req('med', 'Gulshan-e-Iqbal', { type: 'medical' }),
    req('done', 'Gulshan-e-Iqbal', { status: 'matched' }),
  ]);
  assert.equal(list.length, 0);
});

test('expired food is detected', () => {
  assert.ok(isExpired({ bestBefore: '2000-01-01T00:00' }));
  assert.ok(!isExpired({ bestBefore: '2999-01-01T00:00' }));
});

test('a matched donation that expired before pickup is missed', () => {
  const old = { bestBefore: '2000-01-01T00:00', requestId: 'r1', status: 'posted' };
  assert.ok(isMissed(old));
  assert.ok(isMissed({ ...old, status: 'claimed' }));
  assert.ok(!isMissed({ ...old, status: 'picked_up' }));
  assert.ok(!isMissed({ ...old, requestId: null }));
  assert.ok(!isMissed({ ...old, bestBefore: '2999-01-01T00:00' }));
});
