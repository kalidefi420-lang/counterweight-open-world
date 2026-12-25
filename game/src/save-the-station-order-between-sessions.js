// Save/resume: station order, counts and ledger persist in
// localStorage between sessions. Storage is injected so the
// logic test can prove the round-trip without a browser.
const KEY = "counterweight-save-v2";

export function serialize(state) {
  return JSON.stringify({
    reconnected: state.reconnected, delivered: state.delivered,
    shedLoads: state.shedLoads, chosen: state.chosen, abandoned: state.abandoned,
    cart: { station: state.cart.station, kg: state.cart.kg, loads: state.cart.loads,
            water: state.cart.water, tank: state.cart.tank, wear: state.cart.wear },
    counterStation: state.counter.station,
    timer: state.timer, score: state.score, streak: state.streak,
    runner: { x: state.runner.x, y: state.runner.y },
  });
}

export function deserialize(json, state) {
  if (!json) return false;
  try {
    const d = JSON.parse(json);
    if (!Array.isArray(d.reconnected) || typeof d.delivered !== "number") return false;
    state.reconnected = d.reconnected.slice(0, 12);
    state.delivered = d.delivered;
    state.shedLoads = d.shedLoads;
    state.chosen = d.chosen; state.abandoned = d.abandoned;
    Object.assign(state.cart, d.cart);
    state.counter.station = d.counterStation;
    state.timer = d.timer; state.score = d.score; state.streak = d.streak;
    state.runner.x = d.runner.x; state.runner.y = d.runner.y;
    return true;
  } catch { return false; }
}

export function saveGame(state, storage) {
  try { storage.setItem(KEY, serialize(state)); return true; } catch { return false; }
}

export function loadGame(state, storage) {
  try { return deserialize(storage.getItem(KEY), state); } catch { return false; }
}

export function clearSave(storage) {
  try { storage.removeItem(KEY); return true; } catch { return false; }
}

export function saveSummary(state) {
  return {
    reconnected: state.reconnected.length,
    delivered: state.delivered,
    chosen: state.chosen,
    abandoned: state.abandoned,
    timer: Math.round(state.timer),
    bytes: serialize(state).length,
    note: "station order, counts, ledger and runner position persist",
  };
}

export function hasSave(storage) {
  try { return !!storage.getItem(KEY); } catch { return false; }
}
