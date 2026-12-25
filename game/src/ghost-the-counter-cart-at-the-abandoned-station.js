// The counter-cart preview: a big translucent ghost pictured AT
// the chosen station before you winch, so the before/after is
// readable at a glance — your cart rises there, the loaded
// counter-cart drops to meet it, the abandoned station keeps
// its red X until you re-choose it.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";

export function ghostTarget(state) {
  const s = STATIONS[state.chosen];
  return { station: state.chosen, name: s.name, x: s.x, y: s.y, ghost: true };
}

export function abandonedStation(state) {
  if (state.abandoned == null) return null;
  const s = STATIONS[state.abandoned];
  return { station: state.abandoned, name: s.name, x: s.x, y: s.y };
}

// Where the counter-cart will sit after the winch lands: dropped
// to the chosen station, level with your arrived cart.
export function counterDropTarget(state) {
  return ghostTarget(state);
}

export function ghostReport(state) {
  const ghost = ghostTarget(state);
  const abandoned = abandonedStation(state);
  return {
    ghostAt: ghost.name,
    abandoned: abandoned ? abandoned.name : null,
    reading: abandoned
      ? `ghost counter-cart at ${ghost.name}, red X on abandoned ${abandoned.name} — winch and the counter drops to ${ghost.name}`
      : `ghost counter-cart at ${ghost.name} — winch and it drops to meet you`,
  };
}

// Dashed drop line pictured from the ghost counter-cart down to
// its station platform: where the machine will land, before it
// moves. Arrowhead at the platform, halo ring at the target.
export function drawDropLine(ctx, ghostX, ghostDeckY, platformY) {
  ctx.save();
  ctx.strokeStyle = "rgba(46,66,102,0.90)";
  ctx.lineWidth = 8;
  ctx.setLineDash([14, 10]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ghostX, ghostDeckY + 46);
  ctx.lineTo(ghostX, platformY - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#2e4266";
  ctx.beginPath();
  ctx.moveTo(ghostX, platformY);
  ctx.lineTo(ghostX - 21, platformY - 36);
  ctx.lineTo(ghostX + 21, platformY - 36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,246,224,0.9)";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.ellipse(ghostX, platformY + 4, 118, 25, 0, 0, 7);
  ctx.stroke();
  ctx.strokeStyle = "rgba(246,198,92,0.95)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(ghostX, platformY + 4, 118, 25, 0, 0, 7);
  ctx.stroke();
  ctx.restore();
}

export function drawRedX(ctx, x, y, r) {
  // Abandoned-station marker as a weathered wooden signpost in
  // the world — red X painted on planks, post planted with a
  // shadow — subordinate to hero and ghost, still >=1.5% bbox
  // (r=64: 1.6% of frame) and readable at 256px.
  ctx.save();
  ctx.fillStyle = "rgba(14,30,18,0.45)";
  ctx.beginPath(); ctx.ellipse(x + 8, y + r * 1.72, r * 0.72, r * 0.16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#5f4128";
  ctx.fillRect(x - r * 0.09, y + r * 0.55, r * 0.18, r * 1.18);
  ctx.translate(x, y); ctx.rotate(-0.045);
  ctx.fillStyle = "rgba(230,211,168,0.42)";
  ctx.beginPath(); ctx.roundRect(-r, -r * 0.92, 2 * r, 1.84 * r, r * 0.14); ctx.fill();
  ctx.fillStyle = "rgba(160,120,70,0.22)";
  ctx.fillRect(-r, -r * 0.06, 2 * r, r * 0.10);
  ctx.fillRect(-r, r * 0.52, 2 * r, r * 0.08);
  ctx.strokeStyle = "rgba(110,74,42,0.75)"; ctx.lineWidth = Math.max(3, r * 0.05);
  ctx.beginPath(); ctx.roundRect(-r, -r * 0.92, 2 * r, 1.84 * r, r * 0.14); ctx.stroke();
  ctx.strokeStyle = "rgba(160,52,36,0.88)";
  ctx.lineWidth = Math.max(6, r * 0.13);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-r * 0.66, -r * 0.62); ctx.lineTo(r * 0.66, r * 0.62);
  ctx.moveTo(r * 0.66, -r * 0.62); ctx.lineTo(-r * 0.66, r * 0.62);
  ctx.stroke();
  ctx.fillStyle = "#4a3220";
  [[-0.86, -0.78], [0.86, -0.78], [-0.86, 0.78], [0.86, 0.78]].forEach(([nx, ny]) => {
    ctx.beginPath(); ctx.arc(nx * r, ny * r, r * 0.055, 0, 7); ctx.fill();
  });
  ctx.restore();
  return { bboxAreaPct: +(((2 * r) ** 2) / (1280 * 800) * 100).toFixed(2) };
}
