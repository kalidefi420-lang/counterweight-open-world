// The atlas as a place, not a menu: a wooden map board on posts
// at the summit overlook, the real diagonal terraces behind it,
// hero and cart large in the foreground. The board carries the
// route network, twelve station dots, three named places and
// three pictured leg prices — panel well under 40% of frame.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { LEGS } from "./price-the-winch-in-water-and-tea.js";
import { shadow, line } from "./paint-the-diagonal-tea-terraces.js";

export function mapBoardBBox(x, y, w, h) {
  return { x, y, w, h, areaPct: +((w * h) / (1280 * 800) * 100).toFixed(2) };
}

export function drawMapBoard(ctx, state, x, y, w, h) {
  shadow(ctx, x + w / 2, y + h + 58, w * 0.52, 16);
  ctx.save();
  // posts + crossbar
  ctx.strokeStyle = "#5f4128"; ctx.lineCap = "round"; ctx.lineWidth = 13;
  line(ctx, x + 42, y + h + 54, x + 42, y + 30);
  line(ctx, x + w - 42, y + h + 54, x + w - 42, y + 30);
  ctx.lineWidth = 9;
  line(ctx, x + 42, y + h + 18, x + w - 42, y + h + 18);
  // board + parchment
  ctx.fillStyle = "#6e4a2a";
  ctx.beginPath(); ctx.roundRect(x - 10, y - 10, w + 20, h + 20, 14); ctx.fill();
  ctx.fillStyle = "#f2e4c4";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  // Mini terraces on the parchment: broad diagonal field bands
  // in strongly varied green/olive/teal/earth, segmented cream
  // stone walls between them — same place as the real hillside,
  // simplified. No speckle, no hedge dots.
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  // dawn sky corner: coral over amber
  ctx.fillStyle = "#d96a4a";
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h * 0.10);
  ctx.lineTo(x, y + h * 0.30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f0a848";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.30); ctx.lineTo(x + w, y + h * 0.10);
  ctx.lineTo(x + w, y + h * 0.22); ctx.lineTo(x, y + h * 0.42);
  ctx.closePath(); ctx.fill();
  // purple ridge facets, large
  const ridgeFacets = [
    ["#8574b0", [[0.50, 0.34], [0.74, 0.02], [0.86, 0.26]]],
    ["#4a3f6e", [[0.74, 0.02], [1.0, 0.0], [1.0, 0.34], [0.86, 0.26]]],
    ["#6a5a96", [[0.62, 0.30], [0.86, 0.26], [0.78, 0.44]]],
  ];
  for (const [c, pts] of ridgeFacets) {
    ctx.fillStyle = c;
    ctx.beginPath();
    pts.forEach(([fx, fy], i) => {
      if (i === 0) ctx.moveTo(x + w * fx, y + h * fy);
      else ctx.lineTo(x + w * fx, y + h * fy);
    });
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(36,28,56,0.9)"; ctx.lineWidth = 4; ctx.stroke();
  }
  // five broad terrace bands below the sky diagonal, each cut
  // into two fields of contrasting colour
  const bandCols = [
    ["#7ab84e", "#35705e", "#a8943a"], ["#24543a", "#a8b84e", "#2a7d6e"],
    ["#2a7d6e", "#b07c3e", "#4a9a52"], ["#4a9a52", "#1c4630", "#8fae4a"],
    ["#8fae4a", "#2e6e4e", "#c49a52"], ["#1e4d42", "#97b854", "#35705e"],
    ["#3d8a5a", "#633e22", "#7ab84e"],
  ];
  const BH = 0.089;
  for (let i = 0; i < 7; i++) {
    const topL = 0.42 + i * BH, topR = 0.22 + i * BH;
    const split = 0.30 + (i % 3) * 0.18;
    const split2 = Math.min(0.92, split + 0.34);
    const splitTop = topL + (topR - topL) * split;
    // each band three patchwork fields, two-tone sun/shade
    for (const [fx0, fx1, col] of [[0, split, bandCols[i][0]], [split, split2, bandCols[i][1]], [split2, 1, bandCols[i][2]]]) {
      const t0 = topL + (topR - topL) * fx0, t1 = topL + (topR - topL) * fx1;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x + w * fx0, y + h * t0);
      ctx.lineTo(x + w * fx1, y + h * t1);
      ctx.lineTo(x + w * fx1, y + h * (t1 + BH * 0.55));
      ctx.lineTo(x + w * fx0, y + h * (t0 + BH * 0.55));
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(14,34,20,0.38)";
      ctx.beginPath();
      ctx.moveTo(x + w * fx0, y + h * (t0 + BH * 0.55));
      ctx.lineTo(x + w * fx1, y + h * (t1 + BH * 0.55));
      ctx.lineTo(x + w * fx1, y + h * (t1 + BH));
      ctx.lineTo(x + w * fx0, y + h * (t0 + BH));
      ctx.closePath(); ctx.fill();
    }
    // dark contour under the lip, then segmented cream wall
    ctx.strokeStyle = "rgba(12,30,18,0.92)"; ctx.lineWidth = 7; ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h * (topL + BH) + 5);
    ctx.lineTo(x + w - 4, y + h * (topR + BH) + 5);
    ctx.stroke();
    ctx.strokeStyle = "#e2d3ac"; ctx.lineWidth = 6;
    ctx.setLineDash([70, 26]);
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h * (topL + BH));
    ctx.lineTo(x + w - 4, y + h * (topR + BH));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(18,40,24,0.88)"; ctx.lineWidth = 5;
    for (const sp of [split, split2]) {
      const st = topL + (topR - topL) * sp;
      ctx.beginPath();
      ctx.moveTo(x + w * sp, y + h * st);
      ctx.lineTo(x + w * sp, y + h * (st + BH));
      ctx.stroke();
    }
  }
  // CALM board: three solid tree blobs + ONE hedge ribbon of
  // four broad scallops along a single band. Rest is open field.
  for (const [fx, fy] of [[0.18, 0.62], [0.68, 0.52], [0.86, 0.74]]) {
    ctx.fillStyle = "#1c4630";
    ctx.beginPath(); ctx.ellipse(x + w * fx, y + h * fy, 34, 26, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(8,24,14,0.95)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#4a9a52";
    ctx.beginPath(); ctx.ellipse(x + w * fx - 8, y + h * fy - 10, 26, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#97c45e";
    ctx.beginPath(); ctx.ellipse(x + w * fx - 16, y + h * fy - 17, 15, 10, -0.3, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const fx = 0.30 + i * 0.13, fy = 0.80 - fx * 0.10;
    ctx.fillStyle = "#173d26";
    ctx.beginPath(); ctx.ellipse(x + w * fx, y + h * fy, 30, 15, -0.2, 0, 7); ctx.fill();
    ctx.fillStyle = "#6da844";
    ctx.beginPath(); ctx.ellipse(x + w * fx - 7, y + h * fy - 6, 21, 10, -0.2, 0, 7); ctx.fill();
  }
  // river corner with thick white sparkle
  ctx.fillStyle = "#1f96a8";
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.84);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.92, x + w * 0.48, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(240,255,252,0.95)"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  line(ctx, x + 26, y + h * 0.93, x + 92, y + h * 0.915);
  line(ctx, x + 70, y + h * 0.97, x + 150, y + h * 0.955);
  // (crop dashes + extra hedge rows deleted: calm bands only)
  // sun + cloud puffs in the board sky
  ctx.fillStyle = "#f2b84e";
  ctx.beginPath(); ctx.arc(x + w * 0.30, y + h * 0.14, 26, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffe9bc";
  ctx.beginPath(); ctx.arc(x + w * 0.30 - 5, y + h * 0.14 - 5, 14, 0, 7); ctx.fill();
  for (const [fx, fy, s] of [[0.52, 0.10, 1], [0.16, 0.24, 0.8]]) {
    ctx.fillStyle = "#9c5a38";
    ctx.beginPath(); ctx.ellipse(x + w * fx, y + h * fy + 12 * s, 52 * s, 13 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2ddb0";
    ctx.beginPath(); ctx.ellipse(x + w * fx, y + h * fy, 48 * s, 19 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e8b478";
    ctx.beginPath(); ctx.ellipse(x + w * fx - 26 * s, y + h * fy + 5 * s, 30 * s, 14 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * fx + 28 * s, y + h * fy + 4 * s, 32 * s, 15 * s, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
  // compass rose in the board's sky corner: gold/red star on a
  // cream disc, a map object with no text
  ctx.save();
  ctx.fillStyle = "rgba(255,248,230,0.95)";
  ctx.beginPath(); ctx.arc(x + 58, y + 58, 36, 0, 7); ctx.fill();
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x + 58, y + 58, 36, 0, 7); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 - Math.PI / 2;
    ctx.fillStyle = i % 2 ? "#e8a04c" : "#c62f22";
    ctx.beginPath();
    ctx.moveTo(x + 58 + Math.cos(a) * 32, y + 58 + Math.sin(a) * 32);
    ctx.lineTo(x + 58 + Math.cos(a + 0.42) * 10, y + 58 + Math.sin(a + 0.42) * 10);
    ctx.lineTo(x + 58 + Math.cos(a - 0.42) * 10, y + 58 + Math.sin(a - 0.42) * 10);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#33261a";
  ctx.beginPath(); ctx.arc(x + 58, y + 58, 6, 0, 7); ctx.fill();
  ctx.restore();
  // no title text on the board: the counts strip carries the
  // name, the board itself is route, places and prices only
  ctx.textAlign = "left";
  // route network + station dots mapped from world truth
  const mx = (wx) => x + 34 + (wx / 1600) * (w - 68);
  const my = (wy) => y + 52 + (wy / 1000) * (h - 128);
  // ochre switchback path pictured below the cable route
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(84,54,26,0.9)"; ctx.lineWidth = 13;
  ctx.beginPath();
  STATIONS.forEach((s, i) => {
    const px = mx(s.x), py = my(s.y) + 30;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.strokeStyle = "#c98a3e"; ctx.lineWidth = 8;
  ctx.beginPath();
  STATIONS.forEach((s, i) => {
    const px = mx(s.x), py = my(s.y) + 30;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  // chosen leg as a thick gold band under the dark route
  ctx.strokeStyle = "rgba(240,168,72,0.95)"; ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(mx(STATIONS[state.cart.station].x), my(STATIONS[state.cart.station].y));
  ctx.lineTo(mx(STATIONS[state.chosen].x), my(STATIONS[state.chosen].y));
  ctx.stroke();
  ctx.strokeStyle = "#241a10"; ctx.lineWidth = 6;
  ctx.beginPath();
  STATIONS.forEach((s, i) => {
    if (i === 0) ctx.moveTo(mx(s.x), my(s.y)); else ctx.lineTo(mx(s.x), my(s.y));
  });
  ctx.stroke();
  ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 2.6;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  STATIONS.forEach((s, i) => {
    if (i === 0) ctx.moveTo(mx(s.x), my(s.y)); else ctx.lineTo(mx(s.x), my(s.y));
  });
  ctx.stroke();
  ctx.setLineDash([]);
  STATIONS.forEach((s) => {
    const px = mx(s.x), py = my(s.y);
    ctx.fillStyle = state.reconnected.includes(s.id) ? "#1e7a4c" : "#fff8e6";
    ctx.strokeStyle = "#241a10"; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(px, py, 11, 0, 7); ctx.fill(); ctx.stroke();
    if (s.id === state.chosen) {
      ctx.strokeStyle = "#c62f22"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(px, py, 18, 0, 7); ctx.stroke();
    }
    if (s.id === state.abandoned) {
      ctx.strokeStyle = "#c62f22"; ctx.lineWidth = 6.5;
      line(ctx, px - 14, py - 14, px + 14, py + 14);
      line(ctx, px + 14, py - 14, px - 14, py + 14);
    }
  });
  // three named places only, larger, on cream pill backings
  // placed clear of the route line and each other
  ctx.font = "bold 18px Arial";
  const boardLabel = (text, lx, ly) => {
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(255,248,230,0.96)";
    ctx.beginPath(); ctx.roundRect(lx - 8, ly - 19, tw + 16, 27, 8); ctx.fill();
    ctx.strokeStyle = "rgba(74,56,38,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(lx - 8, ly - 19, tw + 16, 27, 8); ctx.stroke();
    ctx.fillStyle = "#33261a";
    ctx.fillText(text, lx, ly);
  };
  boardLabel("River Gate", mx(STATIONS[0].x) + 18, my(STATIONS[0].y) + 6);
  boardLabel("Weigh Shed", mx(STATIONS[4].x) - 132, my(STATIONS[4].y) + 42);
  boardLabel("Summit Tea House", mx(STATIONS[11].x) - 196, my(STATIONS[11].y) - 26);
  // three pictured leg prices along the bottom of the board,
  // short names sized to fit their pills with no clipping
  ctx.font = "bold 15px Arial";
  const picks = [
    { label: "Drying", leg: LEGS[4] },
    { label: "Cloud", leg: LEGS[6] },
    { label: "Summit", leg: LEGS[10] },
  ];
  picks.forEach(({ label, leg }, i) => {
    const tx = x + 18 + i * ((w - 36) / 3);
    ctx.fillStyle = "rgba(255,248,230,0.94)";
    ctx.beginPath(); ctx.roundRect(tx, y + h - 46, (w - 52) / 3, 32, 9); ctx.fill();
    ctx.fillStyle = "#8f3222";
    ctx.fillText(`${label} −${leg.water} water`, tx + 10, y + h - 25);
  });
  ctx.restore();
  return mapBoardBBox(x, y, w, h);
}
