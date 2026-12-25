// Camera: the cover and atlas show the whole diagonal world
// (1600x1000 into 1280x800); yard and storm proofs move closer
// to the action while keeping the route in frame. In free play
// the view eases after the runner/cart.
export function makeView(mode, focus) {
  let scale = 0.8, ox = 0, oy = 0;
  if (mode === "atlas") { scale = 0.72; ox = 26; oy = 34; }
  if (mode === "yard") { scale = 1.02; ox = 640 - focus.x * scale; oy = 430 - focus.y * scale; }
  if (mode === "storm") { scale = 1.0; ox = 620 - focus.x * scale; oy = 400 - focus.y * scale; }
  if (mode === "follow") {
    scale = 0.92;
    ox = clamp(640 - focus.x * scale, 1280 - 1600 * scale, 0);
    oy = clamp(400 - focus.y * scale, 800 - 1000 * scale, 0);
  }
  return {
    scale, ox, oy, mode,
    toScreen(x, y) { return { x: x * scale + ox, y: y * scale + oy }; },
    toWorld(x, y) { return { x: (x - ox) / scale, y: (y - oy) / scale }; },
  };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function viewForState(state) {
  if (state.atlas) return makeView("atlas");
  if (state.shot === "yard") return makeView("yard", { x: 622, y: 624 });
  if (state.shot === "storm") return makeView("storm", { x: 1240, y: 290 });
  if (state.shot === "cover") return makeView("cover");
  const focus = state.mode === "cart" || state.ride
    ? { x: state.cart.x, y: state.cart.y }
    : { x: state.runner.x, y: state.runner.y };
  return makeView("follow", focus);
}

// Which named place the camera is showing — used for the
// free-play place caption and distinct-scene auditing.
export function cameraPlace(state) {
  if (state.atlas || state.shot === "atlas") return "summit overlook map board";
  if (state.shot === "yard") return "weigh-shed yard close-up";
  if (state.shot === "storm") return "storm summit ridge";
  if (state.shot === "cover") return "mid-hill crossing, whole diagonal";
  const x = state.runner.x;
  return x < 420 ? "river bank" : x < 800 ? "lower terraces"
    : x < 1120 ? "drying-shed hill" : "summit ridge";
}

export function visibleStations(view) {
  const ids = [];
  for (let id = 0; id < 12; id++) {
    // station world positions along the diagonal, mirrored here
    // only as a bounds check against the view transform
    const wx = 140 + id * 117, wy = 892 - id * 64;
    const p = view.toScreen(wx, wy);
    if (p.x > -90 && p.x < 1370 && p.y > -90 && p.y < 890) ids.push(id);
  }
  return ids;
}

export function easeView(current, target, dt) {
  const k = Math.min(1, dt * 3.2);
  const scale = current.scale + (target.scale - current.scale) * k;
  const ox = current.ox + (target.ox - current.ox) * k;
  const oy = current.oy + (target.oy - current.oy) * k;
  return {
    scale, ox, oy, mode: target.mode,
    toScreen(x, y) { return { x: x * scale + ox, y: y * scale + oy }; },
    toWorld(x, y) { return { x: (x - ox) / scale, y: (y - oy) / scale }; },
  };
}
