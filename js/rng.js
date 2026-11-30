// Seeded PRNG (mulberry32) with QA audit log (Sec 4.2 & 12)

const seedLog = [];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(label, seedInput, opts = {}) {
  const seed = typeof seedInput === 'number'
    ? (seedInput >>> 0)
    : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  seedLog.push({
    label,
    seed,
    curated: !!opts.curated,
    time: new Date().toISOString()
  });
  if (seedLog.length > 60) seedLog.shift();
  const rand = mulberry32(seed);
  return {
    seed,
    next: rand,
    int(min, max) {
      return Math.floor(rand() * (max - min + 1)) + min;
    },
    pick(arr) {
      return arr[Math.floor(rand() * arr.length)];
    },
    shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
    chance(p) {
      return rand() < p;
    }
  };
}

export function getSeedLog() {
  return [...seedLog];
}
