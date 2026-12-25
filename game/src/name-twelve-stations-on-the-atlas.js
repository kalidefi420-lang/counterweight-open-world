// The twelve named stations of the diagonal tea terraces, river
// bank (bottom-left) to summit ridge (top-right). World is
// 1600x1000; every other module reads station truth from here.
export const STATIONS = [
  { id: 0,  name: "River Gate",      x: 140,  y: 892, region: "river",  roof: "#b5442c", note: "boat landing" },
  { id: 1,  name: "Boat Steps",      x: 262,  y: 822, region: "river",  roof: "#c25a33", note: "river gauge" },
  { id: 2,  name: "First Terrace",   x: 384,  y: 758, region: "lower",  roof: "#a83e2a", note: "young tea rows" },
  { id: 3,  name: "Basket Yard",     x: 502,  y: 690, region: "lower",  roof: "#bf5230", note: "basket store" },
  { id: 4,  name: "Weigh Shed",      x: 622,  y: 624, region: "lower",  roof: "#9c3826", note: "kilo gauge + hoist" },
  { id: 5,  name: "Drying Loft",     x: 732,  y: 558, region: "sheds",  roof: "#c96438", note: "drying racks" },
  { id: 6,  name: "Stone Steps",     x: 842,  y: 500, region: "sheds",  roof: "#a8432b", note: "stone platform" },
  { id: 7,  name: "Cloud Terrace",   x: 950,  y: 440, region: "sheds",  roof: "#b84c2e", note: "flag platform" },
  { id: 8,  name: "Ridge Market",    x: 1058, y: 384, region: "summit", roof: "#c25a33", note: "tea market" },
  { id: 9,  name: "Storm Terrace",   x: 1160, y: 326, region: "summit", roof: "#9c3826", note: "storm shutters" },
  { id: 10, name: "Bell Platform",   x: 1282, y: 264, region: "summit", roof: "#b5442c", note: "storm bell" },
  { id: 11, name: "Summit Tea House",x: 1424, y: 182, region: "summit", roof: "#8f3222", note: "final delivery" },
];

export function stationById(id) {
  return STATIONS[((id % 12) + 12) % 12];
}

export function stationDistance(a, b) {
  const A = stationById(a), B = stationById(b);
  return Math.hypot(B.x - A.x, B.y - A.y);
}

// Direction of travel along the diagonal: +1 uphill to the summit.
export function uphillSign(from, to) {
  return Math.sign(stationById(to).y - stationById(from).y) * -1 || 1;
}

export function stationsInRegion(region) {
  return STATIONS.filter((s) => s.region === region);
}

export function nearestStationTo(x, y, excludeId = -1) {
  let best = null;
  for (const s of STATIONS) {
    if (s.id === excludeId) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (!best || d < best.dist) best = { ...s, dist: Math.round(d) };
  }
  return best;
}

export function stationAtlasRows(state) {
  return STATIONS.map((s) => ({
    id: s.id, name: s.name, region: s.region, note: s.note,
    status: state.reconnected.includes(s.id) ? "reconnected"
      : s.id === state.chosen ? "chosen — ghost counter-cart waiting"
      : s.id === state.abandoned ? "abandoned — red X"
      : "awaiting tea",
  }));
}

// Painted station sign board: timber plank, roof-colour stripe,
// name in cream — the landmark label as a physical object.
export function drawStationSign(ctx, x, y, station, size = 16) {
  ctx.save();
  ctx.font = `bold ${size}px Arial`;
  const w = ctx.measureText(station.name).width + 30;
  ctx.fillStyle = "#5f4128";
  ctx.beginPath(); ctx.roundRect(x - w / 2 - 4, y - size - 11, w + 8, size + 22, 7); ctx.fill();
  ctx.fillStyle = "#f2e4c4";
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size - 7, w, size + 14, 5); ctx.fill();
  ctx.fillStyle = station.roof;
  ctx.fillRect(x - w / 2, y - size - 7, w, 5);
  ctx.fillStyle = "#33261a";
  ctx.textAlign = "center";
  ctx.fillText(station.name, x, y + 3);
  ctx.restore();
  return w;
}
