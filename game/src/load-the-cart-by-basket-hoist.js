// L at the weigh shed: the basket hoist swings one weighed load
// onto the cart. Kilos climb on the gauge in plain sight; the
// hoist itself is drawn working in the yard proof.
import { nextLoadKg } from "./weigh-every-tea-load-at-the-shed.js";
import { KILO_LIMIT, overloaded } from "./sag-the-cable-over-its-kilo-limit.js";
import { shadow, line } from "./paint-the-diagonal-tea-terraces.js";

export function loadTea(state) {
  if (state.shedLoads <= 0) return { ok: false, reason: "shed empty — all 36 loads hauled" };
  const kg = nextLoadKg(state);
  state.shedLoads -= 1;
  state.cart.loads += 1;
  state.cart.kg += kg;
  return { ok: true, addedKg: kg, cartKg: state.cart.kg, cartLoads: state.cart.loads,
           overLimit: overloaded(state.cart.kg), limit: KILO_LIMIT };
}

export function unloadTea(state) {
  if (state.cart.loads <= 0) return { ok: false, reason: "cart empty" };
  const kg = Math.round(state.cart.kg / state.cart.loads);
  state.cart.loads -= 1;
  state.cart.kg = Math.max(0, state.cart.kg - kg);
  state.shedLoads += 1;
  return { ok: true, removedKg: kg, cartKg: state.cart.kg };
}

// The hoist tool pictured behaving: timber A-frame, rope, pulley,
// and a tea basket mid-swing between shed stack and cart.
export function drawHoist(ctx, x, y, s, swing) {
  shadow(ctx, x, y + 6 * s, 90 * s, 14 * s);
  ctx.save();
  ctx.strokeStyle = "#6e4a2a"; ctx.lineCap = "round";
  ctx.lineWidth = 11 * s;
  line(ctx, x - 62 * s, y, x - 6 * s, y - 150 * s);
  line(ctx, x + 58 * s, y, x - 6 * s, y - 150 * s);
  ctx.lineWidth = 8 * s;
  line(ctx, x - 44 * s, y - 52 * s, x + 40 * s, y - 52 * s);
  // jib arm reaching over the cart
  ctx.lineWidth = 10 * s;
  line(ctx, x - 6 * s, y - 150 * s, x + 96 * s, y - 128 * s);
  // pulley wheel
  ctx.fillStyle = "#3c3f45";
  ctx.beginPath(); ctx.arc(x + 92 * s, y - 124 * s, 13 * s, 0, 7); ctx.fill();
  ctx.fillStyle = "#c8b280";
  ctx.beginPath(); ctx.arc(x + 92 * s, y - 124 * s, 5 * s, 0, 7); ctx.fill();
  // rope + swinging basket of tea
  const bx = x + 92 * s + Math.sin(swing) * 16 * s;
  const by = y - 52 * s + Math.cos(swing) * 4 * s;
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3.5 * s;
  line(ctx, x + 92 * s, y - 124 * s, bx, by - 26 * s);
  ctx.fillStyle = "#a9743c";
  ctx.beginPath();
  ctx.moveTo(bx - 30 * s, by - 26 * s); ctx.lineTo(bx + 30 * s, by - 26 * s);
  ctx.lineTo(bx + 22 * s, by + 14 * s); ctx.lineTo(bx - 22 * s, by + 14 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7d5327"; ctx.lineWidth = 3 * s;
  for (let i = -1; i <= 1; i++) line(ctx, bx + i * 16 * s, by - 26 * s, bx + i * 12 * s, by + 14 * s);
  // green tea heaped in the basket
  ctx.fillStyle = "#4c8a42";
  ctx.beginPath(); ctx.ellipse(bx, by - 28 * s, 28 * s, 11 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#67a854";
  ctx.beginPath(); ctx.ellipse(bx - 10 * s, by - 34 * s, 15 * s, 8 * s, 0, 0, 7); ctx.fill();
  ctx.restore();
}
