// Painting the place as an adventure hillside, not a stripe
// board: dawn sky and layered ridges, then a few large irregular
// tea fields of very different widths and depths, broken up by
// a forest mass, village earth, gold meadow, rock outcrop and a
// stream, so uniform terrace bands cover well under a third of
// the frame. Tea grows in clustered groves, trees come in four
// silhouettes at many sizes, and a foreground tree and grassy
// corners frame the crossing. Edge comes from big shapes —
// field boundaries, tree crowns, roofs, rock facets — never
// repeated stamps or contour striping.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";

export const PALETTE = {
  sky: ["#46335f", "#8a4a5e", "#c96a3a", "#e8ae5e"],
  ridge: ["#6a5a96", "#4a3f6e", "#8574b0", "#382f52"],
  greens: ["#24543a", "#7fb84e", "#3d7d5a", "#a8b84e", "#2e6e4e", "#4a9a52"],
  cream: "#fff8e6", ink: "#33261a",
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function shadow(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.fillStyle = "rgba(14,30,18,0.52)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
  ctx.restore();
}

export function pill(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = "rgba(74,56,38,0.65)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(14, h / 2));
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function labelTag(ctx, x, y, text, fill = "rgba(255,248,230,0.96)", ink = "#33261a", size = 16) {
  ctx.save();
  ctx.font = `bold ${size}px Arial`;
  const w = ctx.measureText(text).width + 24;
  pill(ctx, x - w / 2, y - size - 7, w, size + 14, fill);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.fillText(text, x, y + 2);
  ctx.restore();
  return w;
}

export function horizonY(wx) { return 478 - wx * 0.29; }

// Smooth closed blob through world points (midpoint quadratics),
// so field and forest edges curve like land, not graph paper.
function blob(ctx, view, pts) {
  const p = pts.map(([x, y]) => view.toScreen(x, y));
  const n = p.length;
  ctx.beginPath();
  ctx.moveTo((p[0].x + p[n - 1].x) / 2, (p[0].y + p[n - 1].y) / 2);
  for (let i = 0; i < n; i++) {
    const q = p[(i + 1) % n];
    ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + q.x) / 2, (p[i].y + q.y) / 2);
  }
  ctx.closePath();
}

function curve(ctx, view, pts) {
  const p = pts.map(([x, y]) => view.toScreen(x, y));
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  for (let i = 1; i < p.length - 1; i++) {
    const q = p[i + 1];
    ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + q.x) / 2, (p[i].y + q.y) / 2);
  }
  ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
}

function ell(ctx, view, x, y, rx, ry, rot, fill, alpha = 1, outline = false) {
  const p = view.toScreen(x, y);
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, rx * view.scale, ry * view.scale, rot, 0, 7);
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = "rgba(8,30,18,0.88)";
    ctx.lineWidth = 4.2 * view.scale + 1.6; ctx.stroke();
  }
  ctx.restore();
}

// ---------- sky, sun, layered ridges ----------
function drawSky(ctx, storm) {
  const dark = storm > 0.62;
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  if (dark) {
    g.addColorStop(0, "#2e3248"); g.addColorStop(0.45, "#4c4a62");
    g.addColorStop(0.8, "#7d6c66"); g.addColorStop(1, "#96806a");
  } else {
    g.addColorStop(0, "#46335f"); g.addColorStop(0.38, "#8a4f66");
    g.addColorStop(0.72, "#cc6c3c"); g.addColorStop(1, "#eab05e");
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  if (!dark) {
    // low sun left with a broad glow the river answers below
    const sg = ctx.createRadialGradient(150, 318, 10, 150, 318, 260);
    sg.addColorStop(0, "rgba(255,226,150,0.95)");
    sg.addColorStop(0.25, "rgba(248,190,100,0.36)");
    sg.addColorStop(1, "rgba(248,190,100,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 40, 560, 560);
    ctx.fillStyle = "#ffe9ae";
    ctx.beginPath(); ctx.arc(150, 318, 44, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath(); ctx.arc(150, 318, 32, 0, 7); ctx.fill();
  }
  // far ridge with snow caps, hazier and paler than the hill
  const far = dark ? "#4c4664" : "#7a639e";
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  [[180, 238], [330, 292], [520, 196], [700, 268], [905, 150],
   [1080, 224], [1210, 128], [1280, 168], [1280, 430], [0, 470]]
    .forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = dark ? "rgba(220,224,240,0.75)" : "rgba(255,240,220,0.92)";
  [[520, 196], [905, 150], [1210, 128]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 34); ctx.lineTo(x, y); ctx.lineTo(x + 54, y + 36);
    ctx.lineTo(x + 18, y + 26); ctx.lineTo(x - 6, y + 40); ctx.lineTo(x - 26, y + 24);
    ctx.closePath(); ctx.fill();
  });
  // mid ridge, darker, summit shoulder on the right
  ctx.fillStyle = dark ? "#383e56" : "#5d4a7e";
  ctx.beginPath();
  ctx.moveTo(0, 430);
  [[240, 348], [470, 398], [720, 300], [960, 352], [1150, 252],
   [1280, 300], [1280, 520], [0, 560]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath(); ctx.fill();
  // ridge facet light on the summit shoulder
  ctx.fillStyle = dark ? "rgba(150,160,200,0.20)" : "rgba(255,205,150,0.28)";
  ctx.beginPath();
  ctx.moveTo(960, 352); ctx.lineTo(1150, 252); ctx.lineTo(1280, 300);
  ctx.lineTo(1280, 420); ctx.lineTo(1080, 400); ctx.closePath(); ctx.fill();
  // ridge facet shading + a distant pine line on the mid ridge
  ctx.strokeStyle = dark ? "rgba(16,20,36,0.85)" : "rgba(44,32,76,0.85)";
  ctx.lineWidth = 4; ctx.lineCap = "round";
  [[240, 348, 300, 430], [470, 398, 540, 470], [720, 300, 790, 400],
   [960, 352, 1030, 430], [1150, 252, 1210, 360], [520, 196, 580, 300],
   [905, 150, 960, 260]].forEach(([x1, y1, x2, y2]) => line(ctx, x1, y1, x2, y2));
  ctx.fillStyle = dark ? "#2c3049" : "#46355f";
  for (let x = 24; x < 1280; x += 27) {
    const y = 452 - x * 0.115 + Math.sin(x * 0.02) * 9;
    const s = 17 + ((x * 37) % 21);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x, y - s * 1.8); ctx.lineTo(x + s * 0.5, y);
    ctx.closePath(); ctx.fill();
  }
  // dawn haze band where ridge meets hill
  ctx.fillStyle = dark ? "rgba(160,160,190,0.16)" : "rgba(255,214,160,0.30)";
  ctx.beginPath(); ctx.ellipse(640, 428, 760, 54, -0.06, 0, 7); ctx.fill();
  // distant ridge village: tiny roof silhouettes with lit
  // windows on the mid ridge, depth behind the summit
  if (!dark) {
    [[812, 330], [862, 318], [918, 332], [668, 356], [716, 344]].forEach(([x, y], i) => {
      const s = 15 + (i % 3) * 4;
      ctx.fillStyle = "#4a3a5e";
      ctx.fillRect(x - s, y - s * 0.7, s * 2, s * 0.7);
      ctx.fillStyle = "#6e3a34";
      ctx.beginPath();
      ctx.moveTo(x - s * 1.25, y - s * 0.7); ctx.lineTo(x, y - s * 1.45);
      ctx.lineTo(x + s * 1.25, y - s * 0.7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd98a";
      ctx.fillRect(x - 3, y - s * 0.48, 6, 6);
    });
  }
  // birds, small and far
  ctx.strokeStyle = dark ? "rgba(30,32,48,0.8)" : "rgba(52,36,52,0.75)";
  ctx.lineWidth = 3; ctx.lineCap = "round";
  [[392, 128], [452, 104], [318, 168], [760, 92]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x - 13, y); ctx.quadraticCurveTo(x - 4, y - 8, x, y);
    ctx.quadraticCurveTo(x + 5, y - 8, x + 14, y); ctx.stroke();
  });
}

