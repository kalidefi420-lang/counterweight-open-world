// The one cable, drawn as a journey: a faint network linking
// all twelve stations, and the chosen leg as a thick ochre
// route band with a dark cable, cream dashes and chevrons
// pointing at the ghost counter-cart. Route ink is >=6px at
// 1280 render and its band reads at 256px shrink.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { sagPx } from "./sag-the-cable-over-its-kilo-limit.js";

export const CABLE_LIFT = 104; // world px above station platform

export function cableAnchor(view, stationId) {
  const s = STATIONS[stationId];
  return view.toScreen(s.x, s.y - CABLE_LIFT);
}

function sagCurve(ctx, a, b, sag) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(mx, my, b.x, b.y);
  ctx.stroke();
  return { x: mx, y: my };
}

export function drawNetwork(ctx, state, view) {
  // faint background cable linking the stations; the chosen
  // leg (drawRouteBetween) carries the visual weight
  ctx.save();
  ctx.strokeStyle = "rgba(40,32,24,0.48)";
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const a = cableAnchor(view, i), b = cableAnchor(view, i + 1);
    sagCurve(ctx, a, b, 16 * view.scale);
  }
  ctx.restore();
  void state;
}

// The priced leg being ridden/chosen: band + cable + dashes.
// Anchors are the machines themselves (cart pulley to ghost
// pulley) so the journey reads foreground-to-background.
export function drawChosenRoute(ctx, state, view, fromId, toId) {
  return drawRouteBetween(ctx, state, cableAnchor(view, fromId), cableAnchor(view, toId));
}

export function drawRouteBetween(ctx, state, a, b) {
  const sag = 14 + sagPx(state.cart.kg) * 0.9;
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(240,178,92,0.40)";   // soft route glow
  ctx.lineWidth = 34;
  sagCurve(ctx, a, b, sag);
  ctx.strokeStyle = "#241a10";                  // the cable itself
  ctx.lineWidth = 10;
  sagCurve(ctx, a, b, sag);
  ctx.strokeStyle = "#fff6e0";                  // cream dashes
  ctx.lineWidth = 5;
  ctx.setLineDash([20, 15]);
  sagCurve(ctx, a, b, sag);
  ctx.setLineDash([]);
  // chevrons marching toward the chosen station
  const dir = Math.sign(b.x - a.x) || 1;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * sag * 0.92;
    ctx.save();
    ctx.translate(x, y - 24);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(-12, -13); ctx.lineTo(14, 0); ctx.lineTo(-12, 13); ctx.lineTo(-3, 0);
    ctx.closePath();
    ctx.fillStyle = "#d98a3a"; ctx.fill();
    ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    lengthPx: Math.round(len),
    bandAreaPct: +((len * 40) / (1280 * 800) * 100).toFixed(2),
    bboxAreaPct: +((Math.abs(b.x - a.x) * Math.abs(b.y - a.y)) / (1280 * 800) * 100).toFixed(2),
  };
}
