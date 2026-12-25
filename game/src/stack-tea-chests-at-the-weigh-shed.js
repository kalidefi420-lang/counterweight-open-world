// Tea chests stacked at the weigh shed: the pile shrinks as
// loads are hauled, so remaining work is pictured, not counted
// twice in HUD text. Chests carry the green leaf stencil.
import { drawChest } from "./draw-the-cable-cart-and-counter-cart.js";
import { shadow } from "./paint-the-diagonal-tea-terraces.js";

export function chestPileSize(state) {
  return Math.max(0, Math.min(9, Math.ceil(state.shedLoads / 4)));
}

export function drawChestStack(ctx, state, x, groundY, u = 1) {
  const n = chestPileSize(state);
  shadow(ctx, x, groundY + 5 * u, 118 * u, 14 * u);
  const slots = [
    [-112, -56], [-38, -56], [36, -56],
    [-76, -110], [-2, -110], [72, -110],
    [-40, -164], [34, -164], [-4, -218],
  ];
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(u, u);
  for (let i = 0; i < n; i++) {
    drawChest(ctx, slots[i][0], slots[i][1], 70, 54, i);
  }
  // loose basket + scale weights beside the pile
  ctx.fillStyle = "#a9743c";
  ctx.beginPath();
  ctx.moveTo(122, -40); ctx.lineTo(168, -40); ctx.lineTo(160, 0); ctx.lineTo(130, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4c8a42";
  ctx.beginPath(); ctx.ellipse(145, -43, 24, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3c3f45";
  [[-146, -18, 17], [-146, -46, 13], [-146, -68, 10]].forEach(([wx, wy, wr]) => {
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, 7); ctx.fill();
  });
  ctx.restore();
  return n;
}

export function chestPileReport(state) {
  return {
    picturedChests: chestPileSize(state),
    loadsAtShed: state.shedLoads,
    verdict: state.shedLoads === 0 ? "shed empty — every load is hauled or aboard"
      : state.shedLoads <= 6 ? "pile nearly gone — final trips"
      : "full harvest waiting at the shed",
  };
}

// Delivered chests stacked at a reconnected station platform:
// the pile grows where tea lands, mirroring the shed pile.
export function drawDeliveredStack(ctx, x, groundY, deliveredHere, u = 1) {
  const n = Math.max(0, Math.min(6, deliveredHere));
  shadow(ctx, x, groundY + 4 * u, 82 * u, 11 * u);
  const slots = [[-76, -48], [-8, -48], [60, -48], [-42, -94], [26, -94], [-8, -140]];
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(u, u);
  for (let i = 0; i < n; i++) {
    drawChest(ctx, slots[i][0], slots[i][1], 62, 46, i + 1);
  }
  ctx.restore();
  return n;
}
