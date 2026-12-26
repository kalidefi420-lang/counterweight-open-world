// COUNTERWEIGHT — 12 tea terraces, 36 loads, 1 cable.
// Winching your cart up one terrace drops the loaded
// counter-cart toward the station you must reach next.
// Open-world canvas game: walk, mount cart/trolley/boat,
// choose stations in any order, price every winch in water,
// brake and trim against the storm, beat the Tea Master.
// This file wires the sentence-named systems together and
// stages each scene foreground-large: hero and cart low in
// frame, ghost counter-cart and route journeying up-diagonal.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { canVisit } from "./climb-twelve-tea-terraces-in-any-order.js";
import { drawWorld, pill, labelTag } from "./paint-the-diagonal-tea-terraces.js";
import { drawAllStations } from "./raise-the-station-roofs-and-drying-sheds.js";
import { drawRunner } from "./draw-the-tea-runner-with-basket.js";
import { drawCart } from "./draw-the-cable-cart-and-counter-cart.js";
import { drawTrolley, drawBoat } from "./draw-the-hand-trolley-and-river-boat.js";
import { drawNetwork, drawRouteBetween } from "./draw-the-cable-route-to-the-next-station.js";
import { drawChecklist } from "./run-the-objective-checklist-three-deep.js";
import { drawNPCs, NPCS } from "./patrol-eight-named-tea-folk.js";
import { startWinch, previewWinch } from "./winch-the-cart-up-the-chosen-terrace.js";
import { drawRedX, ghostTarget } from "./ghost-the-counter-cart-at-the-abandoned-station.js";
import { tickRide } from "./ride-the-cart-between-stations.js";
import { moveRunner, toggleMount, nearestVehicle } from "./walk-the-runner-between-shed-and-cart.js";
import { chooseByClick, cycleChoice } from "./choose-the-next-station-by-mouse.js";
import { viewForState } from "./follow-the-camera-across-the-terraces.js";
import { loadTea, drawHoist } from "./load-the-cart-by-basket-hoist.js";
import { toggleBrake, applyRoll } from "./brake-the-cart-before-the-descent.js";
import { trimTank, swayAmount } from "./trim-the-water-tank-for-the-storm-run.js";
import { repairCable, drawRepairKit } from "./spend-water-on-cable-repairs.js";
import { drawBeamScale } from "./weigh-every-tea-load-at-the-shed.js";
import { drawChartedBar } from "./chart-the-hillside-as-stations-reconnect.js";
import { drawWaterLedger } from "./tick-the-storm-clock-and-water-ledger.js";
import { drawFlood, pathFlooded, gaugeRed } from "./flood-the-low-path-when-the-gauge-reds.js";
import { flagSteady, drawFlags, flagsActive } from "./signal-with-flags-from-the-platform-end.js";
import { tickBoat, drawWake } from "./splash-the-boat-along-the-river-bank.js";
import { drawChestStack } from "./stack-tea-chests-at-the-weigh-shed.js";
import { drawKiloGauge } from "./read-the-kilo-gauge-before-you-ride.js";
import { drawGradeBadge, isWin } from "./grade-the-final-summit-delivery.js";
import { saveGame, loadGame } from "./save-the-station-order-between-sessions.js";
import { createState, applyShot } from "./open-the-late-harvest-crossing.js";
import { tickClock, fmtClock, earnWater } from "./tick-the-storm-clock-and-water-ledger.js";
import { tickRival, drawRivalCart, rivalEta } from "./race-the-tea-master-ghost-eta.js";
import { drawBellTower, bellState } from "./ring-the-storm-bell-at-the-summit.js";
import { drawClouds, drawRain } from "./roll-the-storm-clouds-over-the-ridge.js";
import { cableTone, winchClunk, bellToll, loadThud } from "./sound-the-cable-under-load.js";
import { drawPriceTag, pricedChoices, findLogLine } from "./price-the-winch-choice-on-the-ghost-cart.js";
import { countsStrip, titleCounts, auditCounts } from "./audit-the-harvest-before-the-final-bell.js";
import { drawMapBoard } from "./draw-the-overlook-map-board.js";
import { winchPrice } from "./price-the-winch-in-water-and-tea.js";
import { applyChoice } from "./swap-stations-at-a-priced-penalty.js";
import { weighSummary } from "./weigh-every-tea-load-at-the-shed.js";