// ---------- irregular tea fields ----------
const ROWS = [
  { off: -40, h: 165, cols: ["#86b06a", "#9ab868", "#779e72", "#aeb96a", "#8fae62"] },
  { off: 125, h: 110, cols: ["#5f9e52", "#7fb84e", "#4e8f5e", "#97b854", "#6da34e", "#a8943a"] },
  { off: 235, h: 190, cols: ["#3f7f4a", "#5d9a44", "#2f6e52", "#7a9a3e", "#4a8a52", "#96683a"] },
  { off: 425, h: 130, cols: ["#35704a", "#4e8a3e", "#2a6248", "#6d9438", "#3d7d5a"] },
  { off: 555, h: 220, cols: ["#2a5d3e", "#3f7a3a", "#24543a", "#5d8a34", "#7a5a2e", "#2e6e4e"] },
  { off: 775, h: 330, cols: ["#1f4d33", "#2e6e3e", "#28543a", "#4a7a34", "#6e4f28"] },
];

function bushCluster(ctx, view, x, y, s, seed) {
  const r = rng(seed);
  const cols = ["#1e4d33", "#2e6e4e", "#4a9a52", "#67a854", "#35705e"];
  for (let i = 0; i < 7; i++) {
    const bx = x + (r() - 0.5) * s * 1.7;
    const by = y + (r() - 0.5) * s * 0.55;
    const br = s * (0.30 + r() * 0.30);
    ell(ctx, view, bx, by, br, br * 0.62, (r() - 0.5) * 0.5,
        cols[Math.floor(r() * cols.length)], 1, true);
    ell(ctx, view, bx - br * 0.25, by - br * 0.28, br * 0.55, br * 0.30,
        -0.3, "#9ccb62", 0.55);
  }
}

