export function createFX() {
  return {
    shake: 0,
    shakeStrength: 0,
    hitFlash: 0,
    healFlash: 0,
  };
}
  
  export function triggerShake(fx, strength = 2, time = 0.15) {
    fx.shakeStrength = Math.max(fx.shakeStrength, strength);
    fx.shake = Math.max(fx.shake, time);
  }
  
  export function triggerHitFlash(fx, time = 0.18) {
    fx.hitFlash = Math.max(fx.hitFlash, time);
  }

  export function triggerHealFlash(fx, time = 0.35) {
    fx.healFlash = Math.max(fx.healFlash, time);
  }
  
  export function updateFX(fx, dt) {
    fx.shake = Math.max(0, fx.shake - dt);
    fx.hitFlash = Math.max(0, fx.hitFlash - dt);
    fx.healFlash = Math.max(0, fx.healFlash - dt);
  }
  
  export function getShakeOffset(fx) {
    if (fx.shake <= 0) return { x: 0, y: 0 };
    const s = fx.shakeStrength;
    // random “retro”
    const ox = (Math.random() * 2 - 1) * s;
    const oy = (Math.random() * 2 - 1) * s;
    return { x: ox, y: oy };
  }
  