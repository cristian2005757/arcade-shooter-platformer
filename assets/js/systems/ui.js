import { GAME_STATE } from "./state.js";
import { getDoorPosition } from "../world/levels.js";

/** Corazón simple (forma reconocible) */
function drawHeart(ctx, x, y, size, filled) {
  const s = size / 8;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 2.2 * s);
  ctx.quadraticCurveTo(-2.5 * s, -1.5 * s, -1.8 * s, -1.8 * s);
  ctx.quadraticCurveTo(0, -0.5 * s, 0, 1.2 * s);
  ctx.quadraticCurveTo(0, -0.5 * s, 1.8 * s, -1.8 * s);
  ctx.quadraticCurveTo(2.5 * s, -1.5 * s, 0, 2.2 * s);
  ctx.closePath();
  ctx.fillStyle = filled ? "#ff4d6a" : "rgba(80,40,50,.5)";
  ctx.fill();
  if (filled) {
    ctx.strokeStyle = "#ff7a8f";
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** Icono dash (rayo/energía) */
function drawDashIcon(ctx, x, y, size, pct) {
  ctx.save();
  ctx.translate(x, y);
  const w = size * 0.5;
  const h = size;
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.fillRect(-w - 1, -h/2 - 1, w * 2 + 2, h + 2);
  ctx.fillStyle = pct >= 1 ? "#7CFF6B" : "rgba(124,255,107,.4)";
  ctx.fillRect(-w, -h/2 + h * (1 - pct), w * 2, h * pct);
  ctx.strokeStyle = "rgba(255,255,255,.2)";
  ctx.strokeRect(-w, -h/2, w * 2, h);
  ctx.restore();
}

export function drawUI(ctx, state, player, spawner, boss, boss2, opts = {}) {
  const {
    onDoor = false,
    doorLocked = false,
    currentLevelId = 1,
    level = null,
    cam = null,
    hasProgress: hasSavedProgress = false,
    checkpointMsgTimer = 0,
    weaponUpgradeMsgTimer = 0,
  } = typeof opts === "object" ? opts : { onDoor: opts };

  ctx.save();

  // === BARRA HP JUGADOR ===
  const hpBarX = 8;
  const hpBarY = 4;
  const hpBarW = 64;
  const hpBarH = 10;
  const hpPct = Math.max(0, state.hp / state.maxHp);

  ctx.fillStyle = "rgba(0,0,0,.5)";
  ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
  ctx.fillStyle = hpPct > 0.5 ? "#4ade80" : hpPct > 0.25 ? "#facc15" : "#ef4444";
  ctx.fillRect(hpBarX, hpBarY, (hpBarW * hpPct) | 0, hpBarH);
  ctx.strokeStyle = "rgba(255,255,255,.15)";
  ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);

  // Iconos de corazón (pequeños)
  for (let i = 0; i < state.maxHp; i++) {
    drawHeart(ctx, hpBarX + 78 + i * 12, hpBarY + 5, 6, i < state.hp);
  }

  // === DASH ENERGÍA ===
  const dashPct = player ? 1 - Math.min(1, player.dashCooldown / 0.8) : 1;
  drawDashIcon(ctx, 135, hpBarY + 5, 10, dashPct);

  // Texto secundario
  ctx.fillStyle = "#EAF2FF";
  ctx.font = "10px system-ui";
  ctx.fillText(`Kills: ${state.kills}`, 155, 13);
  ctx.fillText(`Time: ${state.time.toFixed(1)}s`, 200, 13);
  if (spawner) {
    ctx.fillText(`W${spawner.wave}`, 250, 13);
  }

  ctx.restore();

  // Objetivo por nivel (durante PLAYING)
  if (state.mode === GAME_STATE.PLAYING) {
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.font = "10px system-ui";
    ctx.textAlign = "center";
    if (currentLevelId === 1) {
      ctx.fillText("Reach the Door", 160, 30);
      if (level && player) {
        const door = getDoorPosition(level);
        if (door && door.x > player.x + 24) {
          ctx.fillStyle = "rgba(255,255,255,.55)";
          ctx.font = "16px system-ui";
          ctx.textAlign = "right";
          ctx.fillText("→", 308, 45);
          ctx.textAlign = "center";
        }
      }
    } else if (currentLevelId === 2) {
      ctx.fillText("Defeat THE ABYSS EYE", 160, 30);
    }
    ctx.textAlign = "left";
  }

  // Hint puerta (contextual)
  if (onDoor && state.mode === GAME_STATE.PLAYING) {
    ctx.fillStyle = doorLocked ? "#f87171" : "#fff";
    ctx.font = "11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(doorLocked ? "Door Locked – Defeat the boss" : "ENTER para entrar", 160, 165);
    ctx.textAlign = "left";
  }

  // Mensaje Checkpoint Saved
  if (checkpointMsgTimer > 0 && state.mode === GAME_STATE.PLAYING) {
    const alpha = Math.min(1, checkpointMsgTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#4ade80";
    ctx.font = "11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Checkpoint Saved", 160, 155);
    ctx.restore();
  }

  // Mensaje Weapon Upgraded
  if (weaponUpgradeMsgTimer > 0 && state.mode === GAME_STATE.PLAYING) {
    const alpha = Math.min(1, weaponUpgradeMsgTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#facc15";
    ctx.font = "bold 12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Weapon upgraded!", 160, 155);
    ctx.restore();
  }

  // === BOSS BAR (Nivel 1) ===
  if (boss && boss.active && !boss.dead) {
    const pct = Math.max(0, boss.hp / boss.hpMax);
    const isPhase2 = boss.phase === 2;
    const by = 18;
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(40, by, 240, 10);
    ctx.fillStyle = isPhase2 ? "#dc2626" : "#f97316";
    ctx.fillRect(40, by, (240 * pct) | 0, 10);
    ctx.strokeStyle = "rgba(255,255,255,.18)";
    ctx.strokeRect(40, by, 240, 10);
    ctx.fillStyle = "#fff";
    ctx.font = "10px system-ui";
    ctx.fillText("BOSS", 44, by + 8);
    if (isPhase2) {
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.font = "bold 9px system-ui";
      ctx.fillText("PHASE 2", 260, by + 8);
    }
  }

  // === BOSS BAR (Nivel 2) + Phase indicator ===
  if (boss2 && boss2.active && !boss2.dead) {
    const pct = Math.max(0, boss2.hp / boss2.hpMax);
    const isPhase2 = boss2.phase === 2;
    const by = 18;

    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(40, by, 240, 12);

    ctx.fillStyle = isPhase2 ? "#c026d3" : "#ff2ec4";
    ctx.fillRect(40, by, (240 * pct) | 0, 12);

    ctx.strokeStyle = "rgba(255,255,255,.18)";
    ctx.strokeRect(40, by, 240, 12);

    ctx.fillStyle = "#fff";
    ctx.font = "10px system-ui";
    ctx.fillText("THE ABYSS EYE", 44, by + 9);

    if (isPhase2) {
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.font = "bold 9px system-ui";
      ctx.fillText("PHASE 2", 260, by + 9);
    }
  }

  // Overlays (menu/pausa/game over/level complete)
  if (state.mode === GAME_STATE.PLAYING) return;

  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 320, 180);
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";

  if (state.mode === GAME_STATE.MENU) {
    ctx.font = "18px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("ARCADE SHOOTER", 160, 68);
    ctx.font = "12px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("ENTER = New Game", 160, 92);
    if (hasSavedProgress) {
      ctx.fillStyle = "rgba(74,222,128,.95)";
      ctx.fillText("C = Continue", 160, 108);
      ctx.fillStyle = "#fff";
    }
    ctx.fillText("WASD/Arrows Move • Space/↑ Jump • J Shoot • K Dash", 160, 128);
    ctx.fillText("P Pause • Ajusta volúmenes abajo", 160, 144);
  }

  if (state.mode === GAME_STATE.PAUSED) {
    ctx.font = "18px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("PAUSED", 160, 90);
    ctx.font = "12px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("Press P to Resume", 160, 112);
  }

  if (state.mode === GAME_STATE.GAME_OVER) {
    ctx.font = "18px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("GAME OVER", 160, 85);
    ctx.font = "12px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("Press R to Restart", 160, 110);
  }

  if (state.mode === GAME_STATE.LEVEL_COMPLETE) {
    ctx.font = "18px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("LEVEL COMPLETE!", 160, 65);
    ctx.font = "11px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillText(`Time: ${state.time.toFixed(1)}s`, 160, 88);
    ctx.fillText(`Kills: ${state.kills}`, 160, 102);
    ctx.fillText(`Hits Taken: ${state.hitsTaken}`, 160, 116);
    ctx.fillStyle = "#fff";
    ctx.font = "12px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("Press ENTER to Continue", 160, 140);
  }

  ctx.restore();
}
