// The storm clock counts down to the final bell; as it falls
// the storm and river gauge rise. The water ledger is the one
// currency: winches, swaps, trims and repairs all spend it.
export const RUN_SECONDS = 600; // 10:00 to the storm bell

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function stormAt(timer) {
  return +(1 - Math.max(0, timer) / RUN_SECONDS).toFixed(3);
}

export function tickClock(state, dt) {
  if (state.over || state.won) return { timer: state.timer };
  state.time += dt;
  state.timer = Math.max(0, state.timer - dt);
  state.storm = Math.max(state.storm, stormAt(state.timer));
  state.gauge = Math.min(1, 0.18 + state.storm * 0.85);
  if (state.timer <= 0) state.over = true;
  return { timer: state.timer, storm: state.storm, gauge: state.gauge, over: state.over };
}

export function spendWater(state, amount, why) {
  if (state.cart.water < amount) return { ok: false, reason: `not enough water for ${why}` };
  state.cart.water -= amount;
  state.waterSpent = (state.waterSpent || 0) + amount;
  return { ok: true, water: state.cart.water, why };
}

export function earnWater(state, amount) {
  // Deliveries refill the tank from station cisterns.
  state.cart.water = Math.min(140, state.cart.water + amount);
  return state.cart.water;
}

export function ledgerReport(state) {
  return {
    water: state.cart.water,
    spent: state.waterSpent || 0,
    tank: state.cart.tank,
    clock: fmtClock(state.timer),
    stormPct: Math.round(state.storm * 100),
    gaugePct: Math.round(state.gauge * 100),
    phase: state.timer > 400 ? "late harvest, storm gathering"
      : state.timer > 180 ? "wind rising, gauge climbing"
      : state.timer > 0 ? "storm run — trim, brake, flag-steady"
      : "final bell rung",
  };
}

// Water ledger pictured as a tank-side gauge in free play:
// blue fill is spendable water, tick marks are winch prices.
export function drawWaterLedger(ctx, state, x, y, w = 220) {
  const frac = Math.max(0, Math.min(1, state.cart.water / 140));
  ctx.save();
  ctx.fillStyle = "rgba(255,248,230,0.92)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 34, 10); ctx.fill();
  ctx.fillStyle = "#2e8b96";
  if (frac > 0) {
    ctx.beginPath(); ctx.roundRect(x + 3, y + 3, Math.max(14, (w - 6) * frac), 28, 8); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,248,230,0.85)";
  ctx.lineWidth = 2.4;
  [14, 28, 42].forEach((price) => {
    const tx = x + (price / 140) * w;
    ctx.beginPath(); ctx.moveTo(tx, y + 5); ctx.lineTo(tx, y + 29); ctx.stroke();
  });
  ctx.fillStyle = "#33261a";
  ctx.font = "bold 15px Arial";
  ctx.fillText(`water ${state.cart.water}`, x + 12, y + 22);
  ctx.restore();
  return frac;
}
