// Second verb: trim. Draining the counterweight tank (B) makes
// the cart ride steadier in storm wind but spends the water you
// winch with — a priced trade the player feels immediately.
export const TRIM_STEP = 14;      // tank points drained per press
export const TRIM_WATER_COST = 2; // ledger water spent per press

export function swayAmount(state) {
  const tankFactor = state.cart.tank / 100;         // fuller tank, more swing
  const flagFactor = state.time < state.cart.flagUntil ? 0.45 : 1;
  const brakeFactor = state.cart.brake ? 0.7 : 1;
  return +(state.storm * tankFactor * flagFactor * brakeFactor).toFixed(3);
}

// High sway adds a storm surcharge to the next winch price.
export function swaySurcharge(state) {
  const s = swayAmount(state);
  return s > 0.42 ? 3 : s > 0.3 ? 1 : 0;
}

export function trimTank(state) {
  if (state.cart.tank <= 18) return { ok: false, reason: "tank already trimmed low" };
  if (state.cart.water < TRIM_WATER_COST) return { ok: false, reason: "no water to trim with" };
  const before = swayAmount(state);
  state.cart.tank = Math.max(18, state.cart.tank - TRIM_STEP);
  state.cart.water -= TRIM_WATER_COST;
  state.cart.trim += 1;
  return { ok: true, swayBefore: before, swayAfter: swayAmount(state), tank: state.cart.tank };
}

export function trimReport(state) {
  const sway = swayAmount(state);
  return {
    tank: state.cart.tank, trims: state.cart.trim, sway,
    surcharge: swaySurcharge(state),
    verdict: sway > 0.42 ? "storm surcharge on next winch — trim or flag-steady"
      : sway > 0.3 ? "swaying — one trim steadies the cable"
      : "riding steady",
    canTrim: state.cart.tank > 18 && state.cart.water >= TRIM_WATER_COST,
  };
}

// Sway meter pictured beside the tank in free play: a pendulum
// whose swing angle is the real sway number, red past surcharge.
export function drawSwayMeter(ctx, state, x, y, r = 44) {
  const sway = swayAmount(state);
  const angle = Math.sin(state.time * 2.2) * sway * 0.9;
  ctx.save();
  ctx.fillStyle = "rgba(255,248,230,0.92)";
  ctx.beginPath(); ctx.roundRect(x - r - 10, y - 14, (r + 10) * 2, r + 34, 12); ctx.fill();
  ctx.strokeStyle = "rgba(74,56,38,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  ctx.strokeStyle = sway > 0.42 ? "#c62f22" : "#2e6e4e";
  ctx.lineWidth = 5; ctx.lineCap = "round";
  const bx = x + Math.sin(angle) * r, by = y + Math.cos(angle) * r * 0.92;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = sway > 0.42 ? "#c62f22" : "#2e6e8e";
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill();
  ctx.fillStyle = "#33261a";
  ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
  ctx.restore();
  return sway;
}
