import { getSFXVol, setSFXVol } from "./settings.js";

let ctx = null;
let audioSuspended = false;

export function initSFX() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch (e) {
    ctx = null;
  }
}

export function suspendAudio() {
  audioSuspended = true;
  if (ctx && ctx.state === "running") ctx.suspend();
}

export function resumeAudio() {
  audioSuspended = false;
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function shouldPlay() {
  return ctx && !audioSuspended && getSFXVol() > 0;
}

function createGain(baseGain = 0.1) {
  const g = getSFXVol();
  return baseGain * g;
}

/** Disparo del jugador - corto chirrido */
export function playShoot() {
  if (!shouldPlay()) return;
  const gain = ctx.createGain();
  const osc = ctx.createOscillator();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.03);
  osc.type = "square";
  gain.gain.setValueAtTime(createGain(0.06), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.03);
}

/** Golpe a enemigo (no kill) */
export function playHit() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 180;
  osc.type = "square";
  gain.gain.setValueAtTime(createGain(0.08), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.04);
}

/** Kill enemigo - más satisfactorio */
export function playKill() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(220, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.06);
  osc.type = "square";
  gain.gain.setValueAtTime(createGain(0.1), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.08);
}

/** Dash - whoosh corto */
export function playDash() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  osc.connect(filt);
  filt.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(120, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.06);
  filt.frequency.value = 800;
  filt.type = "lowpass";
  osc.type = "sawtooth";
  gain.gain.setValueAtTime(createGain(0.04), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.06);
}

/** Jugador recibe daño */
export function playHurt() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(200, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.1);
  osc.type = "sawtooth";
  gain.gain.setValueAtTime(createGain(0.12), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.1);
}

/** Boss aparece / rugido lovecraftiano */
export function playBossRoar() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filt = ctx.createBiquadFilter();
  osc.connect(filt);
  filt.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(90, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(45, ctx.currentTime + 0.15);
  filt.frequency.setValueAtTime(400, ctx.currentTime);
  filt.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.15);
  filt.type = "lowpass";
  osc.type = "sawtooth";
  gain.gain.setValueAtTime(createGain(0.08), ctx.currentTime);
  gain.gain.setValueAtTime(createGain(0.08), ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.15);
}

/** Curación - tono suave ascendente */
export function playHeal() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(330, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(660, ctx.currentTime + 0.12);
  osc.type = "sine";
  gain.gain.setValueAtTime(createGain(0.08), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.12);
}

/** Arma mejorada - satisfacción */
export function playUpgrade() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(440, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.1);
  osc.type = "square";
  gain.gain.setValueAtTime(createGain(0.07), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.1);
}

/** Entrar por la puerta - misterioso */
export function playDoorEnter() {
  if (!shouldPlay()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(220, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(330, ctx.currentTime + 0.08);
  osc.type = "sine";
  gain.gain.setValueAtTime(createGain(0.06), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.08);
}

// Retrocompatibilidad (mute = vol 0)
export function setMuted(m) {
  setSFXVol(m ? 0 : 1);
}

export function isMuted() {
  return getSFXVol() === 0;
}
