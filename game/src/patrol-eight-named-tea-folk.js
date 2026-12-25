// Eight named tea folk patrol their home terraces — weighers,
// pickers, the bell keeper — so the hillside reads inhabited.
// The Tea Master (rival) has his own ghost-ETA module.
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { shadow } from "./paint-the-diagonal-tea-terraces.js";

export const NPCS = [
  { name: "Old Fen",     role: "boat keeper",  home: 0,  coat: "#31556e", hat: "#d9b96a" },
  { name: "Mira",        role: "gauge reader", home: 1,  coat: "#7a3b5e", hat: "#e8dcc0" },
  { name: "Tomas",       role: "picker",       home: 2,  coat: "#3f6e46", hat: "#d9b96a" },
  { name: "Aunt Sui",    role: "basket mender",home: 3,  coat: "#8a5a2b", hat: "#c94f38" },
  { name: "Bram",        role: "weigher",      home: 4,  coat: "#54486e", hat: "#e8dcc0" },
  { name: "Lian",        role: "drying hand",  home: 5,  coat: "#2e6e6a", hat: "#d9b96a" },
  { name: "Petra",       role: "flag signaler",home: 7,  coat: "#a03a3a", hat: "#e8dcc0" },
  { name: "Grandpa Ito", role: "bell keeper",  home: 10, coat: "#3c4a6e", hat: "#8a8f98" },
];

export function npcPosAt(npc, time) {
  const s = STATIONS[npc.home];
  const phase = npc.home * 1.7;
  return {
    x: s.x + Math.sin(time * 0.22 + phase) * 74,
    y: s.y + 44 + Math.cos(time * 0.17 + phase) * 14,
    face: Math.cos(time * 0.22 + phase) >= 0 ? 1 : -1,
  };
}

export function drawNPCs(ctx, state, view) {
  for (const npc of NPCS) {
    const w = npcPosAt(npc, state.time);
    const p = view.toScreen(w.x, w.y);
    if (p.x < -40 || p.x > 1320 || p.y < -60 || p.y > 860) continue;
    const s = view.scale;
    shadow(ctx, p.x, p.y + 4 * s, 26 * s, 6 * s);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(w.face * s, s);
    // coat body, legs mid-stride, head, hat
    ctx.fillStyle = npc.coat;
    ctx.beginPath();
    ctx.moveTo(-9, -34); ctx.lineTo(9, -34); ctx.lineTo(12, 0); ctx.lineTo(-12, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8b98d";
    ctx.beginPath(); ctx.arc(0, -42, 8, 0, 7); ctx.fill();
    ctx.fillStyle = npc.hat;
    ctx.beginPath(); ctx.ellipse(0, -48, 14, 4.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -51, 8, 5, 0, Math.PI, 0); ctx.fill();
    // basket on the back
    ctx.fillStyle = "#a9743c";
    ctx.fillRect(-17, -36, 10, 16);
    ctx.fillStyle = "#4c8a42";
    ctx.beginPath(); ctx.ellipse(-12, -37, 6, 3.5, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
}
