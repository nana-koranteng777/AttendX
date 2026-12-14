const EARTH_RADIUS_METERS = 6371000;

function validateCoordinates(coordinates) {
  const latitude = Number(coordinates?.latitude);
  const longitude = Number(coordinates?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new Error('Valid latitude and longitude are required');
  }
  return { latitude, longitude };
}

function validateLocationAccuracy(coordinates) {
  if (coordinates?.accuracyMeters === undefined || coordinates.accuracyMeters === null || coordinates.accuracyMeters === '') {
    return;
  }
  const accuracyMeters = Number(coordinates.accuracyMeters);
  if (!Number.isFinite(accuracyMeters) || accuracyMeters < 0) {
    throw new Error('Valid location accuracy is required');
  }
  if (accuracyMeters > 500) {
    throw new Error('Location accuracy is too low. Move outdoors or enable device location and try again');
  }
}

function haversineDistance(first, second) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(second.latitude - first.latitude);
  const longitudeDelta = toRadians(second.longitude - first.longitude);
  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);
  const value = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function verifyLocation(coordinates, classroom, radiusMeters) {
  validateLocationAccuracy(coordinates);
  const { latitude, longitude } = validateCoordinates(coordinates);
  const distanceMeters = haversineDistance(
    { latitude, longitude },
    classroom,
  );
  return {
    verified: distanceMeters <= radiusMeters,
    distanceMeters: Math.round(distanceMeters),
    radiusMeters,
  };
}

module.exports = { haversineDistance, validateCoordinates, validateLocationAccuracy, verifyLocation };
