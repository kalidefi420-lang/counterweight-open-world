// F: signal with flags from the platform end. A steady-flag
// window halves storm sway for the next winch — pictured as two
// big signal flags snapping over the chosen station.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { line } from "./paint-the-diagonal-tea-terraces.js";

export const FLAG_WINDOW = 25; // seconds of steadied cable

export function flagSteady(state) {
  state.cart.flagUntil = state.time + FLAG_WINDOW;
  return { ok: true, until: state.cart.flagUntil, window: FLAG_WINDOW };
}

export function flagsActive(state) {
  return state.time < state.cart.flagUntil;
}

export function flagReport(state) {
  const left = Math.max(0, state.cart.flagUntil - state.time);
  return {
    active: flagsActive(state),
    secondsLeft: Math.round(left),
    station: STATIONS[state.chosen].name,
    verdict: flagsActive(state)
      ? `flags steady at ${STATIONS[state.chosen].name} — sway halved for ${Math.round(left)}s`
      : "no flag signal — press F before a storm winch",
  };
}

// Hand flags pictured in the runner's grip during the signal:
// two small pennants on sticks, snapped by the storm wind.
export function drawHandFlags(ctx, x, y, u, time, active) {
  const wave = Math.sin(time * (active ? 9 : 4)) * 6 * u;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#5f4128";
  ctx.lineWidth = 4.5 * u;
  ctx.lineCap = "round";
  line(ctx, 0, 0, -26 * u, -62 * u);
  line(ctx, 10 * u, 2 * u, 34 * u, -56 * u);
  const pennant = (px, py, dir, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + dir * 30 * u, py + wave, px + dir * 48 * u, py + 10 * u + wave);
    ctx.lineTo(px, py + 20 * u);
    ctx.closePath(); ctx.fill();
  };
  pennant(-26 * u, -62 * u, -1, "#c62f22");
  pennant(34 * u, -56 * u, 1, "#e8a33d");
  ctx.restore();
}

export function drawFlags(ctx, state, view) {
  const s = STATIONS[state.chosen];
  const p = view.toScreen(s.x + 86, s.y - 6);
  const sc = view.scale;
  const wave = Math.sin(state.time * 6) * (flagsActive(state) ? 7 : 3);
  ctx.save();
  ctx.strokeStyle = "#5a4230"; ctx.lineWidth = 5 * sc; ctx.lineCap = "round";
  line(ctx, p.x, p.y, p.x, p.y - 118 * sc);
  const cols = ["#c62f22", "#e8a33d"];
  cols.forEach((c, i) => {
    const fy = p.y - (112 - i * 34) * sc;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(p.x, fy);
    ctx.quadraticCurveTo(p.x + 34 * sc, fy + wave * sc, p.x + 58 * sc, fy + 9 * sc + wave * sc);
    ctx.lineTo(p.x, fy + 24 * sc);
    ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}
