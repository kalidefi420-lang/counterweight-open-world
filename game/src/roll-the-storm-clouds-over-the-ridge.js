// Storm clouds roll over the summit ridge as the clock falls:
// calm cream puffs on the cover, dark bellied banks and slanting
// rain on the summit proof. Clouds stay in the sky plane so the
// terraces keep their breathing room.
import { rng, line } from "./paint-the-diagonal-tea-terraces.js";

export function cloudCover(storm) {
  return Math.min(1, 0.18 + storm * 0.95);
}

function cloud(ctx, x, y, s, dark) {
  // CALM flat cloud: three solid lobes, cream over pink (slate
  // over violet in storm), flat belly, no per-lobe ring strokes.
  const top = dark ? "#6a6e8c" : "#f7e3c0";
  const mid = dark ? "#545a76" : "#f0c8a8";
  const belly = dark ? "#343a52" : "#d99a7a";
  ctx.fillStyle = belly;
  ctx.beginPath(); ctx.ellipse(x, y + 20 * s, 86 * s, 20 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = mid;
  ctx.beginPath(); ctx.ellipse(x - 42 * s, y + 8 * s, 48 * s, 26 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 46 * s, y + 8 * s, 50 * s, 27 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 62 * s, 34 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - 18 * s, y - 24 * s, 38 * s, 24 * s, 0, 0, 7); ctx.fill();
  // lobe shading arcs so clouds carry illustration detail
  ctx.strokeStyle = dark ? "rgba(24,28,48,0.6)" : "rgba(166,110,76,0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x - 42 * s, y + 8 * s, 48 * s, 26 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 46 * s, y + 8 * s, 50 * s, 27 * s, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 62 * s, 34 * s, 0, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.strokeStyle = dark ? "rgba(200,205,230,0.5)" : "rgba(255,246,224,0.9)";
  ctx.beginPath(); ctx.ellipse(x - 18 * s, y - 24 * s, 38 * s, 24 * s, 0, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
  // painterly edge: one warm rim light, no hard outline stamp
  ctx.strokeStyle = dark ? "rgba(200,205,230,0.35)" : "rgba(255,240,210,0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 62 * s, 34 * s, 0, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
}

export function drawClouds(ctx, state, view) {
  const dark = state.storm > 0.62;
  const r = rng(8080);
  ctx.save();
  if (dark) {
    // storm-light veils across the dark sky: violet, teal and
    // russet glows behind the cloud banks
    const veilCols = ["#6a5a8c", "#2a6a72", "#8a5a44", "#4a5a8c", "#7d6c7a"];
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.globalAlpha = 0.13 + r() * 0.11;
      ctx.fillStyle = veilCols[i % veilCols.length];
      ctx.beginPath();
      ctx.ellipse(r() * 1280, 24 + r() * 300, 130 + r() * 170, 30 + r() * 42, -0.06, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = dark ? 0.96 : 0.88;
  const n = dark ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const drift = ((state.time * (6 + i * 2) + i * 320) % 1520) - 130;
    const x = dark ? 150 + i * 260 + Math.sin(state.time * 0.3 + i) * 12 : drift;
    const y = 48 + r() * 92 + (dark ? i * 4 : 0);
    cloud(ctx, x, y, (dark ? 0.82 : 0.68) + r() * 0.30, dark);
  }
  // two lower banks over the left sky only, clear of the ghost
  // cart, atlas board and banner on the right
  ctx.globalAlpha = dark ? 0.92 : 0.90;
  const banks = dark
    ? [[120, 200, 0.58], [430, 182, 0.50]]
    : [[110, 222, 0.50], [420, 238, 0.54]];
  for (const [bx, by, bs] of banks) {
    cloud(ctx, bx + Math.sin(state.time * 0.22 + bx) * 10, by, bs, dark);
  }
  ctx.restore();
  void view;
}

export function drawRain(ctx, state, intensity = 1) {
  if (state.storm < 0.55) return;
  const r = rng(31337);
  ctx.save();
  // one bold lightning bolt in the empty storm sky, gold-edged
  ctx.fillStyle = "#fff3b0";
  ctx.strokeStyle = "#e8a83e"; ctx.lineWidth = 4; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(505, 52); ctx.lineTo(462, 138); ctx.lineTo(494, 138);
  ctx.lineTo(452, 228); ctx.lineTo(538, 122); ctx.lineTo(502, 122);
  ctx.lineTo(540, 52);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // thick slanting rain streaks, fewer and longer
  ctx.lineWidth = 4.6;
  ctx.lineCap = "round";
  const rainCols = ["rgba(225,240,252,0.88)", "rgba(170,216,240,0.85)"];
  const n = Math.round(92 * intensity);
  for (let i = 0; i < n; i++) {
    const x = r() * 1340 - 30;
    const y = (r() * 800 + state.time * 260) % 820;
    ctx.strokeStyle = rainCols[i % rainCols.length];
    line(ctx, x, y, x - 14, y + 40);
  }
  ctx.restore();
}
