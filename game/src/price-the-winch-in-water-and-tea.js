// Every winch leg is priced in water (the counterweight tank you
// spend) and scaled by tea kilos on the cart. Twelve priced legs:
// each station to the next, summit wrapping back to the river.
import { STATIONS, stationDistance } from "./name-twelve-stations-on-the-atlas.js";

export const BASE_WATER = 6;

export function winchPrice(from, to, kg, swaySurcharge = 0) {
  if (from === to) return 0;
  const dist = stationDistance(from, to);
  return Math.round(BASE_WATER + dist / 55 + Math.max(0, kg) / 22) + swaySurcharge;
}

// The twelve-leg price table pictured on the atlas. Quoted at a
// standard 60 kg load so players can plan before loading.
export const LEGS = STATIONS.map((s, i) => {
  const to = (i + 1) % 12;
  return {
    from: i,
    to,
    label: `${s.name} → ${STATIONS[to].name}`,
    water: winchPrice(i, to, 60),
    dist: Math.round(stationDistance(i, to)),
  };
});

export function legPriceAt(from, kg) {
  return winchPrice(from, (from + 1) % 12, kg);
}

export function canAfford(state, price) {
  return state.cart.water >= price;
}

// Full price ladder from the cart's current station at current
// kilos — every destination priced, cheapest first. This is
// the decision table behind the pictured price tags.
export function priceLadder(state) {
  return LEGS.map((leg) => leg.from)
    .concat([11])
    .filter((id, i, arr) => arr.indexOf(id) === i && id !== state.cart.station)
    .map((id) => ({
      station: id,
      price: winchPrice(state.cart.station, id, state.cart.kg),
      needsReconnect: !state.reconnected.includes(id),
    }))
    .sort((a, b) => a.price - b.price);
}

export function cheapestReconnect(state) {
  return priceLadder(state).find((r) => r.needsReconnect) || null;
}

export function waterBudget(state) {
  const ladder = priceLadder(state);
  const avg = ladder.reduce((s, r) => s + r.price, 0) / Math.max(1, ladder.length);
  return {
    water: state.cart.water,
    averageLeg: +avg.toFixed(1),
    legsAffordable: Math.floor(state.cart.water / Math.max(1, avg)),
    verdict: state.cart.water < 14 ? "low water — deliver to refill at a cistern"
      : state.cart.water < 34 ? "enough for two careful legs"
      : "water healthy for swaps and storm surcharges",
  };
}

// Price ladder pictured as a small board in free play when the
// player holds the atlas key near a station — top three legs.
export function drawPriceLadder(ctx, state, x, y) {
  const rows = priceLadder(state).slice(0, 3);
  ctx.save();
  ctx.fillStyle = "rgba(255,248,230,0.94)";
  ctx.beginPath(); ctx.roundRect(x, y, 252, 34 + rows.length * 26, 12); ctx.fill();
  ctx.strokeStyle = "rgba(74,56,38,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, 252, 34 + rows.length * 26, 12); ctx.stroke();
  ctx.fillStyle = "#33261a";
  ctx.font = "bold 15px Arial";
  ctx.fillText("Cheapest winches from here", x + 14, y + 23);
  ctx.font = "15px Arial";
  rows.forEach((r, i) => {
    ctx.fillStyle = r.needsReconnect ? "#8f3222" : "#4a3826";
    ctx.fillText(`−${r.price} water · station ${r.station + 1}${r.needsReconnect ? " · reconnect" : ""}`,
                 x + 14, y + 50 + i * 26);
  });
  ctx.restore();
  return rows;
}
