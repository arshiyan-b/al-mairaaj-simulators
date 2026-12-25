// Picks a starting quality level from what the browser tells us about the
// device. SimCanvas then lowers resolution further if frames run slow.
let cached;

export function getQuality() {
  if (cached) return cached;
  const memory = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const low = memory <= 2 || cores <= 2 || (touch && (memory <= 4 || cores <= 4));
  cached = low
    ? { low: true, maxDpr: 1.25, segments: 32, texture: 512, shadows: false }
    : { low: false, maxDpr: 2, segments: 64, texture: 1024, shadows: true };
  return cached;
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
