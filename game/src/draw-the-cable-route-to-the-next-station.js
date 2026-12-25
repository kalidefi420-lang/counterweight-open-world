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
  ctx.strokeStyle = "rgba(255,246,224,0.90)";  // pale casing
  ctx.lineWidth = 19;
  sagCurve(ctx, a, b, sag);
  ctx.strokeStyle = "#241a10";                  // the cable itself
  ctx.lineWidth = 13;
  sagCurve(ctx, a, b, sag);
  ctx.strokeStyle = "#fff6e0";                  // cream dashes
  ctx.lineWidth = 6.5;
  ctx.setLineDash([22, 16]);
  sagCurve(ctx, a, b, sag);
  ctx.setLineDash([]);
  // big painted chevrons marching up-cable toward the ghost:
  // the rise direction, integrated in the route band itself
  const dir = Math.sign(b.x - a.x) || 1;
  const slope = Math.atan2(b.y - a.y, Math.abs(b.x - a.x));
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * sag * 0.92;
    ctx.save();
    ctx.translate(x, y - 38);
    ctx.scale(dir, 1); ctx.rotate(slope);
    ctx.beginPath();
    ctx.moveTo(-26, -27); ctx.lineTo(31, 0); ctx.lineTo(-26, 27); ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fillStyle = "#e07b24"; ctx.fill();
    ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  // pulley rings at both anchors: cable visibly ATTACHED to
  // hero cart pulley and ghost cart pulley, not floating
  [a, b].forEach((p) => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, 7);
    ctx.fillStyle = "#3c3f45"; ctx.fill();
    ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 7);
    ctx.fillStyle = "#f6c65c"; ctx.fill();
  });
  ctx.restore();
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    lengthPx: Math.round(len),
    bandAreaPct: +((len * 40) / (1280 * 800) * 100).toFixed(2),
    bboxAreaPct: +((Math.abs(b.x - a.x) * Math.abs(b.y - a.y)) / (1280 * 800) * 100).toFixed(2),
  };
}