export const state = createState();
const shotParam = typeof location !== "undefined"
  ? new URLSearchParams(location.search).get("shot") : null;
if (shotParam) applyShot(state, shotParam);
else if (typeof localStorage !== "undefined") loadGame(state, localStorage);

const canvas = typeof document !== "undefined" ? document.getElementById("game") : null;
const ctx = canvas ? canvas.getContext("2d") : null;
const keys = { left: false, right: false, up: false, down: false };

function persist() {
  if (!shotParam && typeof localStorage !== "undefined") saveGame(state, localStorage);
}
function say(line) { state.log = line; }

// ---------- player actions (each a named system) ----------
export function doWinch() {
  const near = state.mode === "cart" || nearestVehicle(state)?.mode === "cart";
  if (!near) { say("Walk to the cable cart and mount it (E) before winching."); return { ok: false }; }
  const r = startWinch(state);
  if (r.ok) {
    state.mode = "cart";
    say(`Winching to ${STATIONS[r.to].name} — counter-cart dropping to meet you.`);
    winchClunk(); cableTone(state.cart.kg);
  } else say(`Cannot winch: ${r.reason}.`);
  persist();
  return r;
}
export function doLoad() {
  const shed = STATIONS[4];
  const nearShed = Math.hypot(state.runner.x - shed.x, state.runner.y - shed.y) < 260
    || state.cart.station === 4;
  if (!nearShed) { say("Tea loads wait at the Weigh Shed — hoist them there (L)."); return { ok: false }; }
  const r = loadTea(state);
  if (r.ok) {
    say(`Hoist swung +${r.addedKg} kg aboard — gauge ${r.cartKg}/${r.limit} kg${r.overLimit ? ", cable sagging!" : "."}`);
    loadThud(); cableTone(state.cart.kg);
  } else say(r.reason);
  persist();
  return r;
}
export function doBrake() {
  const r = toggleBrake(state);
  say(r.brake ? "Brake set — cart held on the slope." : "Brake off — loaded cart will roll downhill!");
  persist(); return r;
}
export function doTrim() {
  const r = trimTank(state);
  say(r.ok ? `Tank trimmed to ${r.tank}% — sway ${r.swayBefore} → ${r.swayAfter}.`
           : `Cannot trim: ${r.reason}.`);
  persist(); return r;
}
export function doFlag() {
  flagSteady(state);
  say("Flags steady from the platform end — sway halved for the next winch.");
  persist();
}
export function doRepair() {
  const r = repairCable(state);
  say(r.ok ? `Cable repaired for 10 water — wear ${r.repaired} spliced out.`
           : `No repair: ${r.reason}.`);
  persist(); return r;
}
export function doChoose(id) {
  if (!canVisit(state, id)) { say("That station is under your cart — choose another."); return; }
  const r = applyChoice(state, id);
  if (r.ok) {
    say(r.penalty > 0
      ? `Swapped to ${STATIONS[id].name} for −${r.penalty} water; ${STATIONS[r.abandoned].name} abandoned under the red X.`
      : `Ghost counter-cart re-rigged at ${STATIONS[id].name}.`);
  } else say(`Cannot choose: ${r.reason}.`);
  persist();
}
// ---------- simulation ----------
function update(dt) {
  if (shotParam) { state.time += dt; return; } // presets hold exact counts
  tickClock(state, dt);
  tickRival(state, dt);
  tickBoat(state, dt);
  if (state.ride) {
    const r = tickRide(state, dt);
    if (r && r.arrived) {
      earnWater(state, 8 + r.loads * 4);
      say(r.loads > 0
        ? `Delivered ${r.loads} loads at ${STATIONS[r.station].name} — station reconnected, cistern refilled.`
        : `Arrived at ${STATIONS[r.station].name} empty — load tea at the Weigh Shed.`);
      if (isWin(state)) { state.won = true; bellToll(); }
      persist();
    }
  } else if (state.mode === "trolley") {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    state.trolley.x = Math.max(240, Math.min(980, state.trolley.x + dir * 190 * dt));
    state.runner.x = state.trolley.x - 150;
    state.runner.y = state.trolley.y;
    if (dir) state.runner.face = dir;
    state.runner.walk += dt * 8;
  } else if (state.mode === "foot") {
    moveRunner(state, keys, dt, pathFlooded(state));
  }
  // unbraked idle cart rolls back downhill toward the lower station
  if (!state.ride && !state.cart.brake && state.cart.station > 0) {
    const lower = STATIONS[state.cart.station - 1];
    const dx = lower.x - state.cart.x, dy = lower.y - state.cart.y;
    const len = Math.hypot(dx, dy) || 1;
    applyRoll(state, dt, { x: dx / len, y: dy / len });
  }
  if (state.over && !state.won) say("The storm bell rang — harvest graded as it stands.");
}

