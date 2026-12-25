// Priced choices pictured on the machines themselves: the
// winch price rides on the ghost counter-cart, alternative
// stations carry their own smaller price tags, and the
// find-log sentence states the next state in plain words.
// One priced banner per scene — never a HUD price wall.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { winchPrice } from "./price-the-winch-in-water-and-tea.js";
import { previewWinch } from "./winch-the-cart-up-the-chosen-terrace.js";
import { pill } from "./paint-the-diagonal-tea-terraces.js";

// Chosen leg + two nearest alternative choices, each priced.
export function pricedChoices(state) {
  const p = previewWinch(state);
  const alts = STATIONS
    .filter((s) => s.id !== state.chosen && s.id !== state.cart.station)
    .map((s) => ({ station: s.id, name: s.name,
                   price: winchPrice(state.cart.station, s.id, state.cart.kg) }))
    .sort((a, b) => a.price - b.price)
    .slice(0, 2);
  return [
    { station: state.chosen, name: STATIONS[state.chosen].name, price: p.price, main: true },
    ...alts.map((a) => ({ ...a, main: false })),
  ];
}

export function drawPriceTag(ctx, x, y, price, main = true) {
  const text = main ? `WINCH −${price} water` : `−${price} water`;
  ctx.save();
  ctx.font = main ? "bold 21px Arial" : "bold 16px Arial";
  const w = ctx.measureText(text).width + (main ? 52 : 42);
  const h = main ? 40 : 31;
  pill(ctx, x - w / 2, y - h / 2, w, h, main ? "rgba(181,68,44,0.95)" : "rgba(255,248,230,0.94)");
  // water drop icon
  const dx = x - w / 2 + (main ? 22 : 18), dy = y;
  ctx.fillStyle = main ? "#bfe8f2" : "#2e8b96";
  ctx.beginPath();
  ctx.moveTo(dx, dy - 11);
  ctx.quadraticCurveTo(dx + 8, dy + 2, dx + 6, dy + 7);
  ctx.quadraticCurveTo(dx, dy + 12, dx - 6, dy + 7);
  ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 11);
  ctx.fill();
  ctx.fillStyle = main ? "#fff8e6" : "#33261a";
  ctx.textAlign = "center";
  ctx.fillText(text, x + (main ? 12 : 9), y + (main ? 7 : 6));
  ctx.restore();
  return { w, h, areaPct: +((w * h) / (1280 * 800) * 100).toFixed(2) };
}

export function findLogLine(state) {
  const chosen = STATIONS[state.chosen].name;
  if (state.ride) {
    return `Counter-cart dropping to ${chosen} — hold the brake, mind the storm.`;
  }
  if (state.abandoned != null) {
    return `Ghost counter-cart waits at ${chosen}; ${STATIONS[state.abandoned].name} abandoned under the red X.`;
  }
  return `Ghost counter-cart waits at ${chosen} — winch and it drops to meet you.`;
}
