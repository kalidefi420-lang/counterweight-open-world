// The Tea Master races you as a translucent ghost with a live
// ETA pill — danger pictured adjacent to your own progress, so
// the storm clock is never the only pressure.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { fmtClock } from "./tick-the-storm-clock-and-water-ledger.js";
import { pill } from "./paint-the-diagonal-tea-terraces.js";
import { drawCart } from "./draw-the-cable-cart-and-counter-cart.js";

export function rivalEta(state) {
  return Math.max(0, Math.round(state.rival.eta));
}

export function tickRival(state, dt) {
  if (state.over || state.won) return rivalEta(state);
  state.rival.eta = Math.max(0, state.rival.eta - dt);
  state.rival.progress = Math.min(1, state.rival.progress + dt / 640);
  const idx = Math.min(11, Math.floor(state.rival.progress * 12));
  state.rival.station = idx;
  return rivalEta(state);
}

export function rivalAhead(state) {
  return state.rival.progress * 12 > state.reconnected.length;
}

// The rival pictured racing: his own translucent cart with the
// Tea Master aboard, not an ETA banner. ETA text rides only
// when the caller asks for it (storm banner carries it there).
export function drawRivalCart(ctx, state, x, deckY, width, cableY) {
  drawCart(ctx, x, deckY, width, {
    loads: 3, tank: 55, brake: false, ghost: true, counter: true,
    cableY, shadowY: deckY + width * 0.24,
  });
  const u = width / 340;
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.translate(x + width * 0.22, deckY - 14 * u);
  ctx.scale(u, u);
  ctx.fillStyle = "#2e2e4e";
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.lineTo(-11, -86); ctx.lineTo(13, -86); ctx.lineTo(19, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#cfd2e8";
  ctx.beginPath(); ctx.arc(1, -100, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#1e1e38";
  ctx.beginPath(); ctx.ellipse(1, -111, 22, 6, 0, 0, 7); ctx.fill();
  ctx.fillRect(-12, -134, 24, 24);
  ctx.strokeStyle = "#2e2e4e"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(10, -76); ctx.lineTo(44, -58); ctx.stroke();
  ctx.restore();
  void state;
}

export function drawRivalGhost(ctx, state, view) {
  const s = STATIONS[state.rival.station];
  const p = view.toScreen(s.x - 92, s.y + 30);
  const sc = view.scale;
  ctx.save();
  ctx.globalAlpha = 0.62;
  // tall ghost figure in a long coat, kettle in hand
  ctx.fillStyle = "#4a4a72";
  ctx.beginPath();
  ctx.moveTo(p.x - 15 * sc, p.y); ctx.lineTo(p.x - 10 * sc, p.y - 74 * sc);
  ctx.lineTo(p.x + 10 * sc, p.y - 74 * sc); ctx.lineTo(p.x + 16 * sc, p.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#cfd2e8";
  ctx.beginPath(); ctx.arc(p.x, p.y - 86 * sc, 12 * sc, 0, 7); ctx.fill();
  ctx.fillStyle = "#2e2e4e";
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 96 * sc, 19 * sc, 5 * sc, 0, 0, 7); ctx.fill();
  ctx.fillRect(p.x - 10 * sc, p.y - 116 * sc, 20 * sc, 20 * sc);
  ctx.strokeStyle = "#8a8fb8"; ctx.lineWidth = 4 * sc;
  ctx.beginPath(); ctx.arc(p.x + 24 * sc, p.y - 40 * sc, 10 * sc, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1;
  const label = `Tea Master ETA ${fmtClock(rivalEta(state))}`;
  ctx.font = "bold 15px Arial";
  const w = ctx.measureText(label).width + 22;
  pill(ctx, p.x - w / 2, p.y - 152 * sc, w, 27, "rgba(46,46,78,0.88)");
  ctx.fillStyle = "#f2ecd8";
  ctx.textAlign = "center";
  ctx.fillText(label, p.x, p.y - 152 * sc + 19);
  ctx.restore();
}
