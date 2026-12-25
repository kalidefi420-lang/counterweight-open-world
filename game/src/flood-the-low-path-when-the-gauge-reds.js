// When the river gauge reds, the low path floods: walking the
// river bank slows to a wade and the boat becomes the fast way
// back. Pictured as teal water over the ochre path.
import { rng } from "./paint-the-diagonal-tea-terraces.js";

export const GAUGE_RED = 0.78;

export function gaugeRed(state) {
  return state.gauge >= GAUGE_RED;
}

export function pathFlooded(state) {
  return gaugeRed(state);
}

export function gaugeLabel(state) {
  const pct = Math.round(state.gauge * 100);
  return gaugeRed(state) ? `RIVER GAUGE ${pct}% — LOW PATH FLOODED` : `river gauge ${pct}%`;
}

export function drawFlood(ctx, state, view) {
  if (!pathFlooded(state)) return;
  const r = rng(777);
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const wx = 60 + r() * 560, wy = 800 + r() * 170;
    const p = view.toScreen(wx, wy);
    ctx.fillStyle = i % 3 ? "rgba(38,140,150,0.55)" : "rgba(90,190,195,0.5)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, (46 + r() * 70) * view.scale, (12 + r() * 14) * view.scale, -0.35, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

export function floodReport(state) {
  return {
    gauge: Math.round(state.gauge * 100),
    red: gaugeRed(state),
    flooded: pathFlooded(state),
    walkFactor: pathFlooded(state) ? 0.45 : 1,
    advice: pathFlooded(state)
      ? "low path flooded — take the river boat or winch over it"
      : state.gauge > 0.62 ? "gauge climbing — finish low deliveries soon"
      : "river calm, low path dry",
  };
}

// River gauge post pictured at Boat Steps: painted board with
// green/amber/red bands and a float needle at the real level.
export function drawGaugePost(ctx, state, x, groundY, u = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(u, u);
  ctx.fillStyle = "rgba(24,40,24,0.3)";
  ctx.beginPath(); ctx.ellipse(0, 4, 40, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#5f4128";
  ctx.fillRect(-7, -150, 14, 150);
  ctx.fillStyle = "#f2e4c4";
  ctx.beginPath(); ctx.roundRect(-30, -196, 60, 118, 8); ctx.fill();
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-30, -196, 60, 118, 8); ctx.stroke();
  const bands = [["#c62f22", -196, 30], ["#e8a33d", -166, 34], ["#4c8a42", -132, 54]];
  bands.forEach(([c, by, bh]) => {
    ctx.fillStyle = c;
    ctx.fillRect(-22, by + 6, 20, bh - 8);
  });
  ctx.strokeStyle = "#33261a"; ctx.lineWidth = 3;
  for (let i = 0; i <= 5; i++) {
    const ty = -188 + i * 21;
    ctx.beginPath(); ctx.moveTo(4, ty); ctx.lineTo(i % 5 === 0 ? 22 : 15, ty); ctx.stroke();
  }
  const ny = -82 - state.gauge * 104;
  ctx.fillStyle = gaugeRed(state) ? "#c62f22" : "#2e6e8e";
  ctx.beginPath();
  ctx.moveTo(26, ny); ctx.lineTo(8, ny - 9); ctx.lineTo(8, ny + 9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  return state.gauge;
}
