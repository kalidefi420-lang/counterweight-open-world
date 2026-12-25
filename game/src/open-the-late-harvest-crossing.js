// Opening the late-harvest crossing: the one state factory and
// the four reachable scene presets (?shot=cover|yard|storm|
// atlas) a player can also reach by playing — mid-crossing on
// the cover, weigh-shed yard, storm summit, overlook board.
// Counts in every preset audit coherent through the audit module.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { ridePoint } from "./ride-the-cart-between-stations.js";
import { syncCharted } from "./chart-the-hillside-as-stations-reconnect.js";

export function createState() {
  const s = {
    shot: null, atlas: false, mode: "foot",
    time: 12, timer: 600, storm: 0.06, gauge: 0.24,
    runner: { x: STATIONS[0].x + 60, y: STATIONS[0].y + 30, face: 1, walk: 0 },
    cart: { x: STATIONS[0].x, y: STATIONS[0].y, station: 0, kg: 0, loads: 0,
            water: 80, tank: 72, brake: true, trim: 0, flagUntil: 0, wear: 0, roll: 0 },
    counter: { station: 1, x: STATIONS[1].x, y: STATIONS[1].y, ghost: true },
    chosen: 1, chosenLocked: false, abandoned: null,
    reconnected: [0], delivered: 0, shedLoads: 36,
    charted: 8, routeProgress: 0,
    score: 0, streak: 0, waterSpent: 0,
    log: "Ghost counter-cart waits at Boat Steps — winch and it drops to meet you.",
    rival: { station: 3, eta: 520, progress: 0.2 },
    boat: { x: 255, y: 928, t: 0.12 },
    trolley: { x: STATIONS[4].x - 190, y: STATIONS[4].y + 52, station: 4, loads: 2 },
    ride: null, won: false, over: false,
  };
  syncCharted(s);
  return s;
}

function placeCart(state, stationId) {
  const st = STATIONS[stationId];
  state.cart.station = stationId;
  state.cart.x = st.x; state.cart.y = st.y;
}
function placeCounter(state, stationId, ghost) {
  const st = STATIONS[stationId];
  state.counter.station = stationId;
  state.counter.x = st.x; state.counter.y = st.y;
  state.counter.ghost = ghost;
}
function startRideAt(state, from, to, t) {
  const A = STATIONS[from], B = STATIONS[to];
  state.ride = { from, to, t, dur: 3.2, price: 18,
                 counterFrom: { x: STATIONS[to].x + 150, y: STATIONS[to].y - 120 } };
  const p = ridePoint(state.ride, t, state.cart.kg);
  state.cart.station = from;
  state.cart.x = p.x; state.cart.y = p.y;
  state.routeProgress = t;
  void A; void B;
}

// Cover: mid-crossing, Stone Steps -> Storm Terrace, price 18.
function coverState(state) {
  state.reconnected = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  state.delivered = 28; state.shedLoads = 4;
  state.cart.loads = 4; state.cart.kg = 118;
  state.cart.water = 64; state.cart.tank = 72; state.cart.brake = true;
  state.chosen = 9; state.chosenLocked = true; state.abandoned = 8;
  state.timer = 400; state.storm = 0.34; state.gauge = 0.47;
  state.score = 4820; state.streak = 4;
  state.rival = { station: 7, eta: 250, progress: 0.62 };
  state.mode = "cart";
  startRideAt(state, 6, 9, 0.38);
  placeCounter(state, 9, true);
  state.runner.x = state.cart.x; state.runner.y = state.cart.y;
}

// Yard: weigh-shed close-up, hoist loading, gauge 96/120.
function yardState(state) {
  state.reconnected = [0, 1, 2, 3, 4, 5];
  state.delivered = 19; state.shedLoads = 14;
  state.cart.loads = 3; state.cart.kg = 96;
  state.cart.water = 58; state.cart.tank = 64; state.cart.brake = true;
  state.chosen = 5; state.chosenLocked = true; state.abandoned = 3;
  state.timer = 330; state.storm = 0.45; state.gauge = 0.56;
  state.score = 3110; state.streak = 3;
  state.rival = { station: 6, eta: 330, progress: 0.5 };
  state.mode = "foot";
  placeCart(state, 4);
  placeCounter(state, 5, true);
  state.trolley = { x: STATIONS[4].x - 300, y: STATIONS[4].y + 66, station: 4, loads: 2 };
  state.runner.x = STATIONS[4].x - 40; state.runner.y = STATIONS[4].y + 58;
  state.routeProgress = 0.5;
}

// Storm: summit leg, counter-cart dropping, gauge red, rain.
function stormState(state) {
  state.reconnected = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  state.delivered = 33; state.shedLoads = 1;
  state.cart.loads = 2; state.cart.kg = 54;
  state.cart.water = 31; state.cart.tank = 38; state.cart.brake = true;
  state.cart.trim = 3;
  state.chosen = 11; state.chosenLocked = true; state.abandoned = 10;
  state.timer = 95; state.storm = 0.86; state.gauge = 0.91;
  state.score = 6940; state.streak = 7;
  state.rival = { station: 10, eta: 65, progress: 0.88 };
  state.mode = "cart";
  startRideAt(state, 10, 11, 0.5);
  // counter-cart mid-drop on its parallel run toward the summit
  state.counter.station = 11;
  state.counter.x = state.cart.x + 210;
  state.counter.y = state.cart.y - 96;
  state.counter.ghost = false;
  state.runner.x = state.cart.x; state.runner.y = state.cart.y;
}

// Overlook: same honest counts as cover, map board in-world.
function atlasState(state) {
  coverState(state);
  state.ride = null;
  state.routeProgress = 0.38;
  state.atlas = true;
  state.mode = "foot";
  placeCart(state, 6);
  placeCounter(state, 9, true);
  state.runner.x = STATIONS[6].x - 120;
  state.runner.y = STATIONS[6].y + 90;
}

export function applyShot(state, shot) {
  state.shot = shot;
  if (shot === "cover") coverState(state);
  else if (shot === "yard") yardState(state);
  else if (shot === "storm") stormState(state);
  else if (shot === "atlas") atlasState(state);
  syncCharted(state);
  return state;
}

export const SHOTS = ["cover", "yard", "storm", "atlas"];
