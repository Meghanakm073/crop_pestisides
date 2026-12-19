// Fuzzy logic helpers and membership chart
const COLORS = ["#1176c4", "#14804a", "#e08a00", "#d1435b", "#7e22ce"];

function trap(x, [a, b, c, d]) {
  if (x >= b && x <= c) return 1;
  if (x <= a || x >= d) return 0;
  return x < b ? (x - a) / (b - a) : (d - x) / (d - c);
}
const fuzzify = (x, sets) =>
  Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, trap(x, v)]));

function chart(sets, min, max, marker, shape) {
  const W = 400, X = x => 20 + (x - min) / (max - min) * 360, Y = m => 120 - m * 90;
  let svg = `<svg viewBox="0 0 ${W} 150" font-size="11" fill="#54706a">
    <line x1="20" x2="380" y1="120" y2="120" stroke="#b9d3c5"/>`;
  if (shape) svg += `<polygon fill="#ffc531" opacity=".65" points="${X(0)},120 ${shape.map((m, x) => `${X(x)},${Y(m)}`).join(" ")} ${X(100)},120"/>`;
  Object.entries(sets).forEach(([name, p], i) => {
    const xs = [min, ...p.filter(x => x > min && x < max), max];
    const pts = [...new Set(xs)].sort((a, b) => a - b).map(x => `${X(x)},${Y(trap(x, p))}`).join(" ");
    const mid = (Math.max(min, p[1]) + Math.min(max, p[2])) / 2;
    const tx = Math.min(360, Math.max(36, X(mid)));
    svg += `<polyline points="${pts}" fill="none" stroke="${COLORS[i]}" stroke-width="2.5"/>
      <text x="${tx}" y="${shape && i % 2 ? 10 : 22}" text-anchor="middle" fill="${COLORS[i]}" font-weight="700">${name}</text>`;
  });
  const m = Math.min(max, Math.max(min, marker));
  svg += `<line x1="${X(m)}" x2="${X(m)}" y1="28" y2="120" stroke="#10302a" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="${X(m)}" y="136" text-anchor="middle" font-weight="700" fill="#10302a">${Math.round(marker)}</text>
    <text x="20" y="148">${min}</text><text x="380" y="148" text-anchor="end">${max}</text></svg>`;
  return svg;
}

