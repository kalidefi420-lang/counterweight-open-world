// The other two vehicles, pictured working: the hand trolley
// (yard shuttle between shed stack and cart) and the river boat
// (low route when the path floods). Both grounded — trolley
// wheels on the yard stones, boat hull in the teal water.
import { shadow, line } from "./paint-the-diagonal-tea-terraces.js";
import { drawChest } from "./draw-the-cable-cart-and-counter-cart.js";

export function drawTrolley(ctx, x, groundY, width, opts = {}) {
  const { loads = 2, face = 1 } = opts;
  const u = width / 240;
  shadow(ctx, x + 6 * u, groundY + 4 * u, width * 0.44, 13 * u);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(face * u, u);
  // bed + rails
  ctx.fillStyle = "#7a4a28";
  ctx.fillRect(-118, -52, 236, 16);
  ctx.fillStyle = "#5f3a20";
  ctx.fillRect(-118, -36, 236, 10);
  ctx.strokeStyle = "#5f3a20"; ctx.lineWidth = 7; ctx.lineCap = "round";
  [-110, 110].forEach((rx) => line(ctx, rx, -52, rx, -92));
  line(ctx, -114, -92, 114, -92);
  // push handles the runner hauls on
  ctx.lineWidth = 9;
  line(ctx, -118, -46, -168, -96);
  line(ctx, -168, -96, -150, -108);
  // big spoked wheels touching the ground line
  [-78, 78].forEach((wx) => {
    ctx.fillStyle = "#3c3f45";
    ctx.beginPath(); ctx.arc(wx, -26, 27, 0, 7); ctx.fill();
    ctx.fillStyle = "#c8b280";
    ctx.beginPath(); ctx.arc(wx, -26, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a8f98"; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + 0.5;
      line(ctx, wx - Math.cos(a) * 23, -26 - Math.sin(a) * 23,
                wx + Math.cos(a) * 23, -26 + Math.sin(a) * 23);
    }
  });
  // tea chests aboard
  for (let i = 0; i < Math.min(3, loads); i++) {
    drawChest(ctx, -104 + i * 66, -108, 60, 54, i + 2);
  }
  ctx.restore();
}

export function drawBoat(ctx, x, waterY, width, opts = {}) {
  const { face = 1, loads = 2, bob = 0 } = opts;
  const u = width / 300;
  ctx.save();
  ctx.translate(x, waterY + Math.sin(bob) * 4 * u);
  ctx.scale(face * u, u);
  // hull sitting in the water, bow up
  ctx.fillStyle = "#6e4a2a";
  ctx.beginPath();
  ctx.moveTo(-150, -34); ctx.lineTo(128, -34);
  ctx.quadraticCurveTo(158, -30, 150, -58);
  ctx.lineTo(118, -16); ctx.quadraticCurveTo(0, 26, -118, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a5f36";
  ctx.fillRect(-150, -42, 282, 12);
  ctx.strokeStyle = "rgba(60,38,20,0.6)"; ctx.lineWidth = 4;
  line(ctx, -132, -18, 122, -18);
  line(ctx, -104, -2, 100, -2);
  // cabin with red roof + tea chests in the hold
  ctx.fillStyle = "#f2e4c4";
  ctx.fillRect(-96, -92, 92, 52);
  ctx.fillStyle = "#b5442c";
  ctx.beginPath();
  ctx.moveTo(-108, -90); ctx.lineTo(-50, -122); ctx.lineTo(8, -90);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f6c65c";
  ctx.fillRect(-78, -78, 26, 24);
  ctx.strokeStyle = "#6e4a2a"; ctx.lineWidth = 3;
  ctx.strokeRect(-78, -78, 26, 24);
  for (let i = 0; i < Math.min(3, loads); i++) {
    drawChest(ctx, 22 + i * 42, -84, 40, 42, i);
  }
  // mast + furled sail + lantern
  ctx.strokeStyle = "#5f4128"; ctx.lineWidth = 7; ctx.lineCap = "round";
  line(ctx, -118, -40, -118, -168);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(-118, -164); ctx.lineTo(-70, -96); ctx.lineTo(-118, -92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f6c65c";
  ctx.beginPath(); ctx.arc(142, -70, 9, 0, 7); ctx.fill();
  ctx.restore();
  // waterline foam where hull meets river
  ctx.save();
  ctx.strokeStyle = "rgba(230,250,248,0.8)"; ctx.lineWidth = 4; ctx.lineCap = "round";
  line(ctx, x - width * 0.44, waterY + 8 * u, x + width * 0.44, waterY + 8 * u);
  ctx.restore();
}
