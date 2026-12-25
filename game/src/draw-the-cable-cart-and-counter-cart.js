// The cable cart and its counter-cart, foreground-large: timber
// deck, tea chests stacked by load count, blue water tank with
// a visible level and trim valve, red brake wheel the runner
// braces on, hanger arms up to the cable, wheels and a contact
// shadow on the terrace below. The counter-cart is the same
// machine as a PALE SILHOUETTE on its station platform — pale
// deck/chests/tank/wheels/hanger with a thick dashed navy
// outline tracing the machine (no glass panel, no bands), so
// the ghost reads as a place + machine, not a UI box.
// Level deck, tilt 0 degrees.
import { shadow, line } from "./paint-the-diagonal-tea-terraces.js";

export function cartBBox(x, deckY, width) {
  const h = width * 0.46;
  return { x: x - width / 2, y: deckY - h * 0.72, w: width, h,
           areaPct: +((width * h) / (1280 * 800) * 100).toFixed(2) };
}

export function drawChest(ctx, x, y, w, h, tone = 0, ghost = false) {
  const woods = ghost ? ["#e3c491", "#d4af76", "#eed3a4"] : ["#c98a3e", "#a8743c", "#e0aa58"];
  ctx.fillStyle = woods[tone % 3];
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = ghost ? "#2e4266" : "#4e3520"; ctx.lineWidth = 6;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = ghost ? "#b8a888" : "#6e4a2a";
  ctx.fillRect(x, y + h * 0.42, w, 7);
  // v2.1 timber plank seams + lit top edge on every chest
  ctx.strokeStyle = ghost ? "rgba(46,66,102,0.75)" : "rgba(78,53,32,0.80)"; ctx.lineWidth = 3.5;
  line(ctx, x + w * 0.25, y + 3, x + w * 0.25, y + h - 3);
  line(ctx, x + w * 0.75, y + 3, x + w * 0.75, y + h - 3);
  ctx.strokeStyle = "rgba(255,240,205,0.85)"; ctx.lineWidth = 3.5;
  line(ctx, x + 3, y + 4, x + w - 3, y + 4);
  ctx.strokeStyle = ghost ? "rgba(46,66,102,0.80)" : "rgba(78,53,32,0.85)"; ctx.lineWidth = 4;
  line(ctx, x + 3, y + h - 3, x + w - 3, y + 3);
  line(ctx, x + 3, y + 3, x + w - 3, y + h - 3);
  ctx.fillStyle = ghost ? "rgba(46,66,102,0.85)" : "rgba(62,40,22,0.9)";
  ctx.fillRect(x + w * 0.44, y, w * 0.12, h);
  ctx.fillStyle = ghost ? "#4a7a9c" : "#2e6e4e";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w * 0.16, h * 0.20, -0.6, 0, 7);
  ctx.fill();
  ctx.strokeStyle = ghost ? "#4a7a9c" : "#2e6e4e"; ctx.lineWidth = 2.4;
  line(ctx, x + w * 0.38, y + h * 0.66, x + w * 0.62, y + h * 0.34);
}

