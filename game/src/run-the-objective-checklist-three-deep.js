// The objective checklist, always three deep: one done, one
// now (priced), one next — so the task reads at thumbnail size.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { previewWinch } from "./winch-the-cart-up-the-chosen-terrace.js";
import { pill } from "./paint-the-diagonal-tea-terraces.js";

export function checklist(state) {
  const p = previewWinch(state);
  const left = 36 - state.delivered;
  const items = [
    { done: state.reconnected.length >= 12,
      text: `Reconnect stations ${state.reconnected.length}/12` },
    { done: false, now: true,
      text: state.ride
        ? `Riding to ${STATIONS[state.ride.to].name}…`
        : `Winch to ${STATIONS[state.chosen].name} (−${p.price} water)` },
    { done: left <= 0,
      text: left > 0 ? `Deliver ${left} tea loads before the bell` : "All 36 loads delivered" },
  ];
  return items;
}

export function checklistProgress(state) {
  const items = checklist(state);
  return {
    done: items.filter((i) => i.done).length,
    total: items.length,
    now: items.find((i) => i.now)?.text || "harvest complete",
    allDone: items.every((i) => i.done),
  };
}

export function nextAction(state) {
  if (state.ride) return `brace on the brake — counter-cart dropping to ${STATIONS[state.ride.to].name}`;
  if (state.cart.loads === 0 && state.shedLoads > 0 && state.cart.station !== 4) {
    return "cart empty — winch or walk to the Weigh Shed and hoist tea (L)";
  }
  if (state.cart.loads === 0 && state.shedLoads > 0) return "hoist tea loads aboard (L), watch the kilo gauge";
  const p = previewWinch(state);
  if (state.cart.water < p.price) return "low water — deliver for a cistern refill before winching";
  return `winch to ${STATIONS[state.chosen].name} for −${p.price} water (SPACE)`;
}

export function drawChecklist(ctx, state, x, y, maxItems = 3) {
  const items = checklist(state).slice(0, maxItems);
  ctx.save();
  pill(ctx, x, y, 330, 22 + items.length * 24, "rgba(255,248,230,0.92)");
  ctx.font = "bold 16px Arial";
  items.forEach((it, i) => {
    const yy = y + 30 + i * 24;
    ctx.fillStyle = it.done ? "#3d7a4c" : it.now ? "#b5442c" : "#6e5a44";
    ctx.fillText(it.done ? "✓" : it.now ? "▸" : "○", x + 14, yy);
    ctx.fillStyle = "#33261a";
    ctx.fillText(it.text, x + 36, yy);
  });
  ctx.restore();
}
