/** @returns {number} shortest signed difference in degrees */
export function bearingDelta(target, actual) {
  return ((actual - target + 180) % 360) - 180;
}

export function bearingMatches(target, actual, tol = 2.5) {
  return Math.abs(bearingDelta(target, actual)) <= tol;
}