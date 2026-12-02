/** @param {number} t 0..1 */
export function easeLinear(t) {
  return t;
}

/** @param {number} t 0..1 */
export function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/** @param {'linear' | 'easeInOutSine'} name */
export function getEasing(name) {
  if (name === "easeInOutSine") return easeInOutSine;
  return easeLinear;
}

/**
 * Sample a keyframed track at normalized time t in [0,1] (looping: t=1 equals t=0).
 * @param {{ t: number, v: number }[]} keyframes sorted by t in [0,1]
 * @param {number} t
 * @param {(n: number) => number} ease
 */
export function sampleKeyframes(keyframes, t, ease = easeLinear) {
  if (!keyframes.length) return 0;
  if (keyframes.length === 1) return keyframes[0].v;
  const tl = Math.min(0.999999, Math.max(0, t));
  let i = 0;
  while (i < keyframes.length - 1 && keyframes[i + 1].t <= tl) i++;
  const a = keyframes[i];
  const b = keyframes[Math.min(i + 1, keyframes.length - 1)];
  if (a.t === b.t) return a.v;
  const local = (tl - a.t) / (b.t - a.t);
  const e = ease(local);
  return a.v + (b.v - a.v) * e;
}