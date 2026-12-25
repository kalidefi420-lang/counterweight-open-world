// Twelve station buildings, each a real place: stone platform,
// timber walls, big red tiled roof, warm window, and a regional
// prop — boat posts on the river, drying racks mid-hill, market
// awning and storm shutters on the ridge. Reconnected stations
// fly a green banner; the chosen station gets a gold ring.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { shadow, line, rng } from "./paint-the-diagonal-tea-terraces.js";

export function stationScreenSize(view) {
  return { w: 196 * view.scale, h: 128 * view.scale };
}

export function drawStation(ctx, state, view, st) {
  const p = view.toScreen(st.x, st.y);
  const u = view.scale;
  if (p.x < -170 || p.x > 1450 || p.y < -170 || p.y > 970) return;
  const reconnected = state.reconnected.includes(st.id);
  const chosen = state.chosen === st.id && !state.atlas;
  shadow(ctx, p.x + 6 * u, p.y + 34 * u, 104 * u, 17 * u);
  ctx.save();
  ctx.translate(p.x, p.y);
  // twelve places, not twelve stamps: size, facing and roof
  // pitch vary by station so the village reads hand-built
  const sizeVar = [0.86, 0.98, 0.9, 1.04, 1.08, 0.94, 0.88, 1.0, 1.06, 0.96, 1.02, 1.12][st.id];
  const flip = st.id % 3 === 1 ? -1 : 1;
  ctx.scale(u * 0.9 * sizeVar * flip, u * 0.9 * sizeVar);
  // stone platform: big alternating cream/grey/tan blocks with
  // dark gaps — a built terrace edge, readable at shrink
  ctx.fillStyle = "#6e6250";
  ctx.beginPath();
  ctx.moveTo(-108, 38); ctx.lineTo(108, 38); ctx.lineTo(90, 12); ctx.lineTo(-90, 12);
  ctx.closePath(); ctx.fill();
  const blockCols = ["#e2d3ac", "#a89a80", "#cbb98e", "#8a7f6e"];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = blockCols[(i + st.id) % 4];
    ctx.fillRect(-102 + i * 68, 18, 64, 17);
  }
  ctx.fillStyle = "#f2e4c4";
  ctx.fillRect(-92, 6, 184, 10);
  ctx.strokeStyle = "rgba(74,60,42,0.9)"; ctx.lineWidth = 3;
  ctx.strokeRect(-92, 6, 184, 10);
  const r = rng(300 + st.id * 17); void r;
  // one slim cable mast behind the roof (not a scaffold)
  ctx.strokeStyle = "#5f4128"; ctx.lineCap = "round"; ctx.lineWidth = 7;
  line(ctx, 58, 14, 58, -112);
  ctx.fillStyle = "#3c3f45";
  ctx.beginPath(); ctx.arc(58, -114, 8, 0, 7); ctx.fill();
  // walls: plaster tint varies by station (cream, peach, sage,
  // stone-blue) with a shaded side wall — twelve real places,
  // not twelve copies
  const wallCols = ["#e8d8b4", "#e0a878", "#a8c48a", "#8fb4c8", "#e8c0a0", "#c8b494", "#d8a8b8", "#9cc8b0"];
  ctx.fillStyle = wallCols[st.id % wallCols.length];
  ctx.fillRect(-62, -44, 124, 54);
  ctx.fillStyle = "rgba(90,64,40,0.35)";
  ctx.fillRect(34, -44, 28, 54);
  ctx.fillStyle = "#54371e";
  ctx.fillRect(-62, -44, 124, 9);
  ctx.fillRect(-62, 1, 124, 9);
  [-62, 53].forEach((x) => ctx.fillRect(x, -44, 9, 54));
  // door + warm window (lit when reconnected)
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(-14, -26, 28, 36);
  ctx.fillStyle = reconnected ? "#f6c65c" : "#7a8a96";
  ctx.fillRect(-50, -32, 24, 22);
  ctx.fillRect(28, -32, 24, 22);
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 3;
  ctx.strokeRect(-50, -32, 24, 22);
  ctx.strokeRect(28, -32, 24, 22);
  line(ctx, -38, -32, -38, -10);
  line(ctx, 40, -32, 40, -10);
  // big red tiled roof with ridge cap and tile rows
  ctx.fillStyle = st.roof;
  const roofTop = -92 - (st.id % 3) * 9;      // pitch varies
  const ridgeHalf = [38, 14, 52][st.id % 3];  // trapezoid / gable / wide hip
  ctx.beginPath();
  ctx.moveTo(-88, -42); ctx.lineTo(-ridgeHalf, roofTop);
  ctx.lineTo(ridgeHalf, roofTop); ctx.lineTo(88, -42);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.moveTo(0, -92); ctx.lineTo(38, -92); ctx.lineTo(86, -42); ctx.lineTo(30, -42);
  ctx.closePath(); ctx.fill();
  // CALM roof: two broad tile bands only, no vertical tile
  // striping — large red silhouette reads at shrink.
  ctx.strokeStyle = "rgba(70,22,12,0.80)"; ctx.lineWidth = 6;
  for (let i = 1; i <= 2; i++) {
    const y = -42 - i * 17, inset = i * 17;
    line(ctx, -86 + inset, y, 86 - inset, y);
  }
  ctx.strokeStyle = "rgba(255,205,160,0.55)"; ctx.lineWidth = 5;
  line(ctx, -52, -60, 52, -60);
  // v2.1 four large tile ribs down each roof slope + two
  // stone courses on the wall: built detail at shrink scale
  ctx.strokeStyle = "rgba(70,22,12,0.75)"; ctx.lineWidth = 5;
  for (const rx of [-58, -30, 30, 58]) {
    line(ctx, rx * 0.52, -90, rx, -44);
  }
  ctx.strokeStyle = "rgba(80,54,32,0.92)"; ctx.lineWidth = 4.6;
  line(ctx, -62, -28, 62, -28);
  line(ctx, -62, -12, 62, -12);
  // scalloped tile rows following the roof slope
  ctx.strokeStyle = "rgba(62,18,10,0.92)"; ctx.lineWidth = 4.2;
  for (let rowI = 0; rowI < 3; rowI++) {
    const ry = -52 - rowI * 15;
    const half = 74 - rowI * 15;
    for (let tx = -half; tx < half; tx += 17) {
      ctx.beginPath();
      ctx.ellipse(tx + 8, ry, 9, 6, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "#5f1f12"; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-86, -42); ctx.lineTo(-38, -92); ctx.lineTo(38, -92); ctx.lineTo(86, -42);
  ctx.stroke();
  ctx.strokeStyle = "rgba(74,52,32,0.9)"; ctx.lineWidth = 5;
  ctx.strokeRect(-62, -44, 124, 54);
  ctx.fillStyle = "#f2e4c4";
  ctx.fillRect(-88, -46, 176, 8);
  ctx.strokeStyle = "#7d2c1c"; ctx.lineWidth = 8;
  line(ctx, -42, -94, 42, -94);
  // chimney with drifting smoke puffs on alternating stations
  if (st.id % 2 === 0) {
    ctx.fillStyle = "#6a5f4e";
    ctx.fillRect(-52, -104, 17, 30);
    ctx.fillStyle = "#4a4238";
    ctx.fillRect(-55, -108, 23, 7);
    ctx.fillStyle = "rgba(240,232,220,0.65)";
    [[-42, -124, 12], [-26, -144, 16]].forEach(([sx, sy, sr]) => {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
    });
  }
  // regional prop, pictured not labelled
  if (st.region === "river") {
    ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 6;
    line(ctx, -96, 34, -96, -16); line(ctx, 96, 34, 96, -16);
    ctx.fillStyle = "#c94f38";
    ctx.beginPath(); ctx.arc(-96, -22, 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(96, -22, 9, 0, 7); ctx.fill();
  } else if (st.region === "sheds") {
    // drying racks with pale tea leaves beside the shed
    ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 5;
    line(ctx, 76, 12, 76, -34); line(ctx, 116, 12, 116, -34);
    [-28, -10].forEach((y) => {
      ctx.fillStyle = "#d9c98e";
      ctx.fillRect(72, y, 48, 10);
      ctx.fillStyle = "#7ab35c";
      ctx.fillRect(76, y + 2, 40, 5);
    });
  } else if (st.region === "summit") {
    // market awning: three broad stripes in two calm colours
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? "#f2e4c4" : "#b5442c";
      ctx.beginPath();
      ctx.moveTo(-70 + i * 47, -38); ctx.lineTo(-23 + i * 47, -38);
      ctx.lineTo(-17 + i * 47, -18); ctx.lineTo(-64 + i * 47, -18);
      ctx.closePath(); ctx.fill();
    }
  } else {
    // basket stack by the door on the lower terraces
    ctx.fillStyle = "#a9743c";
    ctx.fillRect(66, -8, 34, 20);
    ctx.fillRect(72, -26, 26, 18);
    ctx.fillStyle = "#4c8a42";
    ctx.beginPath(); ctx.ellipse(85, -28, 15, 6, 0, 0, 7); ctx.fill();
  }
  // reconnected banner on the cable mast
  if (reconnected) {
    ctx.fillStyle = "#3d7a4c";
    ctx.beginPath();
    ctx.moveTo(58, -112); ctx.lineTo(92, -104); ctx.lineTo(58, -94);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (chosen) {
    ctx.save();
    ctx.strokeStyle = "#f6c65c";
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 9]);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 30 * u, 118 * u, 26 * u, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawAllStations(ctx, state, view) {
  // far (summit) first so nearer roofs overlap naturally
  [...STATIONS].reverse().forEach((st) => drawStation(ctx, state, view, st));
}
