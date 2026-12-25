// THE mechanic: SPACE winches your cart up to the chosen
// terrace; the loaded counter-cart drops toward that same
// station on the other cable run. Price is paid in water up
// front, wear accrues, and the ride state drives the animation.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { winchPrice } from "./price-the-winch-in-water-and-tea.js";
import { wearForWinch, overloaded } from "./sag-the-cable-over-its-kilo-limit.js";
import { swaySurcharge } from "./trim-the-water-tank-for-the-storm-run.js";

export function previewWinch(state) {
  const surcharge = swaySurcharge(state);
  return {
    from: state.cart.station,
    to: state.chosen,
    price: winchPrice(state.cart.station, state.chosen, state.cart.kg, surcharge),
    surcharge,
    overloaded: overloaded(state.cart.kg),
    counterTo: state.chosen,
  };
}

export function startWinch(state) {
  if (state.ride) return { ok: false, reason: "already winching" };
  const p = previewWinch(state);
  if (p.from === p.to) return { ok: false, reason: "choose another station first" };
  if (state.cart.water < p.price) return { ok: false, reason: "not enough water", price: p.price };
  state.cart.water -= p.price;
  state.cart.wear += wearForWinch(state.cart.kg);
  state.cart.brake = false; // winch crew releases the brake to ride
  const A = STATIONS[p.from], B = STATIONS[p.to];
  state.ride = {
    from: p.from, to: p.to, t: 0,
    dur: Math.max(1.6, Math.hypot(B.x - A.x, B.y - A.y) / 190),
    price: p.price,
    counterFrom: { x: state.counter.x, y: state.counter.y },
  };
  state.abandoned = p.from; // the station you leave keeps the X
  state.counter.ghost = false;
  return { ok: true, ...p, abandoned: p.from };
}

export function winchReport(state) {
  const p = previewWinch(state);
  return {
    ...p,
    fromName: STATIONS[p.from].name,
    toName: STATIONS[p.to].name,
    affordable: state.cart.water >= p.price,
    verdict: state.ride ? "winching — counter-cart dropping"
      : p.from === p.to ? "choose another station (click or TAB)"
      : state.cart.water < p.price ? `need ${p.price} water, have ${state.cart.water} — deliver to refill`
      : p.overloaded ? `overloaded cable will sag — winch for −${p.price} water or unload`
      : `winch ${STATIONS[p.from].name} → ${STATIONS[p.to].name} for −${p.price} water; counter-cart drops to ${STATIONS[p.to].name}`,
  };
}
