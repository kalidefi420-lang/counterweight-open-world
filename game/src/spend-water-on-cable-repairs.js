// R: spend water on cable repairs. Overloaded winches wear the
// one cable; worn cable adds sway and price until repaired.
import { spendWater } from "./tick-the-storm-clock-and-water-ledger.js";

export const REPAIR_COST = 10;
export const WEAR_WARN = 8;

export function cableState(state) {
  const wear = state.cart.wear;
  return {
    wear: +wear.toFixed(1),
    status: wear >= WEAR_WARN ? "frayed — repair soon" : wear >= 4 ? "worn" : "sound",
    repairCost: REPAIR_COST,
  };
}

export function repairCable(state) {
  if (state.cart.wear < 0.5) return { ok: false, reason: "cable already sound" };
  const paid = spendWater(state, REPAIR_COST, "cable repair");
  if (!paid.ok) return paid;
  const before = state.cart.wear;
  state.cart.wear = 0;
  return { ok: true, repaired: +before.toFixed(1), water: state.cart.water };
}

// Worn cable taxes every winch until repaired: price surcharge
// and sway both read this, so deferring repair is a real choice.
export function wearSurcharge(state) {
  return state.cart.wear >= WEAR_WARN ? 3 : state.cart.wear >= 4 ? 1 : 0;
}

export function repairAdvice(state) {
  const c = cableState(state);
  if (c.wear < 0.5) return "cable sound — spend water on winches";
  if (state.cart.water < REPAIR_COST) return "earn water from a delivery, then repair";
  return `repair for ${REPAIR_COST} water before the next overloaded winch`;
}

// The repair kit pictured at the yard: toolbox, spare cable
// coil, splice clamps and wrench — the tool behind the verb.
export function drawRepairKit(ctx, x, groundY, u = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(u, u);
  ctx.fillStyle = "rgba(24,40,24,0.3)";
  ctx.beginPath(); ctx.ellipse(0, 4, 74, 11, 0, 0, 7); ctx.fill();
  // spare cable coil
  ctx.strokeStyle = "#3c3f45"; ctx.lineWidth = 7;
  [30, 21, 12].forEach((r) => {
    ctx.beginPath(); ctx.arc(-52, -26, r, 0, 7); ctx.stroke();
  });
  // toolbox with handle and clasp
  ctx.fillStyle = "#a03a2a";
  ctx.fillRect(-18, -44, 92, 44);
  ctx.fillStyle = "#7d2c1c";
  ctx.fillRect(-18, -44, 92, 12);
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(8, -44); ctx.quadraticCurveTo(28, -68, 48, -44); ctx.stroke();
  ctx.fillStyle = "#f6c65c";
  ctx.fillRect(20, -36, 16, 14);
  // wrench leaning on the box
  ctx.strokeStyle = "#8a8f98"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(82, 0); ctx.lineTo(64, -52); ctx.stroke();
  ctx.beginPath(); ctx.arc(62, -58, 11, 0.6, 5.4); ctx.stroke();
  // splice clamps in a row
  ctx.fillStyle = "#5a5e66";
  [-6, 14, 34].forEach((cx) => ctx.fillRect(cx, -12, 13, 9));
  ctx.restore();
}
