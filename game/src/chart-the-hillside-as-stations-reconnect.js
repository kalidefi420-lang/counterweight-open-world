// Charted % grows as stations reconnect, plus partial credit
// for the leg currently being ridden — so 9/12 stations can
// honestly read 78% charted mid-leg.
export function chartedPercent(state) {
  const base = state.reconnected.length / 12;
  const partial = Math.min(1, Math.max(0, state.routeProgress || 0)) / 12;
  return Math.min(100, Math.round((base + partial) * 100));
}

export function reconnect(state, stationId) {
  if (!state.reconnected.includes(stationId)) {
    state.reconnected.push(stationId);
    state.reconnected.sort((a, b) => a - b);
    state.routeProgress = 0;
    return true;
  }
  return false;
}

export function syncCharted(state) {
  state.charted = chartedPercent(state);
  return state.charted;
}

// Per-station charting state for the overlook board and audit:
// reconnected stations are charted, the chosen one is being
// charted by the current leg, the rest are still blank hillside.
export function stationChartStates(state) {
  return Array.from({ length: 12 }, (_, id) => ({
    id,
    status: state.reconnected.includes(id) ? "reconnected"
      : id === state.chosen ? "charting"
      : id === state.abandoned ? "abandoned" : "uncharted",
  }));
}

export function chartingReport(state) {
  const states = stationChartStates(state);
  return {
    charted: chartedPercent(state),
    reconnected: states.filter((s) => s.status === "reconnected").length,
    charting: states.filter((s) => s.status === "charting").length,
    abandoned: states.filter((s) => s.status === "abandoned").length,
    uncharted: states.filter((s) => s.status === "uncharted").length,
    nextMilestone: state.reconnected.length >= 12 ? "hillside fully charted"
      : `${12 - state.reconnected.length} stations to reconnect`,
  };
}

// Slim charted bar with station ticks, drawn under the counts
// pill in free play — progress pictured, not another number.
export function drawChartedBar(ctx, state, x, y, w = 330) {
  const pct = chartedPercent(state) / 100;
  ctx.save();
  ctx.fillStyle = "rgba(255,248,230,0.9)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 16, 8); ctx.fill();
  ctx.fillStyle = "#3d7a4c";
  if (pct > 0) {
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(12, (w - 4) * pct), 12, 6); ctx.fill();
  }
  ctx.strokeStyle = "rgba(74,56,38,0.6)";
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 12; i++) {
    const tx = x + (w / 12) * i;
    ctx.beginPath(); ctx.moveTo(tx, y + 2); ctx.lineTo(tx, y + 14); ctx.stroke();
  }
  ctx.restore();
  return pct;
}
