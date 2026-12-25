// The storm bell at Bell Platform: it swings harder as the
// storm rises and rings the final delivery in. Its tower is a
// named landmark silhouette on the summit ridge.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { shadow, line } from "./paint-the-diagonal-tea-terraces.js";

export function bellSwing(state) {
  return Math.sin(state.time * (1.4 + state.storm * 2.2)) * (0.08 + state.storm * 0.4);
}

export function bellState(state) {
  return {
    swing: +bellSwing(state).toFixed(3),
    ringing: state.storm > 0.72 || state.won,
    station: "Bell Platform",
  };
}

export function drawBellTower(ctx, state, view) {
  const s = STATIONS[10];
  const p = view.toScreen(s.x + 104, s.y + 18);
  const sc = view.scale;
  shadow(ctx, p.x, p.y + 4, 54 * sc, 10 * sc);
  ctx.save();
  ctx.strokeStyle = "#5a4230"; ctx.lineCap = "round"; ctx.lineWidth = 9 * sc;
  line(ctx, p.x - 30 * sc, p.y, p.x - 18 * sc, p.y - 104 * sc);
  line(ctx, p.x + 30 * sc, p.y, p.x + 18 * sc, p.y - 104 * sc);
  ctx.lineWidth = 7 * sc;
  line(ctx, p.x - 26 * sc, p.y - 46 * sc, p.x + 26 * sc, p.y - 46 * sc);
  // little roof
  ctx.fillStyle = "#8f3222";
  ctx.beginPath();
  ctx.moveTo(p.x - 44 * sc, p.y - 104 * sc);
  ctx.lineTo(p.x, p.y - 138 * sc);
  ctx.lineTo(p.x + 44 * sc, p.y - 104 * sc);
  ctx.closePath(); ctx.fill();
  // swinging bronze bell
  const a = bellSwing(state);
  const bx = p.x + Math.sin(a) * 30 * sc, by = p.y - 66 * sc;
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 4 * sc;
  line(ctx, p.x, p.y - 104 * sc, bx, by - 16 * sc);
  ctx.fillStyle = "#c9973f";
  ctx.beginPath();
  ctx.moveTo(bx - 9 * sc, by - 18 * sc);
  ctx.quadraticCurveTo(bx - 20 * sc, by + 8 * sc, bx - 23 * sc, by + 16 * sc);
  ctx.lineTo(bx + 23 * sc, by + 16 * sc);
  ctx.quadraticCurveTo(bx + 20 * sc, by + 8 * sc, bx + 9 * sc, by - 18 * sc);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6420";
  ctx.fillRect(bx - 23 * sc, by + 13 * sc, 46 * sc, 5 * sc);
  ctx.restore();
}
