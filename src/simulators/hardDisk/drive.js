// The working of the drive, with no graphics in it. One turn of the platter
// takes TURN seconds on screen; every time shown to the student is scaled
// from that to what it would be at the chosen speed.
export const TRACKS = 8;
export const SECTORS = 12;
export const TURN = 3;
export const R_OUT = 1.52;
export const R_IN = 0.62;
export const CENTRE = [-0.75, 0]; // x, z
export const PIVOT = [1.55, 0.55];
export const ARM = 2.0;
const PARKED = 1.86;
const TAU = Math.PI * 2;
const mod = (a) => ((a % TAU) + TAU) % TAU;

export const trackRadius = (t) => R_OUT - ((t + 0.5) / TRACKS) * (R_OUT - R_IN);

// Turn of the arm (about y) that puts the head at radius r on the platter.
const toCentre = Math.atan2(-(CENTRE[1] - PIVOT[1]), CENTRE[0] - PIVOT[0]);
const span = Math.hypot(CENTRE[0] - PIVOT[0], CENTRE[1] - PIVOT[1]);
export const armAngle = (r) => toCentre - Math.acos((span ** 2 + ARM ** 2 - r ** 2) / (2 * span * ARM));
export function headAngle(r) {
  const a = armAngle(r);
  const x = PIVOT[0] + Math.cos(a) * ARM - CENTRE[0], z = PIVOT[1] - Math.sin(a) * ARM - CENTRE[1];
  return Math.atan2(-z, x);
}

export const turnMs = (rpm) => 60000 / rpm;
// Typical desktop figures: about 2 ms to a neighbouring track, 9 ms right across.
export const seekMs = (tracks) => (tracks === 0 ? 0 : 1.5 + 7.5 * Math.sqrt(tracks / (TRACKS - 1)));

export function createDrive() {
  return { phi: 0, r: PARKED, track: null, spin: 0, rpm: 7200, phase: "parked", queue: [], done: [], target: null, times: { seek: 0, wait: 0, transfer: 0 }, from: PARKED, t: 0, length: 0 };
}

/** Read or write these sectors, in order: [{ track, sector }]. */
export function request(d, places) {
  Object.assign(d, { queue: places.slice(1), done: [], times: { seek: 0, wait: 0, transfer: 0 } });
  begin(d, places[0]);
}

export function park(d) {
  Object.assign(d, { queue: [], done: [], target: null, phase: "parking", from: d.r, t: 0, length: 1, track: null });
}

function begin(d, place, continuing = false) {
  d.target = place;
  d.from = d.r;
  d.t = 0;
  const across = d.track === null ? TRACKS - 1 : Math.abs(place.track - d.track);
  d.length = (seekMs(across) / turnMs(d.rpm)) * TURN;
  d.phase = across ? "seek" : "wait";

  // The next sector along is already arriving as the last one ends.
  if (continuing && !across) {
    const missed = TAU - angleToGo(d, place.sector);
    if (missed < 0.12) {
      d.phase = "transfer";
      d.t = (missed / TAU) * TURN;
    }
  }
}

// How far the platter must still turn before the start of the sector arrives.
// Sectors are numbered so that the next number is the next to pass the head.
export function angleToGo(d, sector) {
  const w = TAU / SECTORS;
  const under = headAngle(trackRadius(d.target.track)) - d.phi;
  return mod(under - (SECTORS - sector) * w);
}

export function advance(d, dt) {
  d.spin = Math.min(1, d.spin + dt / 1.2);
  const real = (dt * turnMs(d.rpm)) / TURN;
  const turn = (d.spin * TAU * dt) / TURN;

  if (d.phase === "wait") {
    const left = angleToGo(d, d.target.sector);
    // A hair past the start means it has just arrived, not a full turn to go.
    if (left <= turn || left > TAU - 1e-3) {
      d.phase = "transfer";
      d.t = 0;
    } else d.times.wait += real;
  }
  d.phi = mod(d.phi + turn);

  if (d.phase === "seek" || d.phase === "parking") {
    d.t += dt;
    const e = Math.min(1, d.t / d.length);
    const s = e * e * (3 - 2 * e);
    d.r = d.from + ((d.phase === "seek" ? trackRadius(d.target.track) : PARKED) - d.from) * s;
    if (d.phase === "seek") d.times.seek += real;
    if (e >= 1) {
      if (d.phase === "seek") d.track = d.target.track;
      d.phase = d.phase === "seek" ? "wait" : "parked";
    }
  } else if (d.phase === "transfer") {
    d.t += dt;
    d.times.transfer += real;
    if (d.t >= TURN / SECTORS) {
      d.done.push(d.target);
      const next = d.queue.shift();
      if (next) begin(d, next, true);
      else d.phase = "done";
    }
  }
}

// The same six-sector file, stored two ways.
export const TIDY_FILE = [2, 3, 4, 5, 6, 7].map((sector) => ({ track: 3, sector }));
export const SCATTERED_FILE = [[1, 3], [6, 9], [2, 0], [7, 5], [0, 8], [5, 2]].map(([track, sector]) => ({ track, sector }));
