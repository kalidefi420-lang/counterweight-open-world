// Thirty-six tea loads total (12 terraces x 3). Delivering the
// cart's loads at a station reconnects it, banks score, and
// builds the streak; counts always sum back to 36.
import { reconnect, syncCharted } from "./chart-the-hillside-as-stations-reconnect.js";

export const TOTAL_LOADS = 36;
export const LOADS_PER_TERRACE = 3;

export function loadsAudit(state) {
  const sum = state.delivered + state.cart.loads + state.shedLoads;
  return { total: TOTAL_LOADS, delivered: state.delivered, onCart: state.cart.loads,
           atShed: state.shedLoads, sum, coherent: sum === TOTAL_LOADS };
}

export function deliverLoads(state, stationId) {
  const loads = state.cart.loads;
  const kg = state.cart.kg;
  const newly = reconnect(state, stationId);
  if (loads > 0) {
    state.delivered += loads;
    state.streak += 1;
    state.score += loads * 120 + kg * 2 + (newly ? 250 : 0) + state.streak * 25;
  } else {
    state.streak = 0;
    if (newly) state.score += 250;
  }
  state.cart.loads = 0;
  state.cart.kg = 0;
  syncCharted(state);
  return { loads, kg, newlyReconnected: newly, delivered: state.delivered };
}

// Delivery forecast: trips still needed at current cart capacity
// and whether the storm clock plausibly allows them.
export function deliveryForecast(state) {
  const remaining = TOTAL_LOADS - state.delivered - state.cart.loads;
  const perTrip = Math.max(1, Math.floor(120 / 28)); // ~4 loads under limit
  const trips = Math.ceil(Math.max(0, remaining) / perTrip);
  return {
    remaining, tripsNeeded: trips,
    loadsPerTerrace: LOADS_PER_TERRACE,
    paceVerdict: trips === 0 ? "final delivery aboard"
      : state.timer > trips * 55 ? "pace beats the storm bell"
      : "tight — skip swaps, trim once, ride direct",
  };
}

export function haulReport(state) {
  const audit = loadsAudit(state);
  return {
    ...audit,
    perTerrace: `${LOADS_PER_TERRACE} loads x 12 terraces`,
    streak: state.streak,
    score: state.score,
    forecast: deliveryForecast(state),
  };
}

// Load badge pictured on the cart deck edge: chest count pips
// that fill as the hoist loads, empty pips show headroom.
export function drawLoadPips(ctx, state, x, y) {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < state.cart.loads ? "#b07c42" : "rgba(255,248,230,0.55)";
    ctx.strokeStyle = "#6e4a2a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x + i * 26, y, 21, 17, 4); ctx.fill(); ctx.stroke();
    if (i < state.cart.loads) {
      ctx.fillStyle = "#2e6e4e";
      ctx.beginPath(); ctx.ellipse(x + i * 26 + 10, y + 8, 5, 4, -0.6, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
