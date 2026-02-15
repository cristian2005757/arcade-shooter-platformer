export function createBoss2(x, y) {
  return {
    active: false,
    dead: false,

    x, y,
    w: 70,
    h: 46,

    hpMax: 120,
    hp: 120,

    t: 0,
    vx: 60,

    phase: 1,
    invuln: 0,

    // sistema de patrones
    patternState: "idle",
    patternTimer: 0,
    patternCooldown: 1.2,
    telegraphing: false,

    tentacleZones: [],
    laser: null,
  };
}

export function activateBoss2(boss, x, y) {
  boss.active = true;
  boss.dead = false;
  boss.x = x;
  boss.y = y;

  boss.hpMax = 120;
  boss.hp = boss.hpMax;

  boss.t = 0;
  boss.vx = 60;

  boss.phase = 1;
  boss.invuln = 0;
  boss.patternState = "idle";
  boss.patternTimer = 0.5;
  boss.patternCooldown = 1.2;
  boss.telegraphing = false;
  boss.tentacleZones = [];
  boss.laser = null;
}

function spawnTentacleZones(boss, worldW, worldH) {
  boss.tentacleZones = [];
  const groundY = worldH - 40;
  const count = boss.phase === 1 ? 3 : 4;
  const zoneW = 28;
  const zoneH = 12;
  const step = (worldW - 80) / (count + 1);
  for (let i = 0; i < count; i++) {
    boss.tentacleZones.push({
      x: 40 + step * (i + 1) - zoneW / 2,
      y: groundY - 8,
      w: zoneW,
      h: zoneH,
      life: 1.0,
    });
  }
}

export function updateBoss2(boss, dt, player, worldW, worldH = 176) {
  if (!boss.active || boss.dead) return null;

  boss.t += dt;
  boss.invuln = Math.max(0, boss.invuln - dt);

  boss.phase = boss.hp <= boss.hpMax * 0.5 ? 2 : 1;

  const speed = boss.phase === 1 ? 55 : 85;
  boss.x += boss.vx * dt;
  boss.vx = Math.sign(boss.vx) * speed;

  if (boss.x < 60) { boss.x = 60; boss.vx = Math.abs(boss.vx); }
  if (boss.x + boss.w > worldW - 60) { boss.x = worldW - 60 - boss.w; boss.vx = -Math.abs(boss.vx); }

  // actualizar zonas de tentáculos
  for (let i = boss.tentacleZones.length - 1; i >= 0; i--) {
    boss.tentacleZones[i].life -= dt;
    if (boss.tentacleZones[i].life <= 0) {
      boss.tentacleZones.splice(i, 1);
    }
  }

  // actualizar laser (solo cuando no está en telegraph)
  if (boss.laser && !boss.laser.telegraph) {
    boss.laser.life -= dt;
    if (boss.laser.life <= 0) boss.laser = null;
  }

  // máquina de estados de patrones
  const cdPhase1 = 1.4;
  const cdPhase2 = 0.8;

  if (boss.patternState === "idle") {
    boss.telegraphing = false;
    boss.patternTimer -= dt;
    if (boss.patternTimer <= 0) {
      const patterns = boss.phase === 1
        ? ["fan", "tentacles"]
        : ["fan", "tentacles", "laser"];
      const next = patterns[Math.floor(Math.random() * patterns.length)];
      boss.patternState = "telegraph";
      boss.patternTimer = 0.2;
      boss.patternNext = next;
      boss.telegraphing = true;
    }
    return null;
  }

  if (boss.patternState === "telegraph") {
    boss.patternTimer -= dt;
    if (boss.patternTimer <= 0) {
      const next = boss.patternNext;
      boss.telegraphing = false;
      if (next === "fan") {
        boss.patternState = "idle";
        boss.patternTimer = boss.phase === 1 ? cdPhase1 : cdPhase2;
        return "shoot";
      }
      if (next === "tentacles") {
        spawnTentacleZones(boss, worldW, worldH);
        boss.patternState = "tentacles";
        boss.patternTimer = 1.0;
      }
      if (next === "laser") {
        boss.patternState = "laser_telegraph";
        boss.patternTimer = 0.5;
        boss.laser = { y: player.y + player.h / 2 - 4, life: 0, telegraph: true };
      }
    }
    return null;
  }

  if (boss.patternState === "tentacles") {
    boss.patternTimer -= dt;
    if (boss.patternTimer <= 0) {
      boss.patternState = "idle";
      boss.patternTimer = boss.phase === 1 ? cdPhase1 : cdPhase2;
    }
    return null;
  }

  if (boss.patternState === "laser_telegraph") {
    boss.patternTimer -= dt;
    if (boss.laser) {
      boss.laser.telegraph = true;
      boss.laser.y = player.y + player.h / 2 - 4;
    }
    if (boss.patternTimer <= 0) {
      if (boss.laser) {
        boss.laser.telegraph = false;
        boss.laser.life = 0.25;
      }
      boss.patternState = "laser_active";
    }
    return null;
  }

  if (boss.patternState === "laser_active") {
    if (!boss.laser || boss.laser.life <= 0) {
      boss.patternState = "idle";
      boss.patternTimer = cdPhase2;
      boss.laser = null;
    }
    return null;
  }

  return null;
}

