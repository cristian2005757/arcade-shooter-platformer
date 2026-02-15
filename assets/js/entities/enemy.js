export function createEnemy(x, y) {
  return {
    x,
    y,
    w: 14,
    h: 14,
    vx: -40,
    alive: true
  };
}

export function updateEnemy(enemy, dt, boundsW) {
  if (!enemy.alive) return;

  enemy.x += enemy.vx * dt;

  if (enemy.x < -40) {
    enemy.x = boundsW + 40;
  }
}

export function drawEnemy(ctx, enemy, cam) {
  if (!enemy.alive) return;

  ctx.fillStyle = "#FF4D4D";
  ctx.fillRect((enemy.x - cam.x) | 0, (enemy.y - cam.y) | 0, enemy.w, enemy.h);
}
