// Thin-lens optics. Distances in cm, measured from the lens. The object
// stands on the principal axis at x = -u. A converging lens has f > 0.
export const SCALE = 0.1; // scene units per cm
export const APERTURE = 10; // lens radius, cm
export const OBJECT = 4; // object height, cm
export const FAR = 75; // how far rays are drawn, cm

export function imageOf(u, f) {
  if (Math.abs(u - f) < 0.01) return null; // rays leave parallel
  const v = (u * f) / (u - f); // positive: real, on the far side
  const m = v / u; // linear magnification (size only)
  return { v, m: Math.abs(m), real: v > 0, inverted: v > 0, height: v > 0 ? -OBJECT * Math.abs(m) : OBJECT * Math.abs(m) };
}

// Where a ray leaving the object's tip and meeting the lens at height y goes:
// its gradient after the lens, from the thin-lens deflection y / f.
export const slopeAfter = (u, f, y, from = OBJECT) => (y - from) / u - y / f;

// The three construction rays of an exam ray diagram, by the height at
// which each meets the lens. A ray that would miss the lens is left out.
export function constructionRays(u, f) {
  const rays = [
    { id: "parallel", y: OBJECT },
    { id: "centre", y: 0 },
  ];
  const y = f > 0 ? (-OBJECT * f) / (u - f) : (OBJECT * -f) / (u - f);
  if (Math.abs(u - f) > 0.01 && Math.abs(y) <= APERTURE) rays.push({ id: "focus", y });
  return rays;
}

export function describe(u, f) {
  const image = imageOf(u, f);
  if (!image) return { kind: "No image", detail: "The rays leave parallel, so they never meet." };
  const size = Math.abs(image.m - 1) < 0.02 ? "same size" : image.m > 1 ? "enlarged" : "diminished";
  return { kind: image.real ? "Real" : "Virtual", way: image.inverted ? "inverted" : "upright", size, image };
}
