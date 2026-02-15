export const ENEMY_TYPE = {
    RUNNER: "runner",
    SHOOTER: "shooter",
  };
  
  export function createEnemies() {
    return [];
  }
  
  export function spawnEnemy(enemies, type, x, y) {
    const base = {
      type,
      x, y,
      w: 14,
      h: 14,
      vx: 0,
      vy: 0,
      alive: true,
      shootCd: 0,
    };
  
    if (type === ENEMY_TYPE.RUNNER) {
      base.w = 14; base.h = 14;
    } else {
      base.w = 14; base.h = 14;
      base.shootCd = 0.6 + Math.random() * 0.6;
    }
  
    enemies.push(base);
  }
  
  export function updateEnemies(enemies, dt, player, difficulty) {
    for (const e of enemies) {
      if (!e.alive) continue;
  
      if (e.type === ENEMY_TYPE.RUNNER) {
        const dir = player.x < e.x ? -1 : 1;
        e.vx = dir * (60 + difficulty * 8);
        e.x += e.vx * dt;
      }
  
      if (e.type === ENEMY_TYPE.SHOOTER) {
        // se mantiene a distancia y se mueve leve
        const dist = player.x - e.x;
        const dir = dist < 0 ? -1 : 1;
  
        // si está muy cerca se aleja un poquito
        if (Math.abs(dist) < 70) e.x -= dir * (35 + difficulty * 4) * dt;
        // si está muy lejos se acerca suave
        if (Math.abs(dist) > 140) e.x += dir * (25 + difficulty * 3) * dt;
  
        e.shootCd -= dt;
      }
    }
  }
  
  export function drawEnemies(ctx, enemies, cam) {
    for (const e of enemies) {
      if (!e.alive) continue;
  
      ctx.fillStyle = e.type === ENEMY_TYPE.RUNNER ? "#FF4D4D" : "#4D9BFF";
      ctx.fillRect((e.x - cam.x) | 0, (e.y - cam.y) | 0, e.w, e.h);
    }
  }
  