// Final grade at the summit delivery: loads, stations, time
// left and water discipline combine into one badge.
import { pill } from "./paint-the-diagonal-tea-terraces.js";

export function gradeFor(state) {
  const loadScore = (state.delivered / 36) * 50;
  const stationScore = (state.reconnected.length / 12) * 30;
  const timeScore = Math.max(0, state.timer / 600) * 12;
  const waterScore = Math.min(8, state.cart.water / 12);
  const total = Math.round(loadScore + stationScore + timeScore + waterScore);
  const letter = total >= 92 ? "S" : total >= 80 ? "A" : total >= 64 ? "B" : total >= 45 ? "C" : "D";
  const word = { S: "SUMMIT MASTER", A: "TEA RUNNER", B: "TERRACE HAND", C: "BASKET CARRIER", D: "STORM CAUGHT" }[letter];
  return { total, letter, word, loadScore, stationScore };
}

export function isWin(state) {
  return state.delivered >= 36 && state.reconnected.length >= 12;
}

export function drawGradeBadge(ctx, state, x, y) {
  const g = gradeFor(state);
  ctx.save();
  pill(ctx, x - 110, y - 44, 220, 88, "rgba(255,248,230,0.95)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#b5442c";
  ctx.font = "bold 44px Arial";
  ctx.fillText(g.letter, x - 58, y + 16);
  ctx.fillStyle = "#33261a";
  ctx.font = "bold 17px Arial";
  ctx.fillText(g.word, x + 34, y - 6);
  ctx.font = "15px Arial";
  ctx.fillText(`${g.total}/100 · ${state.delivered}/36 loads`, x + 34, y + 18);
  ctx.restore();
}

// Grade breakdown lines for the final audit and end screen:
// where the points came from, and the cheapest way up a letter.
export function gradeBreakdown(state) {
  const g = gradeFor(state);
  const lines = [
    `loads ${state.delivered}/36 → ${Math.round(g.loadScore)}/50`,
    `stations ${state.reconnected.length}/12 → ${Math.round(g.stationScore)}/30`,
    `time left ${Math.max(0, Math.round(state.timer))}s, water ${state.cart.water} → ${g.total - Math.round(g.loadScore) - Math.round(g.stationScore)}/20`,
  ];
  const nextAt = { D: 45, C: 64, B: 80, A: 92, S: null }[g.letter];
  return {
    ...g, lines,
    nextLetterAt: nextAt,
    advice: nextAt === null ? "summit master — every terrace reconnected"
      : `${nextAt - g.total} points to the next letter — deliveries pay most`,
  };
}

export function projectedGrade(state, extraLoads, extraStations) {
  const clone = {
    ...state,
    delivered: Math.min(36, state.delivered + extraLoads),
    reconnected: Array.from({ length: Math.min(12, state.reconnected.length + extraStations) }, (_, i) => i),
  };
  return gradeFor(clone);
}
