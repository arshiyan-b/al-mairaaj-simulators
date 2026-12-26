// How each topology carries a message, with no graphics in it. A network is
// { kind, count, cut: Set of cable ids, off: Set of device numbers or "switch" }.
export const LETTERS = "ABCDEFGH".split("");
export const SPEED = 2.6; // scene units a second
const RADIUS = 2.75;
const Y = 0.06;

/** Where device `i` stands. */
export function place(kind, count, i) {
  if (kind === "bus") return [busX(count, i), 0, i % 2 ? 1.75 : -1.75];
  const a = -Math.PI / 2 + (i / count) * Math.PI * 2;
  return [Math.cos(a) * RADIUS * 1.12, 0, Math.sin(a) * RADIUS];
}
const busX = (count, i) => (i - (count - 1) / 2) * (6.2 / (count - 1));
const END = 3.75; // the terminators at the ends of the bus

/** Every cable: { id, a, b, points }. Points run from a to b. */
export function cables(kind, count) {
  const at = (i, y = Y) => { const [x, , z] = place(kind, count, i); return [x, y, z]; };
  const devices = Array.from({ length: count }, (_, i) => i);
  if (kind === "star") return devices.map((i) => ({ id: `s${i}`, a: i, b: "switch", points: [at(i), [0, Y, 0]] }));
  if (kind === "ring")
    return devices.map((i) => {
      const j = (i + 1) % count, p = at(i), q = at(j);
      const mid = [(p[0] + q[0]) / 2, Y, (p[2] + q[2]) / 2];
      const push = 1 + 0.55 / count;
      return { id: `r${i}`, a: i, b: j, points: [p, [mid[0] * push, Y, mid[2] * push], q] };
    });
  if (kind === "mesh")
    return devices.flatMap((i) => devices.slice(i + 1).map((j) => {
      const p = at(i), q = at(j), far = Math.hypot(p[0] - q[0], p[2] - q[2]);
      return { id: `m${i}-${j}`, a: i, b: j, points: [p, [(p[0] + q[0]) / 2, Y + far * 0.015, (p[2] + q[2]) / 2], q] };
    }));
  const xs = [-END, ...devices.map((i) => busX(count, i)), END];
  return [
    ...devices.map((i) => ({ id: `d${i}`, a: i, b: `tap${i}`, points: [at(i), [busX(count, i), Y, 0]] })),
    ...xs.slice(1).map((x, k) => ({ id: `b${k}`, a: `tap${k - 1}`, b: `tap${k}`, trunk: true, points: [[xs[k], Y, 0], [x, Y, 0]] })),
  ];
}

export function cableCount(kind, n) {
  return { bus: n + 1, ring: n, star: n, mesh: (n * (n - 1)) / 2 }[kind];
}

const measure = (points) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((c, k) => c - points[i][k])), 0);

/**
 * Works out everything that happens when these messages are sent together.
 * sends: [{ from, to }]. Returns
 *   hops:   { cable, back, t0, t1, stop, who } a message moving along a cable
 *           (`back`: from b to a; `stop`: how far it gets, 1 = all the way)
 *   events: { t, device, mark } what each device does
 *   ok, reason, used (cables), seen (devices the message reached)
 */
