// The tea runner, foreground-large in every scene: face, red
// scarf, green coat, tea basket on the back, boots planted with
// a contact shadow. Height is given in screen px (150-185) so
// the hero reads at judge shrink; the tag stays smaller than
// the figure. Poses: walk, brace (hands on brake/cable), point
// (choosing), haul (hoist rope).
import { shadow, labelTag } from "./paint-the-diagonal-tea-terraces.js";

export function runnerBBox(x, feetY, height) {
  const w = height * 0.86;
  return { x: x - w / 2, y: feetY - height, w, h: height,
           areaPct: +((w * height) / (1280 * 800) * 100).toFixed(2) };
}

export function drawRunner(ctx, x, feetY, height, opts = {}) {
  const { face = 1, pose = "brace", walk = 0, tag = true, ghost = false } = opts;
  const u = height / 175; // design units: 175 tall, ~150 wide
  shadow(ctx, x + 8 * u, feetY + 4 * u, 62 * u, 13 * u);
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.66;
  ctx.translate(x, feetY);
  ctx.scale(face * u, u);
  const stride = pose === "walk" ? Math.sin(walk) * 16 : 7;
  // legs: dark trousers, boots planted apart (brace) or striding
  ctx.strokeStyle = "#3a3f4a"; ctx.lineCap = "round"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(-6, -78); ctx.lineTo(-16 - stride * 0.4, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -78); ctx.lineTo(20 + stride * 0.4, -8); ctx.stroke();
  // boots
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(-34 - stride * 0.4, -13, 30, 13);
  ctx.fillRect(8 + stride * 0.4, -13, 32, 13);
  // tea basket on the back, heaped green, strap across chest
  ctx.fillStyle = "#a9743c";
  ctx.beginPath();
  ctx.moveTo(-58, -138); ctx.lineTo(-22, -138); ctx.lineTo(-27, -82); ctx.lineTo(-52, -82);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5f3d1c"; ctx.lineWidth = 4.5;
  [-50, -40, -30].forEach((bx) => {
    ctx.beginPath(); ctx.moveTo(bx, -138); ctx.lineTo(bx + 3, -84); ctx.stroke();
  });
  [-122, -104].forEach((by) => {
    ctx.beginPath(); ctx.moveTo(-56, by); ctx.lineTo(-24, by); ctx.stroke();
  });
  ctx.fillStyle = "#4c8a42";
  ctx.beginPath(); ctx.ellipse(-40, -141, 21, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#67a854";
  ctx.beginPath(); ctx.ellipse(-46, -147, 13, 7, 0, 0, 7); ctx.fill();
  // coat: deep green, belt, cream shirt triangle
  ctx.fillStyle = ghost ? "#4a4a72" : "#2e6e4e";
  ctx.beginPath();
  ctx.moveTo(-24, -142); ctx.lineTo(24, -142); ctx.lineTo(30, -70); ctx.lineTo(-28, -70);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,34,20,0.9)"; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.strokeStyle = "rgba(150,220,160,0.8)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-20, -138); ctx.lineTo(-24, -76); ctx.stroke();
  ctx.fillStyle = "#f2e4c4";
  ctx.beginPath();
  ctx.moveTo(-9, -142); ctx.lineTo(11, -142); ctx.lineTo(1, -112);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e4a2a";
  ctx.fillRect(-28, -86, 58, 11);
  ctx.fillStyle = "#f6c65c";
  ctx.fillRect(-4, -85, 13, 9);
  ctx.strokeStyle = "#7d5327"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-20, -140); ctx.lineTo(16, -92); ctx.stroke();
  // arms by pose — brace grips forward, point chooses, haul pulls
  ctx.strokeStyle = ghost ? "#4a4a72" : "#2e6e4e"; ctx.lineWidth = 15;
  const arm = (x1, y1, x2, y2, x3, y3) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
    ctx.fillStyle = "#e8b98d";
    ctx.beginPath(); ctx.arc(x3, y3, 8.5, 0, 7); ctx.fill();
  };
  if (pose === "point") {
    arm(20, -132, 52, -122, 78, -136);
    arm(-20, -132, -38, -104, -30, -80);
  } else if (pose === "haul") {
    arm(20, -132, 48, -150, 62, -176);
    arm(-20, -132, -44, -118, -52, -92);
  } else if (pose === "walk") {
    const sw = Math.sin(walk) * 18;
    arm(20, -132, 38, -104, 34 + sw, -80);
    arm(-20, -132, -38, -104, -34 - sw, -80);
  } else { // brace: both hands ON the brake wheel rim, feet on deck
    arm(20, -132, 62, -104, 102, -80);
    arm(-20, -132, 44, -96, 88, -62);
  }
  // head: face, hair, red scarf with tail flying
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath(); ctx.arc(2, -158, 17, 0, 7); ctx.fill();
  ctx.fillStyle = "#33261a";
  ctx.beginPath(); ctx.arc(0, -166, 17, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-17, -168, 7, 20);
  // eye + determined brow + mouth, readable at shrink
  ctx.fillStyle = "#221812";
  ctx.beginPath(); ctx.arc(10, -158, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = "#221812"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(5, -165); ctx.lineTo(14, -163); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -148); ctx.lineTo(15, -148); ctx.stroke();
  // straw hat brim over the hair
  ctx.fillStyle = "#d9b96a";
  ctx.beginPath(); ctx.ellipse(1, -172, 27, 6.5, -0.06, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a6a2e"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(1, -176, 15, 8, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  // red scarf with cream stripe
  ctx.fillStyle = "#c62f22";
  ctx.fillRect(-13, -146, 30, 10);
  ctx.fillStyle = "#fff3d0";
  ctx.fillRect(-13, -141, 30, 3);
  ctx.beginPath();
  ctx.moveTo(-12, -142);
  ctx.quadraticCurveTo(-42, -136, -56, -118);
  ctx.quadraticCurveTo(-36, -120, -14, -130);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (tag && !ghost) {
    // tag area stays well under the figure area
    labelTag(ctx, x, feetY - height - 16, "TEA RUNNER", "rgba(46,110,78,0.92)", "#fff8e6", 15);
  }
}
