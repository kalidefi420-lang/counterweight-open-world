// Thirty-six individually weighed tea loads wait at the shed.
// Kilos are pictured on the gauge before you ride, so an
// overloaded cable is always the player's own arithmetic.
export const LOADS = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  kg: 22 + ((i * 7 + 5) % 13), // 22..34 kg, deterministic
  grade: i % 5 === 0 ? "first-flush" : i % 3 === 0 ? "golden" : "house",
}));

export function nextLoadKg(state) {
  if (state.shedLoads <= 0) return 0;
  const idx = (36 - state.shedLoads) % 36;
  return LOADS[idx].kg;
}

export function totalShedKg(state) {
  let sum = 0;
  for (let i = 0; i < state.shedLoads; i++) sum += LOADS[(36 - state.shedLoads + i) % 36].kg;
  return sum;
}

export function weighSummary(state) {
  return { atShed: state.shedLoads, nextKg: nextLoadKg(state), shedKg: totalShedKg(state) };
}

// How many of the shed loads fit under the cable limit from the
// current cart load — the loading decision in one number.
export function loadsThatFit(state, limit = 120) {
  let kg = state.cart.kg, n = 0;
  while (n < state.shedLoads) {
    const next = LOADS[(36 - state.shedLoads + n) % 36].kg;
    if (kg + next > limit) break;
    kg += next; n += 1;
  }
  return { loads: n, kgAfter: kg, headroom: limit - kg };
}

export function gradeCounts(state) {
  const counts = { "first-flush": 0, golden: 0, house: 0 };
  for (let i = 0; i < state.shedLoads; i++) {
    counts[LOADS[(36 - state.shedLoads + i) % 36].grade] += 1;
  }
  return counts;
}

// Beam scale pictured at the weigh shed: post, beam tilting
// with the next load, pan with a tea chest, counterweights.
export function drawBeamScale(ctx, state, x, groundY, u = 1) {
  const kg = nextLoadKg(state);
  const tilt = Math.min(0.16, kg / 220);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(u, u);
  ctx.fillStyle = "rgba(24,40,24,0.3)";
  ctx.beginPath(); ctx.ellipse(0, 4, 86, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5f4128"; ctx.lineCap = "round"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -132); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(0, -34); ctx.lineTo(34, 0); ctx.stroke();
  ctx.save();
  ctx.translate(0, -132);
  ctx.rotate(tilt);
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-96, 0); ctx.lineTo(96, 0); ctx.stroke();
  // left pan with tea chest, right pan with iron weights
  ctx.lineWidth = 3.4; ctx.strokeStyle = "#4a3826";
  [[-96, -1], [96, 1]].forEach(([px]) => {
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px - 24, 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + 24, 44); ctx.stroke();
    ctx.fillStyle = "#8a6a42";
    ctx.beginPath(); ctx.ellipse(px, 48, 32, 8, 0, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "#b07c42";
  ctx.fillRect(-122, 8, 52, 38);
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 3;
  ctx.strokeRect(-122, 8, 52, 38);
  ctx.fillStyle = "#2e6e4e";
  ctx.beginPath(); ctx.ellipse(-96, 27, 9, 7, -0.6, 0, 7); ctx.fill();
  ctx.fillStyle = "#3c3f45";
  [[84, 30, 13], [108, 32, 11], [96, 14, 10]].forEach(([wx, wy, wr]) => {
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, 7); ctx.fill();
  });
  ctx.restore();
  ctx.fillStyle = "#3c3f45";
  ctx.beginPath(); ctx.arc(0, -132, 8, 0, 7); ctx.fill();
  ctx.restore();
  return kg;
}
