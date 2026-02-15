const POOL_SIZE = 64;

function createEnemyBullet() {
  return { x: 0, y: 0, w: 4, h: 2, vx: 0, vy: 0, life: 0, active: false };
}

export function createEnemyBullets() {
  const pool = [];
  for (let i = 0; i < POOL_SIZE; i++) pool.push(createEnemyBullet());
  return { pool, count: 0 };
}

function getFree(eb) {
  for (const b of eb.pool) {
    if (!b.active) return b;
  }
  const b = createEnemyBullet();
  eb.pool.push(b);
  return b;
}

export function spawnEnemyBullet(arr, x, y, dir, difficulty) {
  const b = getFree(arr);
  b.x = x;
  b.y = y;
  b.w = 4;
  b.h = 2;
  b.vx = dir * (180 + difficulty * 6);
  b.vy = 0;
  b.life = 2.0;
  b.active = true;
}

export function spawnBossBullet(arr, x, y, vx, vy) {
  const b = getFree(arr);
  b.x = x;
  b.y = y;
  b.w = 4;
  b.h = 2;
  b.vx = vx;
  b.vy = vy;
  b.life = 2.2;
  b.active = true;
}

export function updateEnemyBullets(arr, dt, worldW, worldH = Infinity) {
  for (const b of arr.pool) {
    if (!b.active) continue;
    b.x += b.vx * dt;
    b.y += (b.vy || 0) * dt;
    b.life -= dt;
    const outX = b.x < -40 || b.x > worldW + 40;
    const outY = b.y < -40 || b.y > worldH + 40;
    if (outX || outY || b.life <= 0) b.active = false;
  }
}

export function drawEnemyBullets(ctx, arr, cam) {
  ctx.fillStyle = "#7DEBFF";
  for (const b of arr.pool) {
    if (!b.active) continue;
    ctx.fillRect((b.x - cam.x) | 0, (b.y - cam.y) | 0, b.w, b.h);
  }
}

export function deactivateAllEnemyBullets(arr) {
  for (const b of arr.pool) b.active = false;
}
