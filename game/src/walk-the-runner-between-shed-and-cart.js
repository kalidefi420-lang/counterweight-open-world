// On foot the tea runner walks the terraces (WASD/arrows);
// E mounts whichever vehicle is close — cable cart, hand
// trolley, or river boat. Flooded low path slows the walk.
export const WALK_SPEED = 215; // world px per second

export function moveRunner(state, keys, dt, flooded) {
  if (state.mode !== "foot") return { moved: 0 };
  let dx = 0, dy = 0;
  if (keys.left) dx -= 1;
  if (keys.right) dx += 1;
  if (keys.up) dy -= 1;
  if (keys.down) dy += 1;
  if (!dx && !dy) { state.runner.walk = 0; return { moved: 0 }; }
  const len = Math.hypot(dx, dy);
  const speed = WALK_SPEED * (flooded && state.runner.y > 800 ? 0.45 : 1);
  state.runner.x = clamp(state.runner.x + (dx / len) * speed * dt, 40, 1560);
  state.runner.y = clamp(state.runner.y + (dy / len) * speed * dt, 90, 960);
  state.runner.face = dx !== 0 ? Math.sign(dx) : state.runner.face;
  state.runner.walk += dt * 9;
  return { moved: speed * dt, flooded: flooded && state.runner.y > 800 };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function nearestVehicle(state) {
  const spots = [
    { mode: "cart", x: state.cart.x, y: state.cart.y, label: "cable cart" },
    { mode: "trolley", x: state.trolley.x, y: state.trolley.y, label: "hand trolley" },
    { mode: "boat", x: state.boat.x, y: state.boat.y, label: "river boat" },
  ];
  let best = null;
  for (const s of spots) {
    const d = Math.hypot(s.x - state.runner.x, s.y - state.runner.y);
    if (d < 120 && (!best || d < best.dist)) best = { ...s, dist: d };
  }
  return best;
}

export function toggleMount(state) {
  if (state.mode !== "foot") {
    const was = state.mode;
    state.mode = "foot";
    state.runner.x += 46; // step down beside the vehicle
    return { ok: true, dismounted: was, mode: "foot" };
  }
  const v = nearestVehicle(state);
  if (!v) return { ok: false, reason: "no vehicle close — walk to cart, trolley or boat" };
  state.mode = v.mode;
  state.runner.x = v.x; state.runner.y = v.y;
  return { ok: true, mounted: v.mode, label: v.label };
}