// Dibujo lovecraftiano + telegraph
export function drawBoss2(ctx, boss, cam) {
  if (!boss.active || boss.dead) return;

  const x = boss.x - cam.x;
  const y = boss.y - cam.y;

  ctx.save();

  if (boss.telegraphing) {
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(boss.t * 25);
    ctx.filter = "brightness(1.4)";
  }

  ctx.globalAlpha = boss.telegraphing ? (0.7 + 0.3 * Math.sin(boss.t * 25)) : 0.25;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(x + boss.w/2, y + boss.h + 6, boss.w*0.45, 8, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.globalAlpha = boss.telegraphing ? (0.8 + 0.2 * Math.sin(boss.t * 25)) : 1;
  ctx.fillStyle = "#2b0f2f";
  ctx.beginPath();
  ctx.ellipse(x + boss.w/2, y + boss.h/2, boss.w*0.46, boss.h*0.44, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,.10)";
  ctx.beginPath();
  ctx.ellipse(x + boss.w*0.38, y + boss.h*0.42, boss.w*0.20, boss.h*0.16, -0.2, 0, Math.PI*2);
  ctx.fill();

  const eyeY = y + boss.h*0.45;
  for (let i = 0; i < 3; i++) {
    const ex = x + boss.w*0.35 + i*boss.w*0.15;
    ctx.fillStyle = "#f3f5ff";
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 6, 4, 0, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = "#ff2ec4";
    ctx.beginPath();
    ctx.ellipse(ex + Math.sin(boss.t*3 + i)*1.5, eyeY, 2.2, 2.2, 0, 0, Math.PI*2);
    ctx.fill();
  }

  ctx.strokeStyle = "#4c1a52";
  ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    const sx = x + boss.w*0.25 + k*(boss.w*0.12);
    const sy = y + boss.h*0.70;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    for (let j = 1; j <= 5; j++) {
      const px = sx + Math.sin(boss.t*4 + k + j*0.6) * (6 + j*1.5);
      const py = sy + j*8;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.restore();
}

export function drawBoss2Tentacles(ctx, boss, cam) {
  for (const z of boss.tentacleZones) {
    const alpha = Math.min(1, z.life * 1.5) * (0.4 + 0.3 * Math.sin(boss.t * 8));
    const px = z.x - cam.x;
    const py = z.y - cam.y;
    ctx.fillStyle = `rgba(139,26,148,${alpha})`;
    ctx.fillRect(px, py, z.w, z.h);
    ctx.strokeStyle = `rgba(255,100,255,${alpha * 0.8})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, z.w, z.h);
  }
}

export function drawBoss2Laser(ctx, boss, cam, worldW) {
  if (!boss.laser) return;
  const ly = boss.laser.y - cam.y;
  const h = 8;
  const alpha = boss.laser.telegraph ? 0.25 + 0.15 * Math.sin(boss.t * 20) : 0.9;
  const color = boss.laser.telegraph ? "rgba(255,80,150," : "rgba(255,50,120,";
  ctx.fillStyle = color + alpha + ")";
  ctx.fillRect(-cam.x, ly, worldW + 100, h);
}
