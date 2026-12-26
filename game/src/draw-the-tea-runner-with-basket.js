// The tea runner in side profile, foreground-large: straw hat
// over a hair bun, nose/chin profile, red scarf streaming back
// with the climb, coat flaring, legs braced on the deck, one
// hand on the brake wheel and one on the rope, tea basket
// heaped on the back, warm rim light on the leading edge.
// Height in screen px; tag stays smaller than the figure.
import { shadow, labelTag } from "./paint-the-diagonal-tea-terraces.js";

export function runnerBBox(x, feetY, height) {
  const w = height * 0.95;
  return { x: x - w / 2, y: feetY - height, w, h: height,
           areaPct: +((w * height) / (1280 * 800) * 100).toFixed(2) };
}

export function drawRunner(ctx, x, feetY, height, opts = {}) {
  const { face = 1, pose = "brace", walk = 0, tag = true, ghost = false, lean = 0 } = opts;
  const u = height / 175;
  shadow(ctx, x + 6 * u, feetY + 4 * u, 66 * u, 13 * u);
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.66;
  ctx.translate(x, feetY);
  ctx.scale(face * u, u);
  if (lean) ctx.rotate(lean); // body weight into the haul
  const sw = pose === "walk" ? Math.sin(walk) * 18 : 0;
  const limb = (pts, w, col) => {
    ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  };
  // braced stride: front knee bent into the climb, back leg
  // trailing straight — the body is working, not standing
  limb([[-8, -82], [-30 - sw * 0.5, -48], [-46 - sw, -10]], 18, "#333a46");
  limb([[2, -82], [26 + sw * 0.5, -46], [34 + sw, -10]], 19, "#3f4654");
  ctx.fillStyle = "#4a3220";
  ctx.beginPath(); // back boot, toe dug in
  ctx.moveTo(-62 - sw, 0); ctx.lineTo(-30 - sw, 0); ctx.lineTo(-34 - sw, -13);
  ctx.lineTo(-54 - sw, -13); ctx.closePath(); ctx.fill();
  ctx.beginPath(); // front boot planted flat
  ctx.moveTo(20 + sw, 0); ctx.lineTo(56 + sw, 0); ctx.lineTo(52 + sw, -13);
  ctx.lineTo(28 + sw, -13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,214,150,0.85)"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(28 + sw, -13); ctx.lineTo(52 + sw, -13); ctx.stroke();
  // tea basket high on the back, heaped, woven bands
  ctx.fillStyle = "#a9743c";
  ctx.beginPath();
  ctx.moveTo(-76, -150); ctx.lineTo(-30, -146); ctx.lineTo(-36, -84);
  ctx.lineTo(-66, -84); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5f3d1c"; ctx.lineWidth = 5; ctx.stroke();
  ctx.lineWidth = 4;
  [-64, -52, -41].forEach((bx) => {
    ctx.beginPath(); ctx.moveTo(bx, -148); ctx.lineTo(bx + 4, -86); ctx.stroke();
  });
  [-128, -106].forEach((by) => {
    ctx.beginPath(); ctx.moveTo(-73, by); ctx.lineTo(-33, by + 2); ctx.stroke();
  });
  ctx.fillStyle = "#4c8a42";
  ctx.beginPath(); ctx.ellipse(-53, -154, 26, 12, -0.08, 0, 7); ctx.fill();
  ctx.fillStyle = "#7fc45e";
  ctx.beginPath(); ctx.ellipse(-60, -161, 16, 8, -0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-42, -158, 12, 7, 0.25, 0, 7); ctx.fill();
  // coat leaning into the slope, skirt flaring behind, folds
  const coat = ghost ? "#4a4a72" : "#1f7a4a";
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-16, -146);           // back shoulder
  ctx.quadraticCurveTo(16, -150, 26, -134);  // chest forward
  ctx.quadraticCurveTo(30, -104, 20, -78);   // belly to hip
  ctx.lineTo(30, -58);             // coat front hem
  ctx.quadraticCurveTo(-6, -66, -40, -54);   // flared back hem
  ctx.quadraticCurveTo(-30, -104, -16, -146);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(8,34,20,0.92)"; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "rgba(10,44,26,0.75)"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -138); ctx.quadraticCurveTo(-12, -102, -18, -64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -132); ctx.quadraticCurveTo(8, -100, 2, -66); ctx.stroke();
  // warm rim light down the leading edge (sun low-left answers)
  ctx.strokeStyle = "rgba(255,206,120,0.95)"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(24, -136); ctx.quadraticCurveTo(31, -104, 21, -79);
  ctx.lineTo(29, -59); ctx.stroke();
  ctx.fillStyle = "#f2e4c4"; // shirt wedge at the throat
  ctx.beginPath();
  ctx.moveTo(6, -146); ctx.lineTo(24, -136); ctx.lineTo(12, -116);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e4a2a"; ctx.fillRect(-24, -90, 50, 12); // belt
  ctx.fillStyle = "#f6c65c"; ctx.fillRect(8, -89, 14, 10);
  limb([[-14, -142], [16, -94]], 8, "#7d5327"); // basket strap
  // arms: far arm darker to the rope, near arm to the brake
  const hand = (hx, hy) => {
    ctx.fillStyle = "#e8b98d";
    ctx.beginPath(); ctx.arc(hx, hy, 9.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(120,72,40,0.8)"; ctx.lineWidth = 3; ctx.stroke();
  };
  if (pose === "point") {
    limb([[4, -134], [30, -112], [44, -84]], 15, ghost ? coat : "#17603a");
    hand(44, -84);
    limb([[16, -136], [58, -130], [94, -142]], 16, coat);
    hand(94, -142);
  } else if (pose === "haul") {
    limb([[4, -134], [34, -152], [52, -182]], 15, ghost ? coat : "#17603a");
    hand(52, -182);
    limb([[16, -136], [52, -148], [70, -178]], 16, coat);
    hand(70, -178);
  } else if (pose === "walk") {
    limb([[4, -134], [22, -106], [16 - sw, -78]], 15, ghost ? coat : "#17603a");
    hand(16 - sw, -78);
    limb([[16, -136], [36, -108], [34 + sw, -80]], 16, coat);
    hand(34 + sw, -80);
  } else { // brace: near hand ON brake rim, far hand hauling rope
    limb([[2, -132], [36, -108], [72, -74]], 15, ghost ? coat : "#17603a");
    hand(72, -74);
    limb([[16, -136], [58, -118], [100, -92]], 17, coat);
    ctx.strokeStyle = "rgba(255,206,120,0.9)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(58, -126); ctx.lineTo(98, -100); ctx.stroke();
    hand(100, -92);
  }
  // head in profile: forehead, nose, lips, chin, jaw to neck
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath();
  ctx.moveTo(-4, -146);            // neck back
  ctx.quadraticCurveTo(-12, -166, -2, -178); // skull back
  ctx.quadraticCurveTo(14, -188, 24, -176);  // crown to forehead
  ctx.lineTo(27, -166);            // brow
  ctx.lineTo(34, -158);            // nose tip
  ctx.lineTo(26, -154);            // under nose
  ctx.lineTo(29, -149);            // lips
  ctx.lineTo(24, -142);            // chin
  ctx.quadraticCurveTo(14, -136, 8, -140);   // jaw
  ctx.lineTo(10, -146);            // throat
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,72,40,0.75)"; ctx.lineWidth = 3.5; ctx.stroke();
  // hair swept back into a bun, warm edge
  ctx.fillStyle = "#33261a";
  ctx.beginPath();
  ctx.moveTo(-6, -150);
  ctx.quadraticCurveTo(-16, -172, -2, -182);
  ctx.quadraticCurveTo(14, -190, 24, -178);
  ctx.quadraticCurveTo(8, -176, 2, -166);
  ctx.quadraticCurveTo(-4, -156, -6, -150);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(-13, -172, 10, 0, 7); ctx.fill(); // bun
  ctx.strokeStyle = "rgba(255,206,120,0.85)"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(-13, -172, 10, -2.4, -0.6); ctx.stroke();
  // eye + brow + cheek, readable at shrink
  ctx.fillStyle = "#221812";
  ctx.beginPath(); ctx.arc(19, -164, 3, 0, 7); ctx.fill();
  ctx.strokeStyle = "#221812"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(13, -170); ctx.lineTo(23, -168); ctx.stroke();
  ctx.fillStyle = "rgba(224,122,90,0.55)";
  ctx.beginPath(); ctx.ellipse(16, -152, 6, 4, 0, 0, 7); ctx.fill();
  // straw hat tilted into the wind, band + brim shadow
  ctx.save(); ctx.translate(6, -182); ctx.rotate(-0.14);
  ctx.fillStyle = "#d9b96a";
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 8, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a6a2e"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-2, -3, 19, 12, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#c62f22"; ctx.fillRect(-21, -6, 38, 6);
  ctx.restore();
  // red scarf: wrap at throat, long tail streaming behind
  ctx.fillStyle = "#c62f22";
  ctx.beginPath();
  ctx.moveTo(-8, -148); ctx.lineTo(16, -144); ctx.lineTo(14, -132);
  ctx.lineTo(-6, -134); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3d0"; ctx.fillRect(-7, -140, 22, 3.5);
  ctx.fillStyle = "#c62f22";
  ctx.beginPath();
  ctx.moveTo(-6, -144);
  ctx.quadraticCurveTo(-44, -150, -74, -132);
  ctx.quadraticCurveTo(-46, -128, -70, -116);
  ctx.quadraticCurveTo(-38, -122, -4, -132);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,16,10,0.8)"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.restore();
  if (tag && !ghost) {
    labelTag(ctx, x - 74 * u, feetY - height - 28, "TEA RUNNER", "rgba(23,96,58,0.94)", "#fff8e6", 15);
  }
}
