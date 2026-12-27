// ---- Sorting and searching. Each algorithm is played once and every step is
// kept, so the page can go forwards, backwards or pause. A step's `at` says
// where each bar is: at[bar] = [place, row].

export function shuffled(n, random = Math.random) {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function run(kind, values, target) {
  const n = values.length, steps = [];
  let order = values.map((_, i) => i); // which bar is in each place
  let compared = 0, moved = 0;
  const down = {}; // bars lifted out while merging
  const keep = (text, extra = {}) => {
    const at = Array(n);
    order.forEach((bar, place) => (at[bar] = [place, 0]));
    Object.entries(down).forEach(([bar, place]) => (at[bar] = [place, 1]));
    steps.push({ at, text, compared, moved, look: [], done: [], ...extra });
  };
  const v = (place) => values[order[place]];
  const swap = (a, b) => { [order[a], order[b]] = [order[b], order[a]]; moved++; };
  const all = () => order.slice();

  if (kind === "bubble") {
    keep("Compare each pair of neighbours, from left to right. Swap them if they are the wrong way round.");
    let end = n - 1, swapped = true;
    while (swapped && end > 0) {
      swapped = false;
      const done = order.slice(end + 1);
      for (let i = 0; i < end; i++) {
        const look = [order[i], order[i + 1]], a = v(i), b = v(i + 1);
        compared++;
        keep(a > b ? `${a} is bigger than ${b}, so swap them.` : `${a} is smaller than ${b}, so leave them.`, { look, done });
        if (a > b) { swap(i, i + 1); swapped = true; keep(`Swapped ${a} and ${b}.`, { look, done }); }
      }
      end--;
      keep(swapped ? `End of this pass. ${v(end + 1)} is now in its final place.` : "No swaps in this pass, so the list is sorted.", { done: swapped ? order.slice(end + 1) : all() });
    }
    keep("The list is sorted.", { done: all() });
  }

  if (kind === "insertion") {
    keep("Treat the first item as a sorted list. Take each next item and slide it back to where it belongs.", { done: [order[0]] });
    for (let i = 1; i < n; i++) {
      const item = order[i], x = values[item];
      keep(`Take ${x}. Everything to its left is already in order.`, { look: [item], done: order.slice(0, i) });
      let j = i;
      while (j > 0) {
        compared++;
        const y = v(j - 1), look = [item, order[j - 1]];
        if (y <= x) { keep(`${y} is smaller than ${x}, so ${x} stays here.`, { look, done: order.slice(0, i + 1) }); break; }
        swap(j - 1, j); j--;
        keep(`${y} is bigger than ${x}, so ${y} moves one place right.`, { look, done: order.slice(0, i + 1) });
      }
    }
    keep("The list is sorted.", { done: all() });
  }

  if (kind === "merge") {
    keep("Split the list in half again and again until each part has one item. Then merge the parts back in order.");
    const sort = (lo, hi) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      sort(lo, mid); sort(mid + 1, hi);
      const part = order.slice(lo, hi + 1);
      const show = (list) => list.map((b) => values[b]).join(", ");
      keep(`Merge ${show(order.slice(lo, mid + 1))} with ${show(order.slice(mid + 1, hi + 1))}.`, { range: [lo, hi], look: part });
      let a = lo, b = mid + 1; const out = [];
      while (a <= mid || b <= hi) {
        let pick, text;
        if (a <= mid && b <= hi) {
          compared++;
          pick = v(a) <= v(b) ? order[a++] : order[b++];
          text = `Compare the first item in each part. ${values[pick]} is smaller, so it goes next.`;
        } else { pick = a <= mid ? order[a++] : order[b++]; text = `One part is empty, so ${values[pick]} goes next.`; }
        down[pick] = lo + out.length; out.push(pick); moved++;
        keep(text, { range: [lo, hi], look: [pick] });
      }
      out.forEach((bar, i) => { order[lo + i] = bar; delete down[bar]; });
      keep(`${show(out)} ${out.length > 1 ? "are" : "is"} now in order.`, { range: [lo, hi] });
    };
    sort(0, n - 1);
    keep("The list is sorted.", { done: all() });
  }

  if (kind === "linear") {
    keep(`Look for ${target}. Start at the first item and check each one in turn.`);
    let i = 0;
    for (; i < n; i++) {
      compared++;
      const out = order.slice(0, i);
      if (v(i) === target) { keep(`Found ${target} in place ${i + 1}.`, { done: [order[i]], out }); break; }
      keep(`${v(i)} is not ${target}. Move to the next one.`, { look: [order[i]], out });
    }
    if (i === n) keep(`Every item has been checked. ${target} is not in the list.`, { out: all() });
  }

  if (kind === "binary") {
    let lo = 0, hi = n - 1, found = false;
    const out = () => order.filter((_, i) => i < lo || i > hi);
    keep(`Look for ${target}. The list must already be in order. Check the middle item first.`);
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, m = v(mid);
      compared++;
      if (m === target) { keep(`Found ${target} in place ${mid + 1}.`, { done: [order[mid]], out: out() }); found = true; break; }
      keep(`The middle item is ${m}. ${target} is ${target > m ? "bigger" : "smaller"}, so ignore the ${target > m ? "left" : "right"} part.`, { look: [order[mid]], out: out() });
      if (target > m) lo = mid + 1; else hi = mid - 1;
    }
    if (!found) keep(`Nothing is left to check. ${target} is not in the list.`, { out: all() });
  }
  return steps;
}

// ---- Binary. Bits are lists of 0 and 1, largest place value first.
export const toBits = (n, size = 8) => Array.from({ length: size }, (_, i) => (n >> (size - 1 - i)) & 1);
export const fromBits = (bits) => bits.reduce((s, b) => s * 2 + b, 0);
export const signed = (bits) => fromBits(bits) - (bits[0] ? 2 ** bits.length : 0);
export const hex = (bits) => fromBits(bits).toString(16).toUpperCase().padStart(Math.ceil(bits.length / 4), "0");
export function addBits(a, b) {
  const sum = Array(a.length).fill(0), carry = Array(a.length + 1).fill(0); // carry[i] goes into column i - 1
  for (let i = a.length - 1; i >= 0; i--) { const t = a[i] + b[i] + carry[i + 1]; sum[i] = t & 1; carry[i] = t >> 1; }
  return { sum, carry, overflow: carry[0] === 1 };
}

// ---- Packet switching: a small network.
export const NODES = { S: [-3.7, 0], A: [-1.9, -1.2], B: [-1.9, 1.2], C: [0, -1.7], D: [0, 0], E: [0, 1.7], F: [1.9, -1.2], G: [1.9, 1.2], R: [3.7, 0] };
export const LINKS = ["SA", "SB", "AC", "AD", "BD", "BE", "CF", "DF", "DG", "EG", "FR", "GR"];
const near = (n) => LINKS.filter((l) => l.includes(n)).map((l) => l.replace(n, ""));
export function routes(broken = [], from = "S", path = [from]) {
  if (from === "R") return [path];
  return near(from).filter((n) => !path.includes(n) && !broken.includes(n) && NODES[n][0] >= NODES[from][0]).flatMap((n) => routes(broken, n, [...path, n]));
}
export const split = (text, size = 4) => Array.from({ length: Math.ceil(text.length / size) }, (_, i) => text.slice(i * size, i * size + size));
