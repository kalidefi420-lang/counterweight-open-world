// The one cable has a kilo limit. Under it the cable holds a
// gentle curve; over it the sag deepens fast, wear climbs, and
// the gauge reds — pictured truth, not a hidden stat.
export const KILO_LIMIT = 120;

export function overloaded(kg) {
  return kg > KILO_LIMIT;
}

export function sagPx(kg) {
  if (kg <= KILO_LIMIT) return 4 + kg * 0.07;
  return 4 + KILO_LIMIT * 0.07 + (kg - KILO_LIMIT) * 0.95;
}

export function sagStatus(kg) {
  if (kg > KILO_LIMIT) return "OVER LIMIT — cable sagging";
  if (kg > KILO_LIMIT * 0.85) return "near limit";
  return "cable true";
}

// Wear added by one winch at this load; repairs spend water.
export function wearForWinch(kg) {
  return overloaded(kg) ? 3 + (kg - KILO_LIMIT) / 8 : 0.6;
}

export function cableReport(state) {
  const kg = state.cart.kg;
  return {
    kg, limit: KILO_LIMIT, headroom: KILO_LIMIT - kg,
    sag: +sagPx(kg).toFixed(1), status: sagStatus(kg),
    wearNextWinch: +wearForWinch(kg).toFixed(2),
    advice: overloaded(kg) ? "unload a chest or trim before winching"
      : kg > KILO_LIMIT * 0.85 ? "near limit — brake set, flag steady"
      : "cable true — winch when ready",
  };
}

// Pictured sag preview: the cable curve at current kilos drawn
// between two anchor points, red when over the limit. Used by
// the yard gauge scene and free-play route rendering checks.
export function drawSagPreview(ctx, ax, ay, bx, by, kg) {
  const sag = sagPx(kg) * 2.2;
  ctx.save();
  ctx.strokeStyle = overloaded(kg) ? "#c62f22" : "#33261a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag, bx, by);
  ctx.stroke();
  ctx.fillStyle = "#3c3f45";
  [ax, bx].forEach((x, i) => {
    ctx.beginPath(); ctx.arc(x, i ? by : ay, 8, 0, 7); ctx.fill();
  });
  // kilo ticks hanging from the lowest point
  const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag * 0.92;
  ctx.strokeStyle = "rgba(51,38,26,0.7)";
  ctx.lineWidth = 2.4;
  const ticks = Math.round(kg / 20);
  for (let i = 0; i < ticks; i++) {
    ctx.beginPath();
    ctx.moveTo(mx - 30 + i * 12, my + 4);
    ctx.lineTo(mx - 30 + i * 12, my + 16);
    ctx.stroke();
  }
  ctx.restore();
  return sag;
}