// ---------- HUD (one counter, one priced banner, task max 3) ----------
function countsPill(text) {
  ctx.save();
  ctx.font = "bold 17px Arial";
  const w = ctx.measureText(text).width + 34;
  pill(ctx, 18, 16, w, 38, "rgba(255,248,230,0.94)");
  if (gaugeRed(state)) {
    ctx.fillStyle = "#c62f22";
    ctx.beginPath(); ctx.arc(38, 35, 8, 0, 7); ctx.fill();
    ctx.fillStyle = "#33261a";
    ctx.fillText(text, 54, 41);
  } else {
    ctx.fillStyle = "#33261a";
    ctx.fillText(text, 35, 41);
  }
  ctx.restore();
  return w;
}
function findLogPill() {
  const text = findLogLine(state);
  ctx.save();
  ctx.font = "bold 15px Arial";
  const w = Math.min(760, ctx.measureText(text).width + 36);
  pill(ctx, 640 - w / 2 + 90, 730, w, 36, "rgba(51,38,26,0.88)");
  ctx.fillStyle = "#fff3d0";
  ctx.textAlign = "center";
  ctx.fillText(text, 730, 753);
  ctx.restore();
}
function tint(rgba) {
  ctx.save(); ctx.fillStyle = rgba; ctx.fillRect(0, 0, 1280, 800); ctx.restore();
}

// ---------- scenes ----------
function baseWorld(view, opts = {}) {
  drawWorld(ctx, state, view);
  drawFlood(ctx, state, view);
  drawNetwork(ctx, state, view);
  drawAllStations(ctx, state, view);
  if (opts.bell) drawBellTower(ctx, state, view);
  if (opts.flags) drawFlags(ctx, state, view);
  if (opts.npcs !== false) drawNPCs(ctx, state, view);
  if (opts.boat) {
    const b = view.toScreen(state.boat.x, state.boat.y);
    drawWake(ctx, state, view);
    drawBoat(ctx, b.x, b.y, 270, { loads: 2, bob: state.time * 2 });
  }
}

// destination station mark: gold landing ring + tall flag
function destinationMark(x, y, rx, poleX) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,246,224,0.9)"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.ellipse(x, y, rx, 31, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#e8a83a"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.ellipse(x, y, rx, 31, 0, 0, 7); ctx.stroke();
  ctx.restore();
  destinationFlag(y, poleX);
}

