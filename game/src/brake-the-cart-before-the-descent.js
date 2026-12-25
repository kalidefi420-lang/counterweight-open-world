// Second verb: brake. An unbraked loaded cart on the slope rolls
// back downhill toward the lower station; C sets the brake and
// the roll stops dead. Pure numbers so the test can prove it.
export const SLOPE_ROLL = 26; // world px per second, unbraked, full load

export function rollSpeed(state) {
  if (state.cart.brake || state.ride) return 0;
  const loadFactor = 0.35 + Math.min(1, state.cart.kg / 120) * 0.65;
  return +(SLOPE_ROLL * loadFactor).toFixed(2);
}

export function rollDistance(state, seconds) {
  return +(rollSpeed(state) * seconds).toFixed(2);
}

export function setBrake(state, on) {
  state.cart.brake = !!on;
  return { brake: state.cart.brake, rollSpeed: rollSpeed(state) };
}

export function toggleBrake(state) {
  return setBrake(state, !state.cart.brake);
}

// Drift the idle cart downhill (toward lower station) when the
// brake is off; returns px actually rolled this tick.
export function applyRoll(state, dt, downhill) {
  const d = rollDistance(state, dt);
  if (d <= 0) return 0;
  state.cart.x += downhill.x * d;
  state.cart.y += downhill.y * d;
  state.cart.roll += d;
  return d;
}

export function brakeReport(state) {
  return {
    brake: state.cart.brake,
    rollSpeed: rollSpeed(state),
    rolledTotal: Math.round(state.cart.roll || 0),
    verdict: state.ride ? "riding — brake released by the winch crew"
      : state.cart.brake ? "held on the slope, hands free to load"
      : state.cart.kg > 60 ? "UNBRAKED and loaded — rolling downhill!"
      : "unbraked but light — slow drift",
  };
}

// Brake shoe close-up pictured in the yard: iron shoe pressed
// to the wheel tread when set, lifted clear when released.
export function drawBrakeShoe(ctx, x, y, u, brake) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  ctx.fillStyle = "#3c3f45";
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a8f98";
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5a5e66"; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3 + 0.4;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(a) * 30, -Math.sin(a) * 30);
    ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
    ctx.stroke();
  }
  const lift = brake ? 0 : -16;
  ctx.fillStyle = brake ? "#c62f22" : "#8a8f98";
  ctx.beginPath();
  ctx.roundRect(-40, -52 + lift, 80, 20, 8);
  ctx.fill();
  ctx.strokeStyle = "#5f3a20"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(30, -42 + lift); ctx.lineTo(58, -86 + lift); ctx.stroke();
  ctx.fillStyle = "#3c3f45";
  ctx.beginPath(); ctx.arc(60, -90 + lift, 9, 0, 7); ctx.fill();
  ctx.restore();
  return brake;
}
