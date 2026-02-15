const POOL_SIZE = 32;

function createBullet() {
  return { x: 0, y: 0, w: 6, h: 2, vx: 0, life: 0, damage: 1, upgraded: false, active: false };
}

export function createBullets() {
  const pool = [];
  for (let i = 0; i < POOL_SIZE; i++) pool.push(createBullet());
  return { pool, count: 0 };
}

function getFree(bullets) {
  for (const b of bullets.pool) {
    if (!b.active) return b;
  }
  const b = createBullet();
  bullets.pool.push(b);
  return b;
}

export function spawnBullet(bullets, x, y, dir, damage = 1, upgraded = false) {
  const b = getFree(bullets);
  b.x = x;
  b.y = y;
  b.w = upgraded ? 8 : 6;
  b.h = upgraded ? 3 : 2;
  b.vx = dir * 420;
  b.life = 1.2;
  b.damage = damage;
  b.upgraded = upgraded;
  b.active = true;
}

export function updateBullets(bullets, dt, boundsW) {
  for (const b of bullets.pool) {
    if (!b.active) continue;
    b.x += b.vx * dt;
    b.life -= dt;
    const out = b.x < -20 || b.x > boundsW + 20;
    if (out || b.life <= 0) b.active = false;
  }
}

export function drawBullets(btx, bullets, cam) {
  for (const b of bullets.pool) {
    if (!b.active) continue;
    btx.fillStyle = b.upgraded ? "#ff9f43" : "#FFD54A";
    btx.fillRect((b.x - cam.x) | 0, (b.y - cam.y) | 0, b.w, b.h);
  }
}

export function deactivateAllBullets(bullets) {
  for (const b of bullets.pool) b.active = false;
}