// tall destination flag, redrawn in front of the counter-cart
// so the bigger machine never hides the landing mark
function destinationFlag(y, poleX) {
  ctx.save();
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(poleX, y + 8); ctx.lineTo(poleX, y - 228); ctx.stroke();
  ctx.fillStyle = "#c62f22";
  ctx.beginPath();
  ctx.moveTo(poleX, y - 228); ctx.lineTo(poleX - 110, y - 196);
  ctx.lineTo(poleX, y - 162); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff3d0"; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.fillStyle = "#fff3d0";
  ctx.beginPath();
  ctx.moveTo(poleX, y - 206); ctx.lineTo(poleX - 68, y - 192);
  ctx.lineTo(poleX, y - 178); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCover(view) {
  baseWorld(view, { boat: true, npcs: false });
  drawRedX(ctx, 768, 566, 62); // abandoned signpost, subordinate
  destinationMark(1035, 458, 202, 1224);
  // natural destination mark only: the stone landing ring and
  // tall flag from destinationMark, no dashed target halo
  ctx.save();
  ctx.strokeStyle = "rgba(255,246,224,0.5)"; ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.ellipse(1035, 458, 232, 36, 0, 0, 7); ctx.stroke();
  ctx.restore();
  // cable attached pulley-to-pulley: hero cart -> ghost cart
  drawRouteBetween(ctx, state, { x: 675, y: 363 }, { x: 915, y: 181 });
  // No stacked chevrons: rise is pictured by the lifted cart,
  // dust below it, and the haul rope in the runner's hand.
  // ghost counter-cart at the chosen station, price on the machine
  drawCart(ctx, 1035, 350, 345, { loads: 3, tank: 72, brake: true, ghost: true,
           counter: true, cableY: 175, shadowY: 448 });
  destinationFlag(458, 1224);
  drawPriceTag(ctx, 1035, 432, previewWinch(state).price, true);
  labelTag(ctx, 1035, 482, "Storm Terrace", "rgba(255,248,230,0.94)", "#33261a", 17);
  // hero + cart foreground, crossing in motion, brake in hand;
  // warm halo separates the pair from the midground cluster
  ctx.save();
  const halo = ctx.createRadialGradient(560, 520, 40, 560, 520, 300);
  halo.addColorStop(0, "rgba(255,226,160,0.34)");
  halo.addColorStop(1, "rgba(255,226,160,0)");
  ctx.fillStyle = halo; ctx.fillRect(240, 200, 640, 560);
  ctx.restore();
  // rising motion: dust kicked below-left, speed arcs trailing
  ctx.save();
  ctx.fillStyle = "rgba(246,230,196,0.55)";
  [[330, 668, 54, 17], [392, 690, 68, 20], [288, 640, 38, 13]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.15, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = "rgba(255,246,224,0.75)"; ctx.lineCap = "round";
  [[318, 596, 428, 560], [306, 640, 430, 612], [348, 552, 448, 520]].forEach(([x1, y1, x2, y2]) => {
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 12, x2, y2); ctx.stroke();
  });
  ctx.restore();
  // cart lifted clear of its rail, dust below: rising, pictured
  drawCart(ctx, 540, 588, 388, { loads: state.cart.loads, tank: state.cart.tank,
           brake: true, cableY: 356, shadowY: 674 });
  // haul rope from the runner's far hand up to the ghost
  // pulley, sagging under its own weight: one rope, two carts
  ctx.save();
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 8.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(692, 475);
  ctx.quadraticCurveTo(818, 352, 915, 181); ctx.stroke();
  ctx.strokeStyle = "rgba(255,230,190,0.85)"; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(687, 475);
  ctx.quadraticCurveTo(813, 352, 910, 181); ctx.stroke();
  ctx.restore();
  drawRunner(ctx, 596, 574, 234, { pose: "brace", face: 1, lean: 0.05 });
  drawClouds(ctx, state, view);
  countsPill(`${countsStrip(state)} · ${fmtClock(state.timer)}`);
  drawChecklist(ctx, state, 18, 64, 3);
  findLogPill();
}

function drawYard(view) {
  baseWorld(view, {});
  tint("rgba(246,180,90,0.02)");
  // ghost counter-cart waiting up at Drying Loft, price attached
  destinationMark(828, 422, 152, 972);
  drawRouteBetween(ctx, state, { x: 630, y: 426 }, { x: 730, y: 195 });
  drawCart(ctx, 828, 322, 282, { loads: 3, tank: 64, brake: true, ghost: true,
           counter: true, cableY: 190, shadowY: 396 });
  drawPriceTag(ctx, 828, 402, previewWinch(state).price, true);
  // haul rope from the runner's hands up to the ghost pulley
  ctx.save();
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(668, 368); ctx.lineTo(730, 195); ctx.stroke();
  ctx.strokeStyle = "rgba(255,230,190,0.85)"; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(663, 368); ctx.lineTo(725, 195); ctx.stroke();
  ctx.restore();
  drawRedX(ctx, 955, 245, 58); // abandoned Cloud Terrace
  labelTag(ctx, 520, 300, "Weigh Shed", "rgba(255,248,230,0.94)", "#33261a", 17);
  // yard machines: trolley, chest pile, hoist tool working
  drawTrolley(ctx, 232, 638, 225, { loads: 2, face: 1 });
  drawChestStack(ctx, state, 1060, 668, 1.0);
  drawBeamScale(ctx, state, 928, 674, 0.82);
  drawRepairKit(ctx, 818, 696, 0.85);
  drawHoist(ctx, 712, 652, 1.05, Math.sin(state.time * 1.4) * 0.5);
  drawCart(ctx, 505, 600, 360, { loads: state.cart.loads, tank: state.cart.tank,
           brake: true, cableY: 420, shadowY: 652 });
  drawRunner(ctx, 586, 586, 216, { pose: "haul", face: 1, lean: -0.03 });
  drawClouds(ctx, state, view);
  countsPill(`${countsStrip(state)} · ${fmtClock(state.timer)}`);
  drawChecklist(ctx, state, 18, 64, 2);
  drawKiloGauge(ctx, state, 1120, 140, 82);
}

function drawStorm(view) {
  baseWorld(view, { bell: true, flags: true });
  tint("rgba(70,84,120,0.03)");
  const ab = view.toScreen(STATIONS[10].x, STATIONS[10].y);
  drawRedX(ctx, ab.x + 42, ab.y + 44, 64);
  destinationMark(985, 488, 196, 1168);
  drawRouteBetween(ctx, state, { x: 555, y: 416 }, { x: 865, y: 241 });
  // rival ghost cart racing on the parallel cable, pictured
  drawRivalCart(ctx, state, 880, 625, 260, 495);
  // counter-cart mid-drop toward the summit, price on it
  drawCart(ctx, 985, 380, 350, { loads: 3, tank: 48, brake: false, ghost: true,
           counter: true, cableY: 235, shadowY: 478 });
  destinationFlag(488, 1168);
  drawPriceTag(ctx, 985, 445, previewWinch(state).price, true);
  labelTag(ctx, 705, 150, "Summit Tea House", "rgba(255,248,230,0.94)", "#33261a", 17);
  drawCart(ctx, 430, 590, 360, { loads: state.cart.loads, tank: state.cart.tank,
           brake: true, cableY: 410, shadowY: 648 });
  // haul rope from the runner's hand up to the counter-cart
  // pulley, same natural rope as cover/yard
  ctx.save();
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 7.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(570, 486);
  ctx.quadraticCurveTo(730, 380, 865, 241); ctx.stroke();
  ctx.strokeStyle = "rgba(255,230,190,0.85)"; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(565, 486);
  ctx.quadraticCurveTo(725, 380, 860, 241); ctx.stroke();
  ctx.restore();
  drawRunner(ctx, 482, 576, 214, { pose: "brace", face: 1, lean: 0.04 });
  drawClouds(ctx, state, view);
  drawRain(ctx, state, 1);
  countsPill(`${countsStrip(state)} · ${fmtClock(state.timer)}`);
  drawChecklist(ctx, state, 18, 64, 2);
  // the one banner: next state + rival pressure
  ctx.save();
  ctx.font = "bold 17px Arial";
  const banner = `COUNTER-CART DROPPING · Tea Master ETA ${fmtClock(rivalEta(state))}`;
  const bw = ctx.measureText(banner).width + 36;
  pill(ctx, 760 - bw / 2, 16, bw, 38, "rgba(46,46,78,0.92)");
  ctx.fillStyle = "#f2ecd8"; ctx.textAlign = "center";
  ctx.fillText(banner, 760, 41);
  ctx.restore();
}

function drawAtlas(view) {
  baseWorld(view, { npcs: false });
  tint("rgba(246,170,140,0.02)");
  drawRouteBetween(ctx, state, { x: 636, y: 583 }, { x: 758, y: 372 });
  drawMapBoard(ctx, state, 742, 122, 468, 338);
  drawCart(ctx, 515, 725, 350, { loads: state.cart.loads, tank: state.cart.tank,
           brake: true, cableY: 577, shadowY: 772 });
  // hero standing ON the cart deck, pointing at the board route
  drawRunner(ctx, 558, 712, 222, { pose: "point", face: 1, tag: false });
  drawClouds(ctx, state, view);
  countsPill(`${titleCounts()} · ${auditCounts(state).stations} · ${auditCounts(state).loads}`);
}

function drawFree(view) {
  baseWorld(view, { bell: true, flags: flagsActive(state), boat: true });
  const cartP = view.toScreen(state.cart.x, state.cart.y);
  const ghost = ghostTarget(state);
  const ghostP = view.toScreen(ghost.x, ghost.y);
  drawRouteBetween(ctx, state,
    { x: cartP.x, y: cartP.y - 88 }, { x: ghostP.x, y: ghostP.y - 108 });
  if (state.abandoned != null) {
    const ab = view.toScreen(STATIONS[state.abandoned].x, STATIONS[state.abandoned].y);
    drawRedX(ctx, ab.x, ab.y, 58);
  }
  const trolleyP = view.toScreen(state.trolley.x, state.trolley.y);
  drawTrolley(ctx, trolleyP.x, trolleyP.y + 30, 230, { loads: state.trolley.loads });
  const shedP = view.toScreen(STATIONS[4].x + 210, STATIONS[4].y + 60);
  drawChestStack(ctx, state, shedP.x, shedP.y, 0.85);
  drawHoist(ctx, shedP.x - 190, shedP.y, 0.9, Math.sin(state.time * 1.4) * 0.5);
  drawCart(ctx, ghostP.x, ghostP.y + 42, 270, { loads: 3, tank: 70, brake: true,
           ghost: true, counter: true, cableY: ghostP.y - 108, shadowY: ghostP.y + 96 });
  drawPriceTag(ctx, ghostP.x, ghostP.y + 92, previewWinch(state).price, true);
  const alt = pricedChoices(state)[1];
  if (alt) {
    const ap = view.toScreen(STATIONS[alt.station].x, STATIONS[alt.station].y);
    drawPriceTag(ctx, ap.x, ap.y - 118, alt.price, false);
  }
  drawCart(ctx, cartP.x, cartP.y + 60, 320, { loads: state.cart.loads,
           tank: state.cart.tank, brake: state.cart.brake,
           cableY: cartP.y - 88, shadowY: cartP.y + 118 });
  const runP = view.toScreen(state.runner.x, state.runner.y);
  const pose = state.mode === "cart" ? "brace" : state.runner.walk ? "walk" : "point";
  drawRunner(ctx, state.mode === "cart" ? cartP.x + 26 : runP.x,
             state.mode === "cart" ? cartP.y + 60 : runP.y + 34,
             168, { pose, face: state.runner.face, walk: state.runner.walk });
  if (state.rival.station !== state.chosen) {
    const rp = view.toScreen(STATIONS[state.rival.station].x, STATIONS[state.rival.station].y);
    drawRivalCart(ctx, state, rp.x - 60, rp.y + 46, 215, rp.y - 80);
  }
  drawClouds(ctx, state, view);
  drawRain(ctx, state, 0.8);
  countsPill(`${countsStrip(state)} · ${fmtClock(state.timer)} · water ${state.cart.water}`);
  drawChecklist(ctx, state, 18, 64, 3);
  drawChartedBar(ctx, state, 18, 166, 330);
  drawWaterLedger(ctx, state, 18, 190, 220);
  labelTag(ctx, ghostP.x, ghostP.y - 132, STATIONS[state.chosen].name,
           "rgba(255,248,230,0.94)", "#33261a", 16);
  findLogPill();
  if (state.won || state.over) drawGradeBadge(ctx, state, 640, 330);
}

export function draw() {
  if (!ctx) return;
  const view = viewForState(state);
  ctx.clearRect(0, 0, 1280, 800);
  if (state.shot === "cover") drawCover(view);
  else if (state.shot === "yard") drawYard(view);
  else if (state.shot === "storm") drawStorm(view);
  else if (state.shot === "atlas" || state.atlas) drawAtlas(view);
  else drawFree(view);
  void NPCS; void weighSummary; void swayAmount; void bellState;
}

// ---------- input + loop ----------
if (canvas && typeof addEventListener !== "undefined") {
  const keyMap = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
                   ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (keyMap[k]) { keys[keyMap[k]] = true; e.preventDefault(); return; }
    if (k === "Tab") { e.preventDefault(); const r = cycleChoice(state, e.shiftKey ? -1 : 1);
      say(r.ok ? `Ghost counter-cart re-rigged at ${r.name}${r.penalty ? ` (−${r.penalty} water swap)` : ""}.`
               : `Cannot choose: ${r.reason}.`); persist(); }
    else if (k === "e") { const r = toggleMount(state);
      say(r.ok ? (r.mounted ? `Mounted the ${r.label}.` : `Stepped off the ${r.dismounted}.`) : r.reason); persist(); }
    else if (k === " ") { e.preventDefault(); doWinch(); }
    else if (k === "l") doLoad();
    else if (k === "c") doBrake();
    else if (k === "b") doTrim();
    else if (k === "f") doFlag();
    else if (k === "r") doRepair();
    else if (k === "m") { state.atlas = !state.atlas; }
  });
  addEventListener("keyup", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (keyMap[k]) keys[keyMap[k]] = false;
  });
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (1280 / rect.width);
    const sy = (e.clientY - rect.top) * (800 / rect.height);
    const r = chooseByClick(state, sx, sy, viewForState(state));
    say(r.ok ? `Ghost counter-cart re-rigged at ${r.name}${r.penalty ? ` (−${r.penalty} water swap)` : ""}.`
             : `No station there — click a roof or press TAB.`);
    persist();
  });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
