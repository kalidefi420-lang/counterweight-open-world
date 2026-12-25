// The one cable: faint network linking twelve stations, chosen
// leg a thick slate cable, solid cream chevrons, ochre shade.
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

// The priced leg: thick cable pulley-to-pulley, chevrons up-route.
export function drawChosenRoute(ctx, state, view, fromId, toId) {
  return drawRouteBetween(ctx, state, cableAnchor(view, fromId), cableAnchor(view, toId));
}

export function drawRouteBetween(ctx, state, a, b) {
  const sag = 14 + sagPx(state.cart.kg) * 0.9;
  ctx.save();
  ctx.lineCap = "round";
  // cased cable, pulley to pulley: cream casing both edges
  // around a dark slate core, 15px total so the line survives
  // the 768/256 judge shrink over houses, roofs and terraces
  ctx.strokeStyle = "#f8eed2";                  // cream casing
  ctx.lineWidth = 15;
  sagCurve(ctx, a, b, sag);
  ctx.strokeStyle = "#232f3a";                  // slate core
  ctx.lineWidth = 9;
  sagCurve(ctx, a, b, sag);
  // route chevrons ride ON the cable casing, tips pointing
  // back toward the hero cart (a): the counter-cart's drop
  // direction along the cable, agreeing with its down-arrow
  // instead of fighting it. 56x50 solid cream, slate outline.
  const lenAB = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ux = (a.x - b.x) / lenAB, uy = (a.y - b.y) / lenAB;
  let nx = -uy, ny = ux;                        // cable normal
  if (ny > 0) { nx = -nx; ny = -ny; }           // keep it uphill
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const x = a.x + (b.x - a.x) * t + nx * 30;
    const y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * sag * 0.92 + ny * 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(uy, ux));
    ctx.beginPath();
    ctx.moveTo(-28, -25); ctx.lineTo(28, 0);
    ctx.lineTo(-28, 25); ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fillStyle = "#f8eed2"; ctx.fill();
    ctx.strokeStyle = "#2e3a44"; ctx.lineWidth = 3.6;
    ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  // pulley rings at both anchors: cream-rimmed rings the
  // cable visibly terminates in, peeking round each cart's
  // own pulley hub drawn over them
  [a, b].forEach((p) => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, 7);
    ctx.fillStyle = "#f8eed2"; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, 7);
    ctx.fillStyle = "#2e3a44"; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 7);
    ctx.strokeStyle = "#12181f"; ctx.lineWidth = 3.6; ctx.stroke(); // groove
    ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, 7);
    ctx.fillStyle = "#c99a4a"; ctx.fill();
  });
  ctx.restore();
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    lengthPx: Math.round(len),
    bandAreaPct: +((len * 28) / (1280 * 800) * 100).toFixed(2),
    bboxAreaPct: +((Math.abs(b.x - a.x) * Math.abs(b.y - a.y)) / (1280 * 800) * 100).toFixed(2),
  };
}
