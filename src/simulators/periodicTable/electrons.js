// Ground-state electron configurations: filled in Madelung (n + l) order,
// with the known exceptions listed explicitly.
const ORDER = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s", "4f", "5d", "6p", "7s", "5f", "6d", "7p"];
const CAPACITY = { s: 2, p: 6, d: 10, f: 14 };
const NOBLE = [[86, "Rn"], [54, "Xe"], [36, "Kr"], [18, "Ar"], [10, "Ne"], [2, "He"]];

const EXCEPTIONS = {
  24: { "4s": 1, "3d": 5 }, 29: { "4s": 1, "3d": 10 },
  41: { "5s": 1, "4d": 4 }, 42: { "5s": 1, "4d": 5 }, 44: { "5s": 1, "4d": 7 }, 45: { "5s": 1, "4d": 8 }, 46: { "5s": 0, "4d": 10 }, 47: { "5s": 1, "4d": 10 },
  57: { "4f": 0, "5d": 1 }, 58: { "4f": 1, "5d": 1 }, 64: { "4f": 7, "5d": 1 }, 78: { "6s": 1, "5d": 9 }, 79: { "6s": 1, "5d": 10 },
  89: { "5f": 0, "6d": 1 }, 90: { "5f": 0, "6d": 2 }, 91: { "5f": 2, "6d": 1 }, 92: { "5f": 3, "6d": 1 }, 93: { "5f": 4, "6d": 1 }, 96: { "5f": 7, "6d": 1 },
  103: { "5f": 14, "6d": 0, "7p": 1 },
};

function subshells(z) {
  const out = {};
  let left = z;
  for (const s of ORDER) {
    if (left <= 0) break;
    out[s] = Math.min(left, CAPACITY[s[1]]);
    left -= out[s];
  }
  return { ...out, ...EXCEPTIONS[z] };
}

export function shells(z) {
  const out = [];
  Object.entries(subshells(z)).forEach(([s, n]) => {
    const k = +s[0] - 1;
    out[k] = (out[k] || 0) + n;
  });
  while (out.length && !out[out.length - 1]) out.pop();
  return Array.from(out, (n) => n || 0);
}

// [["1s", 2], …], with the noble-gas core pulled out as `core`.
export function configuration(z) {
  const all = subshells(z);
  const core = NOBLE.find(([n]) => n < z);
  const inner = core ? subshells(core[0]) : {};
  const outer = Object.entries(all)
    .filter(([s, n]) => n > 0 && !inner[s])
    .sort(([a], [b]) => +a[0] - +b[0] || "spdf".indexOf(a[1]) - "spdf".indexOf(b[1]));
  return { core: core?.[1], outer };
}

export function block({ num, group, period }) {
  if (num === 2) return "s";
  if (period > 7) return group === 17 ? "d" : "f"; // Lu and Lr sit in the d-block
  return group <= 2 ? "s" : group <= 12 ? "d" : "p";
}
