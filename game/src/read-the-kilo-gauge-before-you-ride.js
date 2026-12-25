// The kilo gauge, pictured big at the weigh shed: needle
// climbing toward the red limit as the hoist loads the cart.
// Reading it before you ride is the priced decision.
import { KILO_LIMIT, sagStatus } from "./sag-the-cable-over-its-kilo-limit.js";
import { pill, line } from "./paint-the-diagonal-tea-terraces.js";

export function gaugeReading(state) {
  const kg = state.cart.kg;
  return {
    kg, limit: KILO_LIMIT,
    pct: Math.round((kg / KILO_LIMIT) * 100),
    status: sagStatus(kg),
    over: kg > KILO_LIMIT,
  };
}

export function drawKiloGauge(ctx, state, x, y, r = 86) {
  const g = gaugeReading(state);
  ctx.save();
  pill(ctx, x - r - 16, y - r - 16, (r + 16) * 2, r + 86, "rgba(255,248,230,0.94)");
  // dial face
  ctx.fillStyle = "#fffdf4";
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
  // coloured arc: green, amber, red over the limit
  const arc = (from, to, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.arc(x, y, r - 13, Math.PI + from * Math.PI, Math.PI + to * Math.PI);
    ctx.stroke();
  };
  arc(0, 0.62, "#4c8a42");
  arc(0.62, 0.85, "#e8a33d");
  arc(0.85, 1, "#c62f22");
  // ticks
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(ctx, x + Math.cos(a) * (r - 30), y + Math.sin(a) * (r - 30),
              x + Math.cos(a) * (r - 42), y + Math.sin(a) * (r - 42));
  }
  // needle at the real cart kilos
  const frac = Math.min(1.08, g.kg / (KILO_LIMIT * 1.15));
  const a = Math.PI + frac * Math.PI;
  ctx.strokeStyle = g.over ? "#c62f22" : "#33261a";
  ctx.lineWidth = 7; ctx.lineCap = "round";
  line(ctx, x, y, x + Math.cos(a) * (r - 24), y + Math.sin(a) * (r - 24));
  ctx.fillStyle = "#33261a";
  ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
  // the one gauge label
  ctx.fillStyle = g.over ? "#c62f22" : "#33261a";
  ctx.font = "bold 24px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`${g.kg} / ${g.limit} kg`, x, y + 38);
  ctx.restore();
  return g;
}
