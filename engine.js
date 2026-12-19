// ---------- 2. Fuzzy sets ----------
const SETS = {
  ratio:   { Low: [0,0,40,80], "Near ETL": [50,90,110,150], High: [110,160,250,250] },
  damage:  { Light: [0,0,5,15], Moderate: [8,20,20,35], Severe: [25,45,100,100] },
  weather: { Unfavourable: [0,0,20,45], Moderate: [25,50,50,75], Favourable: [55,80,100,100] },
  action:  { Monitor: [0,0,10,30], "Non-chemical": [20,40,40,60], Spray: [50,68,68,85], Urgent: [75,90,100,100] }
};
const LEVELS = Object.keys(SETS.action);

// ---------- 3. Rule base (3 x 3 x 3 = 27 rules) ----------
const BASE = [[0,1,1], [1,2,2], [2,3,3]];   // rows: pest level, columns: damage
const CAP  = [1, 2, 3];                     // no spray while pest level is low
const RULES = [];
Object.keys(SETS.ratio).forEach((r, i) =>
  Object.keys(SETS.damage).forEach((d, j) =>
    Object.keys(SETS.weather).forEach((w, k) =>
      RULES.push({ r, d, w, out: LEVELS[Math.min(CAP[i], Math.max(0, BASE[i][j] + k - 1))] }))));

// ---------- 4. Mamdani inference + centroid ----------
function infer(ratio, damage, weather) {
  const R = fuzzify(ratio, SETS.ratio), D = fuzzify(damage, SETS.damage), W = fuzzify(weather, SETS.weather);
  const fired = RULES.map(x => ({ ...x, s: Math.min(R[x.r], D[x.d], W[x.w]) }))
                     .filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  const strength = {};
  fired.forEach(x => strength[x.out] = Math.max(strength[x.out] || 0, x.s));
  let num = 0, den = 0;
  const shape = [];
  for (let x = 0; x <= 100; x++) {
    let mu = 0;
    for (const k in strength) mu = Math.max(mu, Math.min(strength[k], trap(x, SETS.action[k])));
    shape.push(mu); num += x * mu; den += mu;
  }
  return { score: den ? num / den : 0, fired, shape };
}