function drawFields(ctx, view) {
  ROWS.forEach((row, ri) => {
    const r = rng(4100 + ri * 733);
    let x0 = -260 - r() * 160, seg = 0;
    while (x0 < 1860) {
      const wdt = 300 + r() * 300;               // wide, uneven fields
      const x1 = x0 + wdt;
      const wob = (t) => Math.sin((x0 + wdt * t) * 0.004 + ri * 2.1) * 26
                       + Math.sin((x0 + wdt * t) * 0.011 + seg) * 9;
      const top = [0, 0.34, 0.67, 1].map((t) => {
        const x = x0 + wdt * t;
        return [x, horizonY(x) + row.off + wob(t)];
      });
      const bot = [1, 0.67, 0.34, 0].map((t) => {
        const x = x0 + wdt * t;
        return [x, horizonY(x) + row.off + row.h + wob(t) * 0.7];
      });
      ctx.fillStyle = row.cols[(seg * 2 + ri + Math.floor(r() * 2)) % row.cols.length];
      blob(ctx, view, [...top, ...bot]); ctx.fill();
      // planted sub-sections: one diagonal division per field in
      // a shifted tone, seam curved — richness as land parcels,
      // never repeated row striping
      const divT = 0.34 + r() * 0.3;
      const divTopX = x0 + wdt * divT, divBotX = x0 + wdt * (divT + 0.16);
      ctx.fillStyle = (seg + ri) % 2 ? "rgba(255,226,150,0.20)" : "rgba(12,40,26,0.24)";
      blob(ctx, view, [
        [divTopX, horizonY(divTopX) + row.off + wob(divT)],
        [x1, horizonY(x1) + row.off + wob(1)],
        [x1, horizonY(x1) + row.off + row.h + wob(1) * 0.7],
        [divBotX, horizonY(divBotX) + row.off + row.h + wob(divT + 0.16) * 0.7],
      ]); ctx.fill();
      ctx.strokeStyle = "rgba(14,38,24,0.75)";
      ctx.lineWidth = 6 * view.scale + 2; ctx.lineCap = "round";
      curve(ctx, view, [
        [divTopX, horizonY(divTopX) + row.off + wob(divT)],
        [(divTopX + divBotX) / 2 + 18, horizonY(x0 + wdt / 2) + row.off + row.h * 0.52],
        [divBotX, horizonY(divBotX) + row.off + row.h + wob(divT + 0.16) * 0.7],
      ]); ctx.stroke();
      // hedgerow of clustered tea bushes along some field feet:
      // overlapping varied crowns, the terrace edge as planting
      if ((seg + ri) % 2 === 0) {
        const hr = rng(2200 + ri * 131 + seg * 17);
        const n = Math.max(4, Math.round(wdt / 58));
        for (let j = 0; j <= n; j++) {
          const hx = x0 + (wdt * j) / n + (hr() - 0.5) * 22;
          const hy = horizonY(hx) + row.off + row.h - 8 + (hr() - 0.5) * 14;
          const hs = 24 + hr() * 20;
          ell(ctx, view, hx, hy, hs, hs * 0.66, (hr() - 0.5) * 0.4,
              ["#1e4d33", "#2e6e4e", "#24543a", "#35705e"][Math.floor(hr() * 4)], 1, true);
          ell(ctx, view, hx - hs * 0.3, hy - hs * 0.34, hs * 0.5, hs * 0.28,
              -0.3, "#8fc45e", 0.6);
        }
      }
      // dark land seam around the parcel so fields read as
      // separate planted ground at shrink
      blob(ctx, view, [...top, ...bot]);
      ctx.strokeStyle = "rgba(12,36,22,0.85)";
      ctx.lineWidth = 5 * view.scale + 2; ctx.stroke();
      // tea contour rows: clustered bushes following the field's
      // own curve in broken runs — planted texture at land scale,
      // rows bend and gap with each parcel, never uniform stripes
      const tr = rng(3400 + ri * 271 + seg * 41);
      [0.34, 0.68].forEach((frac) => {
        if (tr() < 0.16) return;
        const t0 = 0.06 + tr() * 0.16, t1 = 0.94 - tr() * 0.16;
        const n = Math.max(4, Math.round((wdt * (t1 - t0)) / 34));
        for (let j = 0; j <= n; j++) {
          if (tr() < 0.14) continue;
          const tt = t0 + ((t1 - t0) * j) / n;
          const bx = x0 + wdt * tt + (tr() - 0.5) * 16;
          const by = horizonY(bx) + row.off + row.h * frac + wob(tt) + (tr() - 0.5) * 12;
          const bs = 15 + tr() * 8;
          ell(ctx, view, bx, by, bs, bs * 0.68, (tr() - 0.5) * 0.4,
              ["#1e4d33", "#2a6446", "#24543a", "#35705e"][Math.floor(tr() * 4)], 1, true);
          ell(ctx, view, bx - bs * 0.32, by - bs * 0.36, bs * 0.52, bs * 0.3,
              -0.3, "#9ccb62", 0.65);
        }
      });
      // contour hatching in the field's shaded lower half:
      // short curved strokes following the land, illustration
      // detail that gives flat fields a worked surface
      const hr2 = rng(5200 + ri * 389 + seg * 53);
      ctx.lineCap = "round";
      for (let j = 0; j < 36; j++) {
        const hx = x0 + wdt * (0.08 + hr2() * 0.84);
        const hy = horizonY(hx) + row.off + row.h * (0.52 + hr2() * 0.4);
        const hl = 30 + hr2() * 34;
        const p1 = view.toScreen(hx, hy), p2 = view.toScreen(hx + hl, hy - hl * 0.29);
        ctx.strokeStyle = j % 3 === 0
          ? "rgba(228,248,182,0.62)" : "rgba(8,34,20,0.66)";
        ctx.lineWidth = 4.6 * view.scale + 1.8;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo((p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 5 * view.scale, p2.x, p2.y);
        ctx.stroke();
      }
      // sunlit lip along the top edge, shade under the bottom
      ctx.strokeStyle = "rgba(255,238,190,0.42)";
      ctx.lineWidth = 6 * view.scale + 2; ctx.lineCap = "round";
      curve(ctx, view, top); ctx.stroke();
      ctx.strokeStyle = "rgba(10,30,18,0.34)";
      ctx.lineWidth = 11 * view.scale + 3;
      curve(ctx, view, [...bot].reverse()); ctx.stroke();
      // extra clustered tea crowns in the field's upper half
      const cr = rng(6600 + ri * 197 + seg * 29);
      for (let j = 0; j < 7; j++) {
        const cx = x0 + wdt * (0.08 + cr() * 0.84);
        const cy = horizonY(cx) + row.off + row.h * (0.14 + cr() * 0.3);
        const cs = 17 + cr() * 15;
        ell(ctx, view, cx, cy, cs, cs * 0.66, (cr() - 0.5) * 0.4,
            ["#1e4d33", "#2a6446", "#35705e", "#24543a"][Math.floor(cr() * 4)], 1, true);
        ell(ctx, view, cx - cs * 0.32, cy - cs * 0.36, cs * 0.52, cs * 0.3,
            -0.3, "#a8d86e", 0.75);
      }
      // contour arcs following the land, one or two per field
      if ((seg + ri) % 3 !== 2) {
        const cy = row.off + row.h * (0.42 + r() * 0.2);
        ctx.strokeStyle = "rgba(12,40,24,0.92)";
        ctx.lineWidth = 6.5 * view.scale + 2.5;
        curve(ctx, view, [0.14, 0.5, 0.86].map((t) => {
          const x = x0 + wdt * t;
          return [x, horizonY(x) + cy + wob(t)];
        }));
        ctx.stroke();
      }
      if ((seg * 2 + ri) % 3 !== 0) {
        bushCluster(ctx, view, x0 + wdt * (0.3 + r() * 0.4),
                    horizonY(x0 + wdt / 2) + row.off + row.h * 0.58,
                    58 + r() * 46, 900 + ri * 97 + seg * 13);
      }
      // retaining stone wall on two boundaries only, with gaps
      if (ri >= 1 && ri <= 4 && (seg + ri) % 2 === 0) {
        const y = row.off + row.h;
        const blocks = Math.max(3, Math.round(wdt / 92));
        for (let j = 0; j < blocks; j++) {
          if (j === blocks - 1 && seg % 4 === 2) continue; // breathing gap
          const bx = x0 + (wdt * j) / blocks;
          const bw = wdt / blocks;
          const by = horizonY(bx + bw / 2) + y + wob((j + 0.5) / blocks) * 0.7;
          const p = view.toScreen(bx, by);
          ctx.fillStyle = ["#cbb98e", "#a89a80", "#bfae8a", "#8a7f6e"][(j + ri) % 4];
          ctx.fillRect(p.x + 2, p.y - 7 * view.scale,
                       bw * view.scale - 5, 15 * view.scale);
          ctx.fillStyle = "rgba(255,240,205,0.8)";
          ctx.fillRect(p.x + 2, p.y - 7 * view.scale, bw * view.scale - 5, 3.5);
        }
      }
      x0 = x1; seg++;
    }
  });
}

// ---------- land masses that break the bands ----------
function drawLandMasses(ctx, view) {
  // far treeline along the horizon: layered pine and round
  // silhouettes so the pale far fields end in woodland depth,
  // not a straight clip line
  const tl = rng(808);
  for (let x = -120; x < 1780; x += 46 + tl() * 30) {
    const y = horizonY(x) + 46 + tl() * 26;
    const s = 34 + tl() * 44;
    if (tl() < 0.45) {
      const p = view.toScreen(x, y), u = view.scale;
      ctx.fillStyle = ["#2a5d4e", "#24543f", "#306656"][Math.floor(tl() * 3)];
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.55 * u, p.y);
      ctx.lineTo(p.x, p.y - s * 1.7 * u);
      ctx.lineTo(p.x + s * 0.55 * u, p.y);
      ctx.closePath(); ctx.fill();
    } else {
      ell(ctx, view, x, y - s * 0.5, s * 0.72, s * 0.52, 0,
          ["#2e6e4e", "#35705e", "#24543a"][Math.floor(tl() * 3)], 0.95, true);
      ell(ctx, view, x - s * 0.3, y - s * 0.78, s * 0.4, s * 0.26, -0.3, "#7fb84e", 0.55);
    }
  }
  // flower and grass patches scattered through meadow and
  // village earth: small warm colour at ground scale
  const fl = rng(6060);
  for (let i = 0; i < 30; i++) {
    const x = 60 + fl() * 1420;
    const y = horizonY(x) + 330 + fl() * 520;
    if (y > 990) continue;
    const p = view.toScreen(x, y), u = view.scale;
    ctx.strokeStyle = "#2e6e3e"; ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
    for (let j = -2; j <= 2; j++) {
      ctx.beginPath(); ctx.moveTo(p.x + j * 7 * u, p.y);
      ctx.quadraticCurveTo(p.x + j * 10 * u, p.y - 16 * u, p.x + j * 14 * u, p.y - 26 * u);
      ctx.stroke();
    }
    ctx.fillStyle = ["#f2e4c4", "#f6c65c", "#e08a5a", "#d97c8a"][i % 4];
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.arc(p.x + (fl() - 0.5) * 44 * u, p.y - (8 + fl() * 20) * u, 4.6 * u, 0, 7);
      ctx.fill();
    }
  }
  // ground detail scattered over the whole hillside: grass
  // tufts, stones and bushlets clustered by noise, so no field
  // corner sits empty and flat
  const gd = rng(11223);
  for (let i = 0; i < 185; i++) {
    const x = -40 + gd() * 1700;
    const y = horizonY(x) + 90 + gd() * 760;
    if (y > 1000) continue;
    const p = view.toScreen(x, y), u = view.scale;
    const kind = gd();
    if (kind < 0.45) {
      ctx.strokeStyle = gd() < 0.5 ? "rgba(12,44,26,0.92)" : "rgba(164,224,116,0.9)";
      ctx.lineWidth = 3.4 * u; ctx.lineCap = "round";
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath(); ctx.moveTo(p.x + j * 6 * u, p.y);
        ctx.quadraticCurveTo(p.x + j * 9 * u, p.y - 15 * u,
                             p.x + j * 13 * u, p.y - (24 + gd() * 14) * u);
        ctx.stroke();
      }
    } else if (kind < 0.72) {
      ctx.fillStyle = ["#8a7f6e", "#a89a80", "#6e6250"][Math.floor(gd() * 3)];
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, (13 + gd() * 15) * u, (8 + gd() * 7) * u, gd() * 0.6 - 0.3, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(40,34,28,0.6)"; ctx.lineWidth = 2.6 * u; ctx.stroke();
      ctx.fillStyle = "rgba(240,230,205,0.7)";
      ctx.beginPath();
      ctx.ellipse(p.x - 5 * u, p.y - 4 * u, 8 * u, 3.4 * u, -0.3, 0, 7); ctx.fill();
    } else {
      ell(ctx, view, x, y, 15 + gd() * 13, 10 + gd() * 8, gd() * 0.5 - 0.25,
          ["#1e4d33", "#2e6e4e", "#4a9a52"][Math.floor(gd() * 3)], 0.95, true);
    }
  }
  // forest mass, left-mid: dark irregular woodland with crowns
  ctx.fillStyle = "#1c4630";
  blob(ctx, view, [[-120, 560], [120, 470], [330, 500], [430, 620],
                   [380, 760], [180, 830], [-60, 800], [-140, 680]]);
  ctx.fill();
  const fr = rng(5150);
  for (let i = 0; i < 50; i++) {
    const x = -50 + fr() * 460, y = 505 + fr() * 300, s = 20 + fr() * 40;
    ell(ctx, view, x, y, s, s * 0.72, 0,
        ["#24543a", "#2e6e4e", "#35705e", "#1e4d33"][i % 4], 1, true);
    ell(ctx, view, x - s * 0.3, y - s * 0.34, s * 0.5, s * 0.3, -0.3, "#7fb84e", 0.5);
  }
  // village earth around the lower stations: warm dirt clearing
  ctx.fillStyle = "rgba(168,122,72,0.55)";
  blob(ctx, view, [[90, 800], [420, 720], [760, 740], [900, 860],
                   [720, 1000], [300, 1040], [60, 960]]);
  ctx.fill();
  ctx.fillStyle = "rgba(196,152,92,0.48)";
  blob(ctx, view, [[240, 830], [560, 780], [780, 850], [620, 960], [320, 970]]);
  ctx.fill();
  // gold meadow, mid-right, where the hill rests between groves
  ctx.fillStyle = "rgba(182,140,74,0.44)";
  blob(ctx, view, [[860, 640], [1180, 560], [1420, 660], [1360, 860],
                   [1020, 920], [830, 800]]);
  ctx.fill();
  // rock outcrop under the summit: grey facets, pine-topped
  const rock = [[1120, 560], [1280, 430], [1450, 470], [1500, 640],
                [1360, 730], [1180, 690]];
  ctx.fillStyle = "#7d7468"; blob(ctx, view, rock); ctx.fill();
  ctx.fillStyle = "#9a8f7e";
  blob(ctx, view, [[1280, 430], [1450, 470], [1420, 590], [1260, 560]]); ctx.fill();
  ctx.fillStyle = "#5d554a";
  blob(ctx, view, [[1180, 690], [1360, 730], [1300, 610], [1160, 590]]); ctx.fill();
  ctx.strokeStyle = "rgba(40,34,28,0.55)"; ctx.lineWidth = 4;
  curve(ctx, view, [[1280, 430], [1290, 560], [1260, 690]]); ctx.stroke();
  curve(ctx, view, [[1160, 590], [1300, 610], [1450, 560]]); ctx.stroke();
  // stream falling from the summit side to the foreground:
  // a bright ribbon cutting across every field band
  const stream = [[1620, 330], [1480, 500], [1310, 650], [1120, 800],
                  [920, 930], [720, 1040]];
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "#1f7d94"; ctx.lineWidth = 40 * view.scale;
  curve(ctx, view, stream); ctx.stroke();
  ctx.strokeStyle = "#3fb2c4"; ctx.lineWidth = 24 * view.scale;
  curve(ctx, view, stream); ctx.stroke();
  ctx.strokeStyle = "rgba(240,252,252,0.85)"; ctx.lineWidth = 7 * view.scale;
  ctx.setLineDash([46 * view.scale, 60 * view.scale]);
  curve(ctx, view, stream); ctx.stroke(); ctx.setLineDash([]);
  // waterfall lip + mist where the stream leaves the rock
  ell(ctx, view, 1445, 545, 74, 30, 0.5, "#eaf7f7", 0.75);
  ell(ctx, view, 1400, 585, 96, 36, 0.4, "#ffffff", 0.45);
  // stream bank stones and foam edges along the ribbon
  const sb = rng(9911);
  stream.forEach(([sx, sy], si) => {
    if (si === 0) return;
    for (let j = 0; j < 7; j++) {
      const tt = j / 7;
      const px2 = stream[si - 1][0] + (sx - stream[si - 1][0]) * tt;
      const py2 = stream[si - 1][1] + (sy - stream[si - 1][1]) * tt;
      const side = j % 2 ? 30 : -30;
      ell(ctx, view, px2 + side, py2 + (sb() - 0.5) * 22,
          13 + sb() * 13, 8 + sb() * 6, sb() * 0.6 - 0.3,
          ["#8a7f6e", "#a89a80", "#6e6250"][Math.floor(sb() * 3)], 1, true);
      ell(ctx, view, px2 + side * 0.45, py2 + 8, 17 + sb() * 14, 4.6,
          -0.5, "#f2fbfb", 0.9);
    }
  });
  // switchback dirt path linking the stations, below the cable
  const path = STATIONS.map((s) => [s.x - 30, s.y + 86]);
  ctx.strokeStyle = "rgba(150,110,62,0.85)"; ctx.lineWidth = 30 * view.scale;
  curve(ctx, view, path); ctx.stroke();
  ctx.strokeStyle = "#dfba7e"; ctx.lineWidth = 17 * view.scale;
  curve(ctx, view, path); ctx.stroke();
  ctx.strokeStyle = "rgba(120,88,48,0.7)"; ctx.lineWidth = 4 * view.scale;
  ctx.setLineDash([16 * view.scale, 34 * view.scale]);
  curve(ctx, view, path); ctx.stroke(); ctx.setLineDash([]);
  // stepping stones set into the dirt path
  for (let i = 0; i < path.length - 1; i++) {
    for (let j = 1; j <= 3; j++) {
      const tt = j / 4;
      const sx = path[i][0] + (path[i + 1][0] - path[i][0]) * tt;
      const sy = path[i][1] + (path[i + 1][1] - path[i][1]) * tt;
      ell(ctx, view, sx, sy, 17, 9, -0.45, "#cbb98e", 0.95, true);
    }
  }
  // village outbuildings: small sheds, barrels, drying cloth —
  // lived-in detail between the stations, each one different
  const sheds = [[268, 852, 74, "#a8432b"], [520, 806, 62, "#8f5a34"],
                 [812, 838, 84, "#9c3826"], [1050, 742, 66, "#b5442c"],
                 [1246, 806, 78, "#a85a34"]];
  sheds.forEach(([x, y, s, roof]) => {
    const p = view.toScreen(x, y), u = view.scale;
    shadow(ctx, p.x, p.y + 4, s * 0.62 * u, 8 * u);
    ctx.fillStyle = "#e0cda4";
    ctx.fillRect(p.x - s * 0.5 * u, p.y - s * 0.52 * u, s * u, s * 0.52 * u);
    ctx.fillStyle = "rgba(90,64,40,0.35)";
    ctx.fillRect(p.x + s * 0.22 * u, p.y - s * 0.52 * u, s * 0.28 * u, s * 0.52 * u);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.62 * u, p.y - s * 0.5 * u);
    ctx.lineTo(p.x - s * 0.18 * u, p.y - s * 0.92 * u);
    ctx.lineTo(p.x + s * 0.34 * u, p.y - s * 0.92 * u);
    ctx.lineTo(p.x + s * 0.62 * u, p.y - s * 0.5 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(70,22,12,0.8)"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = "#4a3220";
    ctx.fillRect(p.x - s * 0.11 * u, p.y - s * 0.34 * u, s * 0.22 * u, s * 0.34 * u);
    ctx.fillStyle = "#f6c65c";
    ctx.fillRect(p.x + s * 0.24 * u, p.y - s * 0.4 * u, s * 0.18 * u, s * 0.18 * u);
  });
  [[392, 884], [664, 856], [930, 806], [1150, 866]].forEach(([x, y]) => {
    const p = view.toScreen(x, y), u = view.scale;
    [-16, 14].forEach((dx, i) => {
      ctx.fillStyle = i ? "#8a5a34" : "#a9743c";
      ctx.beginPath();
      ctx.ellipse(p.x + dx * u, p.y - 17 * u, 15 * u, 19 * u, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#5f3d1c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x + dx * u, p.y - 24 * u, 15 * u, 6 * u, 0, 0, 7); ctx.stroke();
    });
  });
  // drying cloth on lines between posts, catching the dawn
  [[452, 872, 596, 838], [884, 884, 1030, 846]].forEach(([x1, y1, x2, y2], li) => {
    const a2 = view.toScreen(x1, y1), b2 = view.toScreen(x2, y2), u = view.scale;
    ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 5 * u; ctx.lineCap = "round";
    line(ctx, a2.x, a2.y, a2.x, a2.y - 58 * u);
    line(ctx, b2.x, b2.y, b2.x, b2.y - 58 * u);
    ctx.strokeStyle = "rgba(60,44,30,0.85)"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a2.x, a2.y - 58 * u);
    ctx.quadraticCurveTo((a2.x + b2.x) / 2, (a2.y + b2.y) / 2 - 44 * u, b2.x, b2.y - 58 * u);
    ctx.stroke();
    const clothCols = ["#f2e4c4", "#c96438", "#7fb8c9", "#e8d8b4"];
    for (let i = 0; i < 4; i++) {
      const t2 = 0.14 + i * 0.22;
      const cx = a2.x + (b2.x - a2.x) * t2;
      const cy = a2.y + (b2.y - a2.y) * t2 - 58 * u + Math.sin(t2 * Math.PI) * 13 * u;
      ctx.fillStyle = clothCols[(i + li) % 4];
      ctx.beginPath();
      ctx.moveTo(cx - 17 * u, cy); ctx.lineTo(cx + 17 * u, cy);
      ctx.lineTo(cx + 13 * u, cy + 38 * u);
      ctx.quadraticCurveTo(cx, cy + 30 * u, cx - 13 * u, cy + 38 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(90,64,40,0.6)"; ctx.lineWidth = 2.5; ctx.stroke();
    }
  });
  // fences and haystacks in the village earth
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 5 * view.scale; ctx.lineCap = "round";
  [[210, 905, 430, 862], [560, 930, 790, 884]].forEach(([x1, y1, x2, y2]) => {
    for (let i = 0; i <= 5; i++) {
      const x = x1 + ((x2 - x1) * i) / 5, y = y1 + ((y2 - y1) * i) / 5;
      const p = view.toScreen(x, y), q = view.toScreen(x, y - 34);
      line(ctx, p.x, p.y, q.x, q.y);
    }
    const a = view.toScreen(x1, y1 - 24), b = view.toScreen(x2, y2 - 24);
    line(ctx, a.x, a.y, b.x, b.y);
  });
  [[330, 905, 46], [700, 895, 56], [980, 800, 42]].forEach(([x, y, s]) => {
    const p = view.toScreen(x, y), u = view.scale;
    shadow(ctx, p.x, p.y + 4, s * u, 9 * u);
    ctx.fillStyle = "#d9a84e";
    ctx.beginPath();
    ctx.moveTo(p.x - s * u, p.y); ctx.quadraticCurveTo(p.x, p.y - s * 1.7 * u, p.x + s * u, p.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(140,96,32,0.8)"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.5 * u, p.y - s * 0.8 * u);
    ctx.quadraticCurveTo(p.x, p.y - s * 1.15 * u, p.x + s * 0.5 * u, p.y - s * 0.8 * u);
    ctx.stroke();
  });
}

// ---------- trees: four silhouettes, many sizes ----------
function drawTree(ctx, view, x, y, s, type, seed) {
  const p = view.toScreen(x, y), u = (view.scale * s) / 100;
  const r = rng(seed);
  shadow(ctx, p.x + 10 * u, p.y + 3, 44 * u, 9 * u);
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(u, u);
  ctx.strokeStyle = "#4a3220"; ctx.lineCap = "round";
  if (type === "pine") {
    ctx.lineWidth = 11; line(ctx, 0, 0, 0, -46);
    const tiers = [[-52, -38, 52], [-42, -78, 42], [-30, -114, 30]];
    tiers.forEach(([x0, ty, x1], i) => {
      ctx.fillStyle = ["#1e4d33", "#24543a", "#2e6e4e"][i];
      ctx.beginPath();
      ctx.moveTo(x0, ty); ctx.lineTo(0, ty - 52); ctx.lineTo(x1, ty);
      ctx.quadraticCurveTo(0, ty + 14, x0, ty); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(10,34,20,0.65)"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "rgba(140,200,120,0.55)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x0 + 8, ty - 4); ctx.lineTo(-4, ty - 44); ctx.stroke();
    });
  } else if (type === "umbrella") {
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -52, -4, -88); ctx.stroke();
    ctx.lineWidth = 7;
    line(ctx, -2, -70, -44, -96); line(ctx, 0, -76, 42, -100);
    [[-44, -100, 42, 24], [38, -102, 46, 26], [0, -118, 54, 30], [-8, -96, 48, 24]]
      .forEach(([lx, ly, lrx, lry], i) => {
        ctx.fillStyle = ["#24543a", "#2e6e4e", "#35705e", "#1e4d33"][i];
        ctx.beginPath(); ctx.ellipse(lx, ly, lrx, lry, -0.04, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(10,34,20,0.65)"; ctx.lineWidth = 4; ctx.stroke();
      });
    ctx.fillStyle = "rgba(156,203,98,0.8)";
    ctx.beginPath(); ctx.ellipse(-26, -130, 34, 15, -0.12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(28, -124, 26, 12, 0.08, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(24,70,44,0.85)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    [-58, -30, 34, 62].forEach((vx, i) => {
      ctx.beginPath(); ctx.moveTo(vx, -92);
      ctx.quadraticCurveTo(vx + 6, -66, vx - 3, -48 - (i % 2) * 14); ctx.stroke();
    });
  } else if (type === "bare") {
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -60, 4, -104); ctx.stroke();
    ctx.lineWidth = 7;
    [[4, -96, -46, -140], [4, -104, 40, -148], [2, -80, -58, -104], [3, -88, 58, -116]]
      .forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 22, x2, y2); ctx.stroke();
      });
    ctx.fillStyle = "#67a854";
    [[-46, -142], [40, -150], [-58, -106], [58, -118], [4, -128]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.ellipse(x, y, 17 + r() * 8, 11, 0, 0, 7); ctx.fill();
    });
  } else { // round: multi-lobe crown, never a single stamp circle
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -44, 2, -78); ctx.stroke();
    ctx.lineWidth = 7;
    line(ctx, 0, -62, -34, -92); line(ctx, 1, -68, 34, -96);
    const lobes = [[-38, -104, 40], [30, -110, 44], [0, -140, 48], [-8, -96, 42]];
    lobes.forEach(([lx, ly, lr], i) => {
      ctx.fillStyle = ["#24543a", "#2e6e4e", "#35705e", "#1e4d33"][i % 4];
      ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(10,34,20,0.60)"; ctx.lineWidth = 4; ctx.stroke();
    });
    ctx.fillStyle = "rgba(156,203,98,0.75)";
    ctx.beginPath(); ctx.ellipse(-22, -146, 30, 16, -0.35, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24, -122, 22, 12, 0.3, 0, 7); ctx.fill();
    // shaded under-crown crescents + leaf clusters: depth inside
    // the silhouette so crowns read grown, not stamped
    ctx.strokeStyle = "rgba(10,34,20,0.65)"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(-30, -92, 34, 20, 0, 0.25, Math.PI - 0.4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(34, -98, 36, 21, 0, 0.3, Math.PI - 0.3); ctx.stroke();
    // leaf marks inside the crown: small light/dark arcs
    const lr2 = rng(seed * 7 + 3);
    for (let j = 0; j < 18; j++) {
      const lx = (lr2() - 0.5) * 130, ly = -92 - lr2() * 74;
      ctx.strokeStyle = j % 2 ? "rgba(190,236,150,0.92)" : "rgba(8,32,20,0.88)";
      ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10 + lr2() * 9, 6 + lr2() * 5, -0.4, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(190,224,140,0.8)";
    [[-44, -128, 13], [6, -158, 15], [44, -132, 12], [-14, -116, 11]].forEach(([lx, ly, lr]) => {
      ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.62, -0.3, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
}

const TREES = [
  [90, 700, 150, "round"], [300, 620, 105, "pine"], [520, 560, 130, "umbrella"],
  [700, 660, 95, "round"], [880, 540, 140, "pine"], [1040, 620, 110, "bare"],
  [1210, 520, 120, "pine"], [1380, 600, 150, "round"], [1540, 470, 125, "pine"],
  [430, 800, 90, "bare"], [640, 850, 120, "round"], [960, 780, 100, "umbrella"],
  [1180, 850, 135, "round"], [1420, 780, 105, "pine"], [200, 880, 110, "umbrella"],
  [780, 470, 90, "pine"], [1120, 420, 95, "bare"], [60, 560, 120, "pine"],
];
const GROVES = [
  [560, 640, 70], [820, 600, 84], [1080, 500, 66], [380, 700, 60],
  [1240, 700, 88], [700, 790, 64], [980, 880, 76], [1500, 620, 70],
  [240, 780, 58], [1340, 420, 56],
];

// ---------- river with sun reflection ----------
function drawRiver(ctx, view, time) {
  const bank = [[-60, 1040], [-60, 900], [170, 845], [420, 885],
                [640, 965], [760, 1040]];
  ctx.fillStyle = "#166e7e"; blob(ctx, view, bank); ctx.fill();
  ctx.fillStyle = "#1f96a8";
  blob(ctx, view, [[-60, 1040], [-60, 945], [200, 895], [440, 930],
                   [620, 1000], [680, 1040]]); ctx.fill();
  ctx.fillStyle = "#57c4c4";
  blob(ctx, view, [[-60, 1040], [-60, 990], [240, 950], [470, 985],
                   [560, 1040]]); ctx.fill();
  // sun path: long warm reflections, not sparkle stamps
  const r = rng(2468);
  for (let i = 0; i < 7; i++) {
    const x = 60 + r() * 380, y = 905 + i * 17 + Math.sin(time * 1.3 + i) * 3;
    ell(ctx, view, x, y, 52 + r() * 60, 6.5, -0.05, "#ffe2a0", 0.55);
  }
  for (let i = 0; i < 5; i++) {
    ell(ctx, view, 90 + r() * 460, 920 + r() * 90, 40 + r() * 46, 5,
        0, "#eaf7f7", 0.6);
  }
  // stony bank + reed clusters where water meets earth
  ctx.strokeStyle = "#e2d3ac"; ctx.lineWidth = 8 * view.scale; ctx.lineCap = "round";
  curve(ctx, view, [[-60, 900], [170, 845], [420, 885], [640, 965]]); ctx.stroke();
  [[120, 872], [300, 862], [500, 905]].forEach(([x, y], ci) => {
    const p = view.toScreen(x, y), u = view.scale;
    ctx.strokeStyle = "#2e6e4e"; ctx.lineWidth = 5 * u;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x + i * 9 * u, p.y);
      ctx.quadraticCurveTo(p.x + i * 13 * u, p.y - 34 * u,
                           p.x + i * 17 * u, p.y - (52 + ((i + ci) % 3) * 12) * u);
      ctx.stroke();
    }
    ctx.fillStyle = "#8a5a34";
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 58 * u, 6 * u, 15 * u, 0, 0, 7); ctx.fill();
  });
}