export function drawCart(ctx, x, deckY, width, opts = {}) {
  const { loads = 3, tank = 70, brake = true, ghost = false,
          cableY = null, shadowY = null, counter = false } = opts;
  const u = width / 340;
  if (shadowY != null) {
    // strong contact shadow: dark core under the machine so
    // cart and counter-cart sit ON their terrace at shrink
    ctx.save();
    ctx.fillStyle = "rgba(10,24,14,0.18)";
    ctx.beginPath();
    ctx.ellipse(x + 8 * u, shadowY, width * 0.50, 19 * u, 0, 0, 7);
    ctx.fill();
    ctx.restore();
    shadow(ctx, x + 10 * u, shadowY, width * 0.46, 17 * u);
  }
  if (ghost) {
    // Station platform BEHIND/under the ghost machine: one
    // stone slab with a cream lip and three large blocks, so
    // the counter-cart sits at a real place. No panel fill.
    const py = deckY + 56 * u;
    ctx.save();
    ctx.fillStyle = "rgba(16,30,20,0.42)";
    ctx.beginPath(); ctx.ellipse(x, py + 40 * u, width * 0.62, 17 * u, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7d6f5a";
    ctx.beginPath();
    ctx.moveTo(x - width * 0.53, py + 36 * u);
    ctx.lineTo(x - width * 0.46, py);
    ctx.lineTo(x + width * 0.46, py);
    ctx.lineTo(x + width * 0.53, py + 36 * u);
    ctx.closePath(); ctx.fill();
    const platCols = ["#cbb98e", "#a89a80", "#bfae8a"];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = platCols[i];
      ctx.fillRect(x - width * 0.44 + i * width * 0.30, py + 9 * u, width * 0.27, 23 * u);
    }
    ctx.fillStyle = "#f2e4c4";
    ctx.fillRect(x - width * 0.48, py - 4 * u, width * 0.96, 10 * u);
    ctx.strokeStyle = "rgba(74,60,42,0.95)"; ctx.lineWidth = 3.5;
    ctx.strokeRect(x - width * 0.48, py - 4 * u, width * 0.96, 10 * u);
    ctx.restore();
  }
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.84; // next-state preview, readable
  ctx.translate(x, deckY);
  ctx.scale(u, u);
  const body = ghost ? "#c9b18a" : "#7a4a28";
  const bodyDark = ghost ? "#2e4266" : "#5f3a20";
  // hanger: anchored pulley, far hub
  if (cableY != null) {
    const top = (cableY - deckY) / u;
    ctx.strokeStyle = bodyDark; ctx.lineWidth = 14; ctx.lineCap = "round";
    line(ctx, -118, -18, -118, top + 14);
    line(ctx, 118, -18, 118, top + 14);
    ctx.lineWidth = 10;
    line(ctx, -118, top + 14, 118, top + 14);
    [-118, 118].forEach((hx) => {
      const r = (hx > 0) !== ghost ? 17 : 7;
      ctx.fillStyle = ghost ? "#2e4266" : "#3c3f45";
      ctx.beginPath(); ctx.arc(hx, top + 6, r, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff6e0"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(hx, top + 6, r, 0, 7); ctx.stroke();
      ctx.fillStyle = ghost ? "#dfe9f5" : "#c8b280";
      ctx.beginPath(); ctx.arc(hx, top + 6, r * .38, 0, 7); ctx.fill();
    });
  }
  // deck frame + side rails
  ctx.fillStyle = body;
  ctx.fillRect(-170, -16, 340, 20);
  ctx.fillStyle = ghost ? "#a68f68" : bodyDark;
  ctx.fillRect(-170, 4, 340, 12);
  // dark silhouette edge around the whole deck
  ctx.strokeStyle = bodyDark; ctx.lineWidth = 5.5; ctx.lineJoin = "round";
  ctx.strokeRect(-170, -16, 340, 32);
  ctx.strokeStyle = ghost ? "rgba(34,56,94,0.9)" : "rgba(30,20,12,0.9)"; ctx.lineWidth = 4;
  for (let px = -128; px <= 128; px += 64) line(ctx, px, -16, px, 16);
  ctx.strokeStyle = ghost ? "#ffffff" : "rgba(255,230,190,0.85)"; ctx.lineWidth = 3.4;
  line(ctx, -170, -14, 170, -14);
  ctx.strokeStyle = bodyDark; ctx.lineWidth = 8; ctx.lineCap = "round";
  [-162, -54, 54, 162].forEach((rx) => line(ctx, rx, -16, rx, -64));
  line(ctx, -166, -64, 166, -64);
  // wheels under the deck, touching their rail line
  [-112, 112].forEach((wx) => {
    ctx.fillStyle = ghost ? "#46608c" : "#3c3f45";
    ctx.beginPath(); ctx.arc(wx, 30, 24, 0, 7); ctx.fill();
    ctx.fillStyle = ghost ? "#dfe9f5" : "#8a8f98";
    ctx.beginPath(); ctx.arc(wx, 30, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = ghost ? "#dfe9f5" : "#5a5e66"; ctx.lineWidth = 4.5;
    line(ctx, wx - 17, 30, wx + 17, 30);
    line(ctx, wx, 13, wx, 47);
  });
  ctx.strokeStyle = ghost ? "rgba(34,56,94,0.9)" : "rgba(60,44,30,0.85)"; ctx.lineWidth = 9;
  line(ctx, -168, 52, 168, 52);
  // tea chests stacked by real load count (max pictured 6)
  const pictured = Math.max(0, Math.min(6, loads));
  const slots = [[-158, -78], [-96, -78], [-34, -78], [-128, -132], [-66, -132], [-96, -186]];
  for (let i = 0; i < pictured; i++) {
    drawChest(ctx, slots[i][0], slots[i][1], 58, 54, i + (counter ? 1 : 0), ghost);
  }
  if (pictured === 0) {
    ctx.strokeStyle = "rgba(95,58,32,0.6)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(-158, -78, 180, 60);
    ctx.setLineDash([]);
  }
  // water tank with level + trim valve wheel
  const tx = 58, ty = -118, tw = 86, th = 100;
  ctx.fillStyle = ghost ? "#c3d8dc" : "#1e5d7e";
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.fill();
  const level = Math.max(0.06, Math.min(1, tank / 100));
  ctx.fillStyle = ghost ? "#86b6c4" : "#2ea8b8";
  ctx.beginPath();
  ctx.roundRect(tx + 6, ty + th * (1 - level) + 4, tw - 12, th * level - 10, 8);
  ctx.fill();
  ctx.strokeStyle = ghost ? "#2e4266" : "#1e4a5e"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.stroke();
  [0.25, 0.5, 0.75].forEach((f) => {
    ctx.strokeStyle = "rgba(255,248,230,0.85)"; ctx.lineWidth = 3.4;
    line(ctx, tx + 8, ty + th * f, tx + 28, ty + th * f);
  });
  // trim valve: small red wheel on the tank side
  ctx.strokeStyle = "#c62f22"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(tx + tw + 4, ty + 30, 14, 0, 7); ctx.stroke();
  line(ctx, tx + tw - 10, ty + 30, tx + tw + 18, ty + 30);
  line(ctx, tx + tw + 4, ty + 16, tx + tw + 4, ty + 44);
  // brake wheel at the deck end
  const bx = 150, by = -96;
  ctx.strokeStyle = bodyDark; ctx.lineWidth = 9;
  line(ctx, bx, -16, bx, by + 10);
  ctx.strokeStyle = brake ? "#c62f22" : "#8a8f98"; ctx.lineWidth = 9.5;
  ctx.beginPath(); ctx.arc(bx, by, 29, 0, 7); ctx.stroke();
  ctx.lineWidth = 6.5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3 + (brake ? 0.4 : 1.1);
    line(ctx, bx - Math.cos(a) * 27, by - Math.sin(a) * 27,
              bx + Math.cos(a) * 27, by + Math.sin(a) * 27);
  }
  ctx.fillStyle = ghost ? "#2e4266" : "#3c3f45";
  ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill();
  if (brake) {
    ctx.fillStyle = "#c62f22";
    ctx.fillRect(96, 8, 34, 13);
  }
  if (ghost) {
    // Thick dashed navy outline TRACING the silhouette:
    // chest stack, tank and deck as one machine outline,
    // open sky/terrace visible around and above it.
    ctx.strokeStyle = "rgba(34,56,94,0.97)"; ctx.lineWidth = 9.5;
    ctx.setLineDash([24, 14]); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const chestTop = pictured > 3 ? -138 : -84;
    ctx.beginPath();
    ctx.moveTo(-172, 56);
    ctx.lineTo(-172, -84);
    ctx.lineTo(-164, -84);
    ctx.lineTo(-164, chestTop);
    ctx.lineTo(28, chestTop);
    ctx.lineTo(28, -84);
    ctx.lineTo(52, -84);
    ctx.lineTo(52, -124);
    ctx.lineTo(150, -124);
    ctx.lineTo(150, -70);
    ctx.lineTo(178, -70);
    ctx.lineTo(178, 56);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    // LARGE translucent drop arrow beside the hanger, halo
    // under navy: this machine drops to its station ring as
    // yours rises — causality readable masked at 256px
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,246,224,0.90)"; ctx.lineWidth = 26;
    line(ctx, -208, -184, -208, -72);
    ctx.strokeStyle = "rgba(34,56,94,0.92)"; ctx.lineWidth = 16;
    line(ctx, -208, -184, -208, -72);
    ctx.fillStyle = "rgba(255,246,224,0.92)";
    ctx.beginPath();
    ctx.moveTo(-208, -20); ctx.lineTo(-243, -82); ctx.lineTo(-173, -82);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(34,56,94,0.95)";
    ctx.beginPath();
    ctx.moveTo(-208, -30); ctx.lineTo(-235, -79); ctx.lineTo(-181, -79);
    ctx.closePath(); ctx.fill();
    // ghost copies above: where it was a breath ago (falling)
    ctx.strokeStyle = "rgba(34,56,94,0.45)"; ctx.lineWidth = 11;
    line(ctx, -208, -234, -208, -204);
    ctx.strokeStyle = "rgba(34,56,94,0.22)";
    line(ctx, -208, -284, -208, -258);
  }
  ctx.restore();
}
