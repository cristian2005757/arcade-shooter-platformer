const TRAIL_POOL = 24;
const HIT_POOL = 96;
const FLOAT_POOL = 20;

function createTrail() {
  return { x: 0, y: 0, w: 12, h: 16, life: 0, active: false };
}

function createHitParticle() {
  return { x: 0, y: 0, vx: 0, vy: 0, life: 0, active: false };
}

function createFloatingNum() {
  return { x: 0, y: 0, text: "-1", life: 0, vy: 0, active: false };
}

export function createTrails() {
  const pool = [];
  for (let i = 0; i < TRAIL_POOL; i++) pool.push(createTrail());
  return { pool };
}

function getFreeTrail(trails) {
  for (const t of trails.pool) {
    if (!t.active) return t;
  }
  const t = createTrail();
  trails.pool.push(t);
  return t;
}

export function addTrail(trails, player) {
  const t = getFreeTrail(trails);
  t.x = player.x;
  t.y = player.y;
  t.w = player.w;
  t.h = player.h;
  t.life = 0.18;
  t.active = true;
}

export function updateTrails(trails, dt) {
  for (const t of trails.pool) {
    if (!t.active) continue;
    t.life -= dt;
    if (t.life <= 0) t.active = false;
  }
}

export function drawTrails(ctx, trails, cam) {
  for (const t of trails.pool) {
    if (!t.active) continue;
    const a = Math.max(0, Math.min(1, t.life / 0.18));
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = "#7CFF6B";
    ctx.fillRect((t.x - cam.x) | 0, (t.y - cam.y) | 0, t.w, t.h);
    ctx.globalAlpha = 1;
  }
}

// ===== HIT PARTICLES =====
export function createHitParticles() {
  const pool = [];
  for (let i = 0; i < HIT_POOL; i++) pool.push(createHitParticle());
  return { pool };
}

function getFreeHit(particles) {
  for (const p of particles.pool) {
    if (!p.active) return p;
  }
  const p = createHitParticle();
  particles.pool.push(p);
  return p;
}

export function spawnHit(particles, x, y) {
  for (let i = 0; i < 8; i++) {
    const p = getFreeHit(particles);
    const a = Math.random() * Math.PI * 2;
    const sp = 90 + Math.random() * 140;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(a) * sp;
    p.vy = Math.sin(a) * sp;
    p.life = 0.22 + Math.random() * 0.12;
    p.active = true;
  }
}

export function updateHitParticles(particles, dt) {
  for (const p of particles.pool) {
    if (!p.active) continue;
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    if (p.life <= 0) p.active = false;
  }
}

export function drawHitParticles(ctx, particles, cam) {
  ctx.fillStyle = "#FFD54A";
  for (const p of particles.pool) {
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.35));
    ctx.fillRect((p.x - cam.x) | 0, (p.y - cam.y) | 0, 2, 2);
  }
  ctx.globalAlpha = 1;
}

// ===== FLOATING DAMAGE NUMBERS =====
export function createFloatingNumbers() {
  const pool = [];
  for (let i = 0; i < FLOAT_POOL; i++) pool.push(createFloatingNum());
  return { pool };
}

function getFreeFloat(arr) {
  for (const n of arr.pool) {
    if (!n.active) return n;
  }
  const n = createFloatingNum();
  arr.pool.push(n);
  return n;
}

export function spawnFloatingNumber(arr, x, y, text = "-1") {
  const n = getFreeFloat(arr);
  n.x = x;
  n.y = y;
  n.text = text;
  n.life = 0.5;
  n.vy = -48;
  n.active = true;
}

export function updateFloatingNumbers(arr, dt) {
  for (const n of arr.pool) {
    if (!n.active) continue;
    n.life -= dt;
    n.y += n.vy * dt;
    n.vy *= 0.9;
    if (n.life <= 0) n.active = false;
  }
}

export function drawFloatingNumbers(ctx, arr, cam) {
  ctx.font = "bold 10px system-ui";
  ctx.textAlign = "center";
  for (const n of arr.pool) {
    if (!n.active) continue;
    const alpha = Math.max(0, n.life / 0.5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ff2ec4";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    const px = (n.x - cam.x) | 0;
    const py = (n.y - cam.y) | 0;
    ctx.strokeText(n.text, px, py);
    ctx.fillText(n.text, px, py);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}
