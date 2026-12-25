// Four distinct regions stacked along the diagonal. Stations may
// be reconnected in ANY order — the counterweight, not a locked
// path, decides what a leg costs. This module owns region truth
// and the broad terrace-band geometry the painter fills.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";

export const REGIONS = [
  { id: "river",  name: "River Bank",       band: ["#7fae56", "#6d9c4a"], prop: "reeds and boat posts" },
  { id: "lower",  name: "Lower Terraces",   band: ["#5f9e4e", "#4c8a42"], prop: "young tea rows, baskets" },
  { id: "sheds",  name: "Drying-Shed Hill", band: ["#4a8a52", "#3d7a4c"], prop: "drying racks, stone steps" },
  { id: "summit", name: "Summit Ridge",     band: ["#5d8a5e", "#4a7555"], prop: "pines, bell, storm shutters" },
];

export function regionOf(stationId) {
  return REGIONS.find((r) => r.id === STATIONS[stationId].region);
}

// Any unreconnected station is a legal next choice; reconnected
// ones stay legal as through-stops. Nothing is order-locked.
export function canVisit(state, stationId) {
  return stationId >= 0 && stationId < 12 && stationId !== state.cart.station;
}

export function openStations(state) {
  return STATIONS.filter((s) => !state.reconnected.includes(s.id)).map((s) => s.id);
}

// Broad diagonal terrace bands: each band is a long parallelogram
// running bottom-left to top-right, offset perpendicular to the
// slope. Returns polygon points in world coordinates.
export function terraceBands() {
  const bands = [];
  const dx = 0.86, dy = -0.51;          // along-slope direction
  const px = 0.51, py = 0.86;           // perpendicular (downhill)
  for (let i = 0; i < 9; i++) {
    const off = -260 + i * 150;
    const cx = 800 + px * off, cy = 520 + py * off;
    const L = 1250, W = 148;
    bands.push({
      index: i,
      region: i < 2 ? "river" : i < 5 ? "lower" : i < 7 ? "sheds" : "summit",
      points: [
        [cx - dx * L - px * W / 2, cy - dy * L - py * W / 2],
        [cx + dx * L - px * W / 2, cy + dy * L - py * W / 2],
        [cx + dx * L + px * W / 2, cy + dy * L + py * W / 2],
        [cx - dx * L + px * W / 2, cy - dy * L + py * W / 2],
      ],
      lip: [ // sunlit retaining lip along the downhill edge
        [cx - dx * L + px * W / 2, cy - dy * L + py * W / 2],
        [cx + dx * L + px * W / 2, cy + dy * L + py * W / 2],
      ],
    });
  }
  return bands;
}

// The ochre path that zig-zags station to station up the slope.
export function pathPoints() {
  const pts = [];
  STATIONS.forEach((s, i) => {
    pts.push([s.x, s.y + 26]);
    if (i < 11) {
      const n = STATIONS[i + 1];
      pts.push([(s.x + n.x) / 2 + (i % 2 ? 34 : -30), (s.y + n.y) / 2 + 40]);
    }
  });
  return pts;
}