export function plan(net, sends) {
  const { kind, count, cut, off } = net;
  const list = cables(kind, count);
  const byId = Object.fromEntries(list.map((c) => [c.id, c]));
  const time = (id) => measure(byId[id].points) / SPEED;
  const hops = [], events = [], results = [];
  const go = (who, cable, back, t0) => {
    const broken = cut.has(cable);
    const t1 = t0 + time(cable) * (broken ? 0.42 : 1);
    hops.push({ who, cable, back, t0, t1, stop: broken ? 0.42 : 1 });
    return broken ? null : t1;
  };
  const mark = (t, device, what) => events.push({ t, device, mark: what });

  const send = ({ from, to }, who, start) => {
    const seen = new Set();
    const finish = (ok, reason = null) => { results.push({ ok, reason, seen: seen.size, used: new Set(hops.filter((h) => h.who === who).map((h) => h.cable)).size }); };
    mark(start, from, "send");
    if (off.has(from)) return finish(false, "sender");

    if (kind === "bus") {
      let t = go(who, `d${from}`, false, start);
      if (t === null) return finish(false, "drop");
      const broken = list.some((c) => c.trunk && cut.has(c.id));
      let got = false;
      const drop = (i, when) => {
        const arrive = go(who, `d${i}`, true, when);
        if (arrive === null || off.has(i)) return;
        seen.add(i);
        if (broken) return mark(arrive, i, "garbled");
        mark(arrive, i, i === to ? "got" : "ignore");
        if (i === to) got = true;
      };
      for (const step of [1, -1]) {
        let when = t;
        for (let i = from; ; i += step) {
          when = go(who, `b${step > 0 ? i + 1 : i}`, step < 0, when);
          const next = i + step;
          if (when === null || next < 0 || next >= count) break;
          drop(next, when);
        }
      }
      return finish(got, broken ? "trunk" : got ? null : off.has(to) ? "receiver" : "drop");
    }

    if (kind === "ring") {
      const whole = !off.size && !list.some((c) => cut.has(c.id));
      let t = start;
      for (let i = from; i !== to; i = (i + 1) % count) {
        t = go(who, `r${i}`, false, t);
        if (t === null) return finish(false, "ring");
        const next = (i + 1) % count;
        if (off.has(next)) return finish(false, "ringDevice");
        seen.add(next);
        mark(t, next, next === to ? (whole ? "got" : "garbled") : "pass");
        if (next !== to) t += 0.12;
      }
      // Without a complete loop nobody can take a turn, even if this
      // message happened to miss the break.
      return finish(whole, whole ? null : off.size ? "ringDevice" : "ring");
    }

    if (kind === "star") {
      let t = go(who, `s${from}`, false, start);
      if (t === null) return finish(false, "drop");
      if (off.has("switch")) return finish(false, "switch");
      t = go(who, `s${to}`, true, t + 0.15);
      if (t === null) return finish(false, "drop");
      if (off.has(to)) return finish(false, "receiver");
      seen.add(to);
      mark(t, to, "got");
      return finish(true);
    }

    // Mesh: the shortest way round whatever is broken.
    if (off.has(to)) { go(who, id(from, to), from > to, start); return finish(false, "receiver"); }
    const route = shortest(net, from, to);
    if (!route) { go(who, id(from, to), from > to, start); return finish(false, "mesh"); }
    let t = start;
    route.slice(1).forEach((next, k) => {
      const here = route[k];
      t = go(who, id(here, next), here > next, t);
      seen.add(next);
      mark(t, next, next === to ? "got" : "pass");
      t += 0.12;
    });
    finish(true, route.length > 2 ? "detour" : null);
  };

  const end = () => Math.max(0, ...hops.map((h) => h.t1), ...events.map((e) => e.t));
  sends.forEach((s, who) => send(s, who, kind === "ring" && who ? end() + 0.5 : 0));

  // Two signals on one shared cable run into each other.
  const [one, two] = sends;
  if (kind === "bus" && two && results.every((r) => r.reason !== "drop" && r.reason !== "sender")) {
    const enter = (i) => time(`d${i}`);
    const xa = busX(count, one.from), xb = busX(count, two.from);
    const t = (Math.abs(xb - xa) + SPEED * (enter(one.from) + enter(two.from))) / (2 * SPEED);
    const x = (xa + xb) / 2 + (Math.sign(xb - xa) * SPEED * (enter(two.from) - enter(one.from))) / 2;
    // Neither message survives, whoever had begun to receive it.
    const spoiled = Array.from({ length: count }, (_, i) => i).filter((i) => i !== one.from && i !== two.from).map((device) => ({ t, device, mark: "garbled" }));
    const kept = hops.filter((h) => h.t0 < t).map((h) => (h.t1 > t ? { ...h, stop: h.stop * ((t - h.t0) / (h.t1 - h.t0)), t1: t } : h));
    return { hops: kept, events: [...events.filter((e) => e.mark === "send"), ...spoiled], crash: { t, at: [x, Y, 0] }, end: t, ok: false, reason: "collision", results };
  }
  const bad = results.find((r) => !r.ok);
  return { hops, events, crash: null, end: end(), ok: !bad, reason: bad ? bad.reason : results[0].reason, results };
}

const id = (i, j) => `m${Math.min(i, j)}-${Math.max(i, j)}`;
function shortest({ count, cut, off }, from, to) {
  const queue = [[from]], done = new Set([from]);
  while (queue.length) {
    const route = queue.shift(), here = route[route.length - 1];
    if (here === to) return route;
    // The direct cable first, if it works.
    const next = Array.from({ length: count }, (_, i) => i).filter((i) => !done.has(i) && !off.has(i) && !cut.has(id(here, i)));
    if (next.includes(to)) return [...route, to];
    for (const i of next) { done.add(i); queue.push([...route, i]); }
  }
  return null;
}

/** How many pairs of devices can still reach each other. */
export function working(net) {
  let ok = 0, all = 0;
  for (let i = 0; i < net.count; i++)
    for (let j = i + 1; j < net.count; j++) {
      all++;
      if (plan(net, [{ from: i, to: j }]).ok && !net.off.has(i)) ok++;
    }
  return { ok, all };
}
