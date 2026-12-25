// Procedural audio, fully guarded: cable hum pitch rises with
// kilos, winch clunks, bell tolls. No audio in headless render
// or before a user gesture — every call is try/caught.
let ctxRef = null;

function audio() {
  try {
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctxRef) ctxRef = new AC();
    if (ctxRef.state === "suspended") ctxRef.resume();
    return ctxRef;
  } catch { return null; }
}

export function beep(freq, dur = 0.12, type = "sine", gain = 0.05) {
  const ac = audio();
  if (!ac) return false;
  try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
    return true;
  } catch { return false; }
}

export function cableTone(kg) {
  // Heavier load, tighter cable, higher hum.
  return beep(90 + kg * 1.6, 0.35, "triangle", 0.04);
}

export function winchClunk() { return beep(64, 0.18, "square", 0.05); }
export function bellToll() { return beep(392, 0.9, "sine", 0.07); }
export function loadThud() { return beep(52, 0.14, "sine", 0.08); }

let muted = false;
export function setMuted(value) {
  muted = !!value;
  return muted;
}
export function isMuted() { return muted; }

// Event sounds mapped to game verbs; every call stays guarded
// and silent until a user gesture creates the audio context.
export function verbSound(verb, state) {
  if (muted) return false;
  switch (verb) {
    case "winch": return winchClunk() && cableTone(state?.cart.kg || 60);
    case "load": return loadThud();
    case "brake": return beep(180, 0.09, "square", 0.04);
    case "trim": return beep(520, 0.16, "sine", 0.035);
    case "flag": return beep(740, 0.12, "triangle", 0.04);
    case "swap": return beep(330, 0.14, "triangle", 0.04);
    case "deliver": return beep(587, 0.22, "sine", 0.05);
    case "bell": return bellToll();
    case "storm": return beep(98, 0.5, "sawtooth", 0.02);
    default: return false;
  }
}

export function soundReport() {
  return {
    muted,
    contextReady: !!ctxRef,
    note: "procedural beeps only; silent in headless render",
  };
}