// ---------- foreground framing (screen space) ----------
function drawForeground(ctx, state) {
  // big tree at the left edge, canopy clear of the checklist:
  // the crossing is seen from inside the place, not above a board
  ctx.save();
  ctx.fillStyle = "#3a2a1c";
  ctx.beginPath();
  ctx.moveTo(-14, 800); ctx.quadraticCurveTo(16, 560, 30, 380);
  ctx.lineTo(58, 380); ctx.quadraticCurveTo(52, 600, 74, 800);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3a2a1c"; ctx.lineCap = "round"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(42, 420);
  ctx.quadraticCurveTo(96, 356, 168, 338); ctx.stroke();
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(40, 470);
  ctx.quadraticCurveTo(88, 438, 140, 440); ctx.stroke();
  const lobes = [[26, 318, 86, 54], [104, 300, 76, 46], [158, 344, 58, 38],
                 [66, 372, 70, 42], [128, 404, 50, 32]];
  lobes.forEach(([x, y, rx, ry], i) => {
    ctx.fillStyle = ["#173d26", "#1e4d33", "#24543a", "#1c4630", "#2e6e4e"][i];
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.12, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "rgba(126,184,92,0.55)";
  ctx.beginPath(); ctx.ellipse(84, 292, 52, 22, -0.25, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(150, 330, 34, 15, -0.2, 0, 7); ctx.fill();
  // leaf-cluster light and shade inside the foreground crown
  [[40, 300, 30], [118, 282, 26], [176, 356, 22], [92, 356, 28], [150, 402, 20]]
    .forEach(([x, y, s], i) => {
      ctx.fillStyle = i % 2 ? "rgba(90,160,84,0.65)" : "rgba(10,36,22,0.55)";
      ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.6, -0.3, 0, 7); ctx.fill();
    });
  const fg = rng(4242);
  for (let i = 0; i < 30; i++) {
    const x = -10 + fg() * 215, y = 262 + fg() * 190, s = 13 + fg() * 22;
    ctx.fillStyle = ["#173d26", "#24543a", "#2e6e4e", "#35705e"][Math.floor(fg() * 4)];
    ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.66, fg() * 0.6 - 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(8,30,18,0.6)"; ctx.lineWidth = 3; ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = "rgba(150,214,110,0.6)";
      ctx.beginPath(); ctx.ellipse(x - s * 0.3, y - s * 0.34, s * 0.5, s * 0.28, -0.3, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(20,14,8,0.65)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(30, 790);
  ctx.quadraticCurveTo(38, 620, 44, 470); ctx.stroke();
  // grassy bottom corners + a foreground rock, low and quiet
  const grass = (x0, flip) => {
    ctx.strokeStyle = "#1e4d33"; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x = x0 + flip * i * 17, h = 44 + ((i * 37) % 46);
      ctx.lineWidth = 8 - (i % 3);
      ctx.beginPath(); ctx.moveTo(x, 802);
      ctx.quadraticCurveTo(x + flip * 8, 802 - h * 0.6, x + flip * 20, 802 - h);
      ctx.stroke();
    }
  };
  grass(6, 1); grass(1274, -1);
  ctx.fillStyle = "#6e6250";
  ctx.beginPath();
  ctx.moveTo(1136, 800); ctx.lineTo(1172, 742); ctx.lineTo(1236, 730);
  ctx.lineTo(1280, 762); ctx.lineTo(1280, 800); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#968a76";
  ctx.beginPath();
  ctx.moveTo(1172, 742); ctx.lineTo(1236, 730); ctx.lineTo(1252, 758);
  ctx.lineTo(1196, 766); ctx.closePath(); ctx.fill();
  ctx.restore();
  void state;
}

export function drawWorld(ctx, state, view) {
  drawSky(ctx, state.storm);
  ctx.save();
  const clipTop = [];
  for (let x = -500; x <= 2100; x += 160) {
    clipTop.push([x, horizonY(x) - 6 + Math.sin(x * 0.008) * 26
                    + Math.sin(x * 0.021) * 10]);
  }
  blob(ctx, view, [...clipTop, [2100, 1450], [-500, 1450]]);
  ctx.clip();
  // hillside base so no sky shows through field seams
  ctx.fillStyle = "#2e5d3e"; ctx.fillRect(0, 0, 1280, 800);
  drawFields(ctx, view);
  drawLandMasses(ctx, view);
  GROVES.forEach(([x, y, s], i) => bushCluster(ctx, view, x, y, s, 3100 + i * 61));
  TREES.forEach(([x, y, s, t], i) => drawTree(ctx, view, x, y, s, t, 700 + i * 37));
  // cloud shadows drifting over the fields, warm light between
  [[420, 620, 260, 74], [1020, 520, 300, 84], [760, 860, 340, 92],
   [1400, 700, 280, 80]].forEach(([x, y, rx, ry]) => {
    ell(ctx, view, x, y, rx, ry, -0.18, "#14301f", 0.10);
    ell(ctx, view, x - rx * 0.2, y - ry * 0.3, rx * 0.7, ry * 0.7, -0.18, "#14301f", 0.07);
  });
  [[640, 700, 240, 66], [1240, 600, 260, 72]].forEach(([x, y, rx, ry]) => {
    ell(ctx, view, x, y, rx, ry, -0.18, "#ffe2a0", 0.16);
  });
  drawRiver(ctx, view, state.time);
  // warm light wash low-left, cool shade high-right: depth by value
  const wg = ctx.createRadialGradient(180, 640, 60, 180, 640, 760);
  wg.addColorStop(0, "rgba(255,202,120,0.40)");
  wg.addColorStop(1, "rgba(255,196,110,0)");
  ctx.fillStyle = wg; ctx.fillRect(0, 0, 1280, 800);
  const cg = ctx.createRadialGradient(1180, 180, 60, 1180, 180, 720);
  cg.addColorStop(0, "rgba(70,80,140,0.16)");
  cg.addColorStop(1, "rgba(70,80,140,0)");
  ctx.fillStyle = cg; ctx.fillRect(0, 0, 1280, 800);
  ctx.restore();
  drawForeground(ctx, state);
}
