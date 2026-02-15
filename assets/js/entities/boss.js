export function createBoss(x, y) {
    return {
      active: false,
      dead: false,
  
      x, y,
      w: 44,
      h: 24,
  
      hpMax: 40,
      hp: 40,
  
      vx: 60,
      phase: 1,
  
      shootTimer: 0,
      burstLeft: 0,
      burstGap: 0,
  
      invuln: 0, // mini i-frames cuando lo golpeas (se siente pro)
    };
  }
  
  export function activateBoss(boss, x, y, wave = 5) {
    boss.active = true;
    boss.dead = false;
    boss.x = x;
    boss.y = y;
    boss.hpMax = 30 + wave * 4;
    boss.hp = boss.hpMax;
    boss.phase = 1;
    boss.shootTimer = 0.7;
    boss.burstLeft = 0;
    boss.burstGap = 0;
    boss.invuln = 0;
  }
  
  export function updateBoss(boss, dt, player, worldW) {
    if (!boss.active || boss.dead) return;
  
    boss.invuln = Math.max(0, boss.invuln - dt);
  
    // fase según HP
    boss.phase = boss.hp <= boss.hpMax * 0.5 ? 2 : 1;
  
    // movimiento horizontal simple
    const speed = boss.phase === 1 ? 55 : 80;
    boss.x += boss.vx * dt;
    boss.vx = Math.sign(boss.vx) * speed;
  
    // rebote con bordes
    if (boss.x < 40) { boss.x = 40; boss.vx = Math.abs(boss.vx); }
    if (boss.x + boss.w > worldW - 40) { boss.x = worldW - 40 - boss.w; boss.vx = -Math.abs(boss.vx); }
  
    // timers de disparo
    boss.shootTimer -= dt;
    if (boss.shootTimer <= 0) {
      // inicia una ráfaga
      boss.burstLeft = boss.phase === 1 ? 3 : 6;
      boss.burstGap = 0.08;
      boss.shootTimer = boss.phase === 1 ? 1.1 : 0.9;
    }
  
    if (boss.burstLeft > 0) {
      boss.burstGap -= dt;
      if (boss.burstGap <= 0) {
        boss.burstGap = boss.phase === 1 ? 0.10 : 0.07;
        boss.burstLeft--;
        return "shoot"; // señal para disparar (lo maneja loop)
      }
    }
  
    return null;
  }
  
  export function drawBoss(ctx, boss, cam) {
    if (!boss.active || boss.dead) return;
  
    // cuerpo
    ctx.fillStyle = "#ff2ec4";
    ctx.fillRect((boss.x - cam.x) | 0, (boss.y - cam.y) | 0, boss.w, boss.h);
  
    // “visor”
    ctx.fillStyle = "rgba(255,255,255,.25)";
    ctx.fillRect(((boss.x - cam.x) | 0) + 6, ((boss.y - cam.y) | 0) + 6, boss.w - 12, 4);
  
    // barra HP arriba del boss
    const barW = boss.w;
    const hpPct = Math.max(0, boss.hp / boss.hpMax);
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect((boss.x - cam.x) | 0, ((boss.y - cam.y) | 0) - 7, barW, 4);
    ctx.fillStyle = "#7CFF6B";
    ctx.fillRect((boss.x - cam.x) | 0, ((boss.y - cam.y) | 0) - 7, (barW * hpPct) | 0, 4);
  }
  