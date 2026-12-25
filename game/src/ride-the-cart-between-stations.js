// Riding the cable between stations: your cart travels the
// highlighted leg while the loaded counter-cart drops toward
// the chosen station on its parallel run. Arrival delivers.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { deliverLoads } from "./haul-thirty-six-tea-loads-to-the-stations.js";
import { sagPx } from "./sag-the-cable-over-its-kilo-limit.js";

export function ridePoint(ride, t, kg) {
  const A = STATIONS[ride.from], B = STATIONS[ride.to];
  const x = A.x + (B.x - A.x) * t;
  const y = A.y + (B.y - A.y) * t + Math.sin(t * Math.PI) * sagPx(kg);
  return { x, y };
}

export function counterPoint(state, t) {
  const ride = state.ride;
  const B = STATIONS[ride.to];
  const from = ride.counterFrom;
  // Counter-cart drops toward the chosen station, arriving as you do.
  return { x: from.x + (B.x - from.x) * t, y: from.y + (B.y - from.y) * t + Math.sin(t * Math.PI) * 10 };
}

export function tickRide(state, dt) {
  if (!state.ride) return null;
  const ride = state.ride;
  ride.t = Math.min(1, ride.t + dt / ride.dur);
  const p = ridePoint(ride, ride.t, state.cart.kg);
  state.cart.x = p.x; state.cart.y = p.y;
  const c = counterPoint(state, ride.t);
  state.counter.x = c.x; state.counter.y = c.y;
  state.routeProgress = ride.t;
  if (state.mode === "cart") { state.runner.x = p.x; state.runner.y = p.y; }
  if (ride.t >= 1) return finishRide(state);
  return { riding: true, t: ride.t };
}

export function finishRide(state) {
  const ride = state.ride;
  const B = STATIONS[ride.to];
  state.cart.station = ride.to;
  state.cart.x = B.x; state.cart.y = B.y;
  state.cart.brake = true; // crew sets the brake on arrival
  state.counter.station = ride.to;
  state.counter.x = B.x; state.counter.y = B.y;
  state.counter.ghost = false;
  state.ride = null;
  const delivered = deliverLoads(state, ride.to);
  return { arrived: true, station: ride.to, counterStation: state.counter.station, ...delivered };
}
