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
  ctx.strokeStyle = "rgba(46,66,102,0.85)";
  ctx.lineWidth = 4.5;
  ctx.setLineDash([12, 9]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ghostX, ghostDeckY + 46);
  ctx.lineTo(ghostX, platformY - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#2e4266";
  ctx.beginPath();
  ctx.moveTo(ghostX, platformY);
  ctx.lineTo(ghostX - 13, platformY - 22);
  ctx.lineTo(ghostX + 13, platformY - 22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(246,198,92,0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(ghostX, platformY + 4, 86, 17, 0, 0, 7);
  ctx.stroke();
  ctx.restore();
}

export function drawRedX(ctx, x, y, r) {
  // Big enough to read at 256px: pale halo disc + thick red X.
  // Bbox (2r)^2; r=64 gives 1.6% of the 1280x800 frame.
  ctx.save();
  ctx.fillStyle = "rgba(255,243,208,0.94)";
  ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8f1f14"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#c62f22";
  ctx.lineWidth = Math.max(9, r * 0.25);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.78, y - r * 0.78); ctx.lineTo(x + r * 0.78, y + r * 0.78);
  ctx.moveTo(x + r * 0.78, y - r * 0.78); ctx.lineTo(x - r * 0.78, y + r * 0.78);
  ctx.stroke();
  ctx.restore();
  return { bboxAreaPct: +(((2 * r) ** 2) / (1280 * 800) * 100).toFixed(2) };
}
