// Central Hyderabad — used to sort/filter results when nobody is logged in,
// location hasn't been granted, or someone declined it.
export const FALLBACK_LOCATION = { lat: 17.385, lng: 78.4867 }

// Great-circle distance between two lat/lng points, in kilometres.
export function distanceKm(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => v === undefined || v === null)) {
    return null
  }
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg) {
  return (deg * Math.PI) / 180
}

export function formatDistance(km) {
  if (km === null || km === undefined) return '— km'
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}
