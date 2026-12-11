// Seeded randomness so a world (and a whole game) can be replayed from a seed.
export function hashString(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

// mulberry32; the state is a plain number so it survives a save/load.
export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    next,
    int: (n) => Math.floor(next() * n),
    die: (n = 6) => 1 + Math.floor(next() * n),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    state: () => a >>> 0,
  };
  return rng;
}

export function randomSeed() {
  const words = ['ash', 'amber', 'iron', 'moon', 'salt', 'thorn', 'ember', 'frost', 'gale', 'stone', 'raven', 'tide', 'vale', 'dusk', 'oak'];
  const r = makeRng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  return `${r.pick(words)}-${r.pick(words)}-${r.int(1000)}`;
}
