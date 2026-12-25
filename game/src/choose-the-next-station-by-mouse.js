// Click a station (or TAB to cycle) to choose where the
// counter-cart ghost re-rigs. Choice itself is priced by the
// swap module; this module only resolves the player's intent.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { applyChoice } from "./swap-stations-at-a-priced-penalty.js";

export function stationAtScreen(sx, sy, view) {
  let best = null;
  for (const s of STATIONS) {
    const p = view.toScreen(s.x, s.y);
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < 86 && (!best || d < best.dist)) best = { id: s.id, name: s.name, dist: d };
  }
  return best;
}

export function chooseByClick(state, sx, sy, view) {
  const hit = stationAtScreen(sx, sy, view);
  if (!hit) return { ok: false, reason: "no station there" };
  return { ...applyChoice(state, hit.id), name: hit.name };
}

export function cycleChoice(state, dir = 1) {
  let next = state.chosen;
  for (let i = 0; i < 12; i++) {
    next = ((next + dir) % 12 + 12) % 12;
    if (next !== state.cart.station) break;
  }
  return { ...applyChoice(state, next), name: STATIONS[next].name };
}

// Preview before committing: winch price, swap penalty and
// whether the station still needs reconnecting — the three
// numbers behind every click, pictured on the ghost cart.
import { winchPrice } from "./price-the-winch-in-water-and-tea.js";
import { swapPenalty } from "./swap-stations-at-a-priced-penalty.js";

export function choicePreview(state, stationId) {
  const penalty = state.chosenLocked && stationId !== state.chosen
    ? swapPenalty(state.chosen, stationId, state.cart.kg) : 0;
  return {
    station: stationId,
    name: STATIONS[stationId].name,
    region: STATIONS[stationId].region,
    winchPrice: winchPrice(state.cart.station, stationId, state.cart.kg),
    swapPenalty: penalty,
    totalWater: winchPrice(state.cart.station, stationId, state.cart.kg) + penalty,
    needsReconnect: !state.reconnected.includes(stationId),
    affordable: state.cart.water >= penalty,
  };
}

export function bestNextChoice(state) {
  return STATIONS
    .filter((s) => s.id !== state.cart.station)
    .map((s) => choicePreview(state, s.id))
    .sort((a, b) => (b.needsReconnect - a.needsReconnect) || (a.totalWater - b.totalWater))[0];
}

// Gold choice ring pulsing on the hovered/chosen station roof.
export function drawChoiceRing(ctx, sx, sy, time, r = 74) {
  const pulse = r + Math.sin(time * 4) * 5;
  ctx.save();
  ctx.strokeStyle = "#f6c65c";
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 10]);
  ctx.beginPath();
  ctx.ellipse(sx, sy, pulse, pulse * 0.34, 0, 0, 7);
  ctx.stroke();
  ctx.restore();
}
