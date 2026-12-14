const { test } = require('node:test');
const assert = require('node:assert/strict');
const { haversineDistance, validateLocationAccuracy, verifyLocation } = require('../src/services/locationService');

test('Haversine location check accepts classroom coordinates inside the configured radius', () => {
  const room = { latitude: 5.7612, longitude: -0.2195 };
  assert.equal(haversineDistance(room, room), 0);
  assert.deepEqual(verifyLocation(room, room, 35), {
    verified: true,
    distanceMeters: 0,
    radiusMeters: 35,
  });
});

test('Haversine location check rejects distant and malformed coordinates', () => {
  const room = { latitude: 5.7612, longitude: -0.2195 };
  assert.equal(verifyLocation({ latitude: 6, longitude: -0.2195 }, room, 35).verified, false);
  assert.throws(() => verifyLocation({ latitude: 100, longitude: 0 }, room, 35), /Valid latitude and longitude/);
});

test('Location validation rejects readings with unusably low accuracy', () => {
  assert.doesNotThrow(() => validateLocationAccuracy({ accuracyMeters: 25 }));
  assert.throws(() => validateLocationAccuracy({ accuracyMeters: 501 }), /accuracy is too low/i);
  assert.throws(() => validateLocationAccuracy({ accuracyMeters: -1 }), /Valid location accuracy/);
});
