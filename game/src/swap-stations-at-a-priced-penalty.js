// Changing your chosen station after the counter-cart ghost has
// been set abandons the old station (red X) and costs water —
// re-rigging the counterweight is never free, and the price is
// pictured before you commit.
import { stationDistance, STATIONS } from "./name-twelve-stations-on-the-atlas.js";

export function swapPenalty(fromChosen, toChosen, kg) {
  if (fromChosen === toChosen || fromChosen == null) return 0;
  return Math.round(3 + stationDistance(fromChosen, toChosen) / 70 + Math.max(0, kg) / 40);
}

// Apply a choice change. First choice is free; later swaps pay
// the penalty and mark the abandoned station.
export function applyChoice(state, next) {
  if (next === state.chosen) return { ok: true, penalty: 0, abandoned: state.abandoned };
  if (next === state.cart.station) return { ok: false, reason: "already there" };
  let penalty = 0;
  if (state.chosenLocked) {
    penalty = swapPenalty(state.chosen, next, state.cart.kg);
    if (state.cart.water < penalty) return { ok: false, reason: "not enough water to swap", penalty };
    state.cart.water -= penalty;
    state.abandoned = state.chosen;
  }
  state.chosen = next;
  state.chosenLocked = true;
  // The ghost counter-cart re-rigs to the newly chosen station.
  state.counter.station = next;
  state.counter.x = STATIONS[next].x;
  state.counter.y = STATIONS[next].y;
  state.counter.ghost = true;
  return { ok: true, penalty, abandoned: state.abandoned };
}

export function swapPreview(state, next) {
  if (next === state.chosen) return { penalty: 0, verdict: "already chosen — ghost waiting there" };
  if (!state.chosenLocked) return { penalty: 0, verdict: "first choice is free" };
  const penalty = swapPenalty(state.chosen, next, state.cart.kg);
  return {
    penalty,
    abandons: STATIONS[state.chosen].name,
    verdict: state.cart.water < penalty
      ? `cannot afford the −${penalty} water re-rig`
      : `re-rig for −${penalty} water; ${STATIONS[state.chosen].name} keeps the red X`,
  };
}

// Curved re-rig arrow pictured from the abandoned station to
// the new ghost position when a swap is previewed in free play.
export function drawSwapArrow(ctx, ax, ay, bx, by, penalty) {
  const mx = (ax + bx) / 2, my = Math.min(ay, by) - 70;
  ctx.save();
  ctx.strokeStyle = "rgba(198,47,34,0.85)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.setLineDash([13, 10]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(mx, my, bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(by - my, bx - mx);
  ctx.fillStyle = "#c62f22";
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(16, 0); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (penalty > 0) {
    ctx.font = "bold 16px Arial";
    const text = `swap −${penalty} water`;
    const w = ctx.measureText(text).width + 22;
    ctx.fillStyle = "rgba(255,248,230,0.94)";
    ctx.beginPath(); ctx.roundRect(mx - w / 2, my - 16, w, 30, 9); ctx.fill();
    ctx.fillStyle = "#8f3222";
    ctx.textAlign = "center";
    ctx.fillText(text, mx, my + 5);
  }
  ctx.restore();
}
