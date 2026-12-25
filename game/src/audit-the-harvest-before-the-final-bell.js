// One counts truth + the final audit. Stations, loads and
// charted % are derived here and nowhere else, so cover, yard,
// storm and overlook can never contradict each other; the
// audit before the final bell checks every invariant the
// screenshots claim.
import { loadsAudit } from "./haul-thirty-six-tea-loads-to-the-stations.js";
import { chartedPercent } from "./chart-the-hillside-as-stations-reconnect.js";
import { gradeFor, isWin } from "./grade-the-final-summit-delivery.js";
import { LEGS } from "./price-the-winch-in-water-and-tea.js";
import { STATIONS } from "./name-twelve-stations-on-the-atlas.js";
import { NPCS } from "./patrol-eight-named-tea-folk.js";

export function auditCounts(state) {
  const loads = loadsAudit(state);
  const charted = chartedPercent(state);
  const lo = Math.floor((state.reconnected.length / 12) * 100);
  const hi = Math.min(100, Math.ceil(((state.reconnected.length + 1) / 12) * 100));
  const problems = [];
  if (!loads.coherent) problems.push(`loads sum ${loads.sum} != 36`);
  if (new Set(state.reconnected).size !== state.reconnected.length) problems.push("duplicate reconnected station");
  if (state.reconnected.length > 12) problems.push("more than 12 stations reconnected");
  if (charted < lo || charted > hi) problems.push(`charted ${charted}% outside ${lo}-${hi}%`);
  if (state.delivered > 36) problems.push("delivered more than 36 loads");
  if (state.cart.water < 0) problems.push("water ledger negative");
  return {
    stations: `${state.reconnected.length}/12`,
    loads: `${state.delivered}/36`,
    charted, loadsDetail: loads,
    coherent: problems.length === 0, problems,
  };
}

export function countsStrip(state) {
  const a = auditCounts(state);
  return `${a.stations} stations · ${a.loads} loads · charted ${a.charted}%`;
}

export function titleCounts() {
  return "12 tea terraces · 36 loads · 1 cable";
}

export function worldAudit() {
  return {
    stations: STATIONS.length,
    pricedLegs: LEGS.length,
    teaFolk: NPCS.length,
    loadsPerTerrace: 3,
    totalLoads: STATIONS.length * 3,
    coherent: STATIONS.length === 12 && LEGS.length === 12 && NPCS.length === 8,
  };
}

export function finalAudit(state) {
  const counts = auditCounts(state);
  const world = worldAudit();
  const grade = gradeFor(state);
  return {
    counts, world, grade,
    won: isWin(state),
    ready: counts.coherent && world.coherent,
    summary: [
      `${counts.stations} stations reconnected`,
      `${counts.loads} tea loads delivered`,
      `charted ${counts.charted}% · score ${state.score}`,
      `grade ${grade.letter} ${grade.word} (${grade.total}/100)`,
    ],
  };
}
