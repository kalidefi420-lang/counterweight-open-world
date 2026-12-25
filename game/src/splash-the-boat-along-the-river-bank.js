// The river boat splashes along the bank between River Gate and
// Boat Steps — the fast low route when the path floods. Wake
// rings and spray are drawn from the boat's real position.
import { rng } from "./paint-the-diagonal-tea-terraces.js";

export const BOAT_ROUTE = [{ x: 120, y: 918 }, { x: 300, y: 856 }, { x: 470, y: 928 }];

export function boatPosAt(t) {
  const seg = (t % 2) < 1 ? [BOAT_ROUTE[0], BOAT_ROUTE[2]] : [BOAT_ROUTE[2], BOAT_ROUTE[0]];
  const u = (t % 1);
  const x = seg[0].x + (seg[1].x - seg[0].x) * u;
  const y = seg[0].y + (seg[1].y - seg[0].y) * u - Math.sin(u * Math.PI) * 46;
  return { x, y, face: seg[1].x > seg[0].x ? 1 : -1 };
}

export function tickBoat(state, dt) {
  if (state.mode === "boat") {
    state.boat.t += dt * 0.05;
    const p = boatPosAt(state.boat.t);
    state.boat.x = p.x; state.boat.y = p.y;
    state.runner.x = p.x; state.runner.y = p.y;
  }
  return { x: state.boat.x, y: state.boat.y };
}

export function drawWake(ctx, state, view) {
  const p = view.toScreen(state.boat.x, state.boat.y + 16);
  const r = rng(4242);
  ctx.save();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(230,250,248,${0.55 - i * 0.15})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + i * 7 * view.scale, (52 + i * 30) * view.scale, (10 + i * 5) * view.scale, 0, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(240,252,250,0.85)";
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI - Math.PI;
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(a) * 46 * view.scale, p.y - Math.abs(Math.sin(a)) * 16 * view.scale, 2.6, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
