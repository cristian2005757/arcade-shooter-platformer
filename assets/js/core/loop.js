import { createInput } from "./input.js";
import { createPlayer, updatePlayer } from "../entities/player.js";
import { createRenderer } from "./renderer.js";
import { createBullets, spawnBullet, updateBullets, drawBullets, deactivateAllBullets } from "../entities/bullets.js";
import { createEnemies, updateEnemies, drawEnemies } from "../entities/enemies.js";
import { createEnemyBullets, spawnEnemyBullet, spawnBossBullet, updateEnemyBullets, drawEnemyBullets, deactivateAllEnemyBullets } from "../entities/enemybullets.js";
import { createBoss, activateBoss, updateBoss, drawBoss } from "../entities/boss.js";
import { createBoss2, activateBoss2, updateBoss2, drawBoss2, drawBoss2Tentacles, drawBoss2Laser } from "../entities/boss2.js";
import { createSpawner, startWave, updateSpawner } from "../systems/spawner.js";
import { aabb } from "../utils/collisions.js";
import { loadLevel, getDoorPosition } from "../world/levels.js";
import { drawTiles } from "../world/tiles.js";
import { createCamera, followCamera } from "./camera.js";
import { resolvePlayerTiles, updateGroundState } from "../world/collisions.js";
import { checkHazards, checkCheckpoint, checkPickups } from "../world/hazards.js";
import { isOnDoor } from "../world/door.js";
import { createTrails, addTrail, updateTrails, drawTrails, createHitParticles, spawnHit, updateHitParticles, drawHitParticles, createFloatingNumbers, spawnFloatingNumber, updateFloatingNumbers, drawFloatingNumbers } from "../entities/particles.js";
import { createFX, updateFX, triggerShake, triggerHitFlash, triggerHealFlash, getShakeOffset } from "../systems/fx.js";
import { GAME_STATE, resetRun, createState } from "../systems/state.js";
import { drawUI } from "../systems/ui.js";
import { saveProgress, loadProgress, hasProgress, clearProgress } from "../systems/checkpoint.js";
import { initSFX, playHit, playKill, playShoot, playDash, playHurt, playBossRoar, playDoorEnter, playHeal, playUpgrade, suspendAudio, resumeAudio, setMuted, isMuted } from "../systems/sfx.js";

export function startGame() {
  const canvas = document.getElementById("c");
  if (!canvas) {
    console.error("Canvas #c no encontrado");
    return;
  }
  const R = createRenderer(canvas, 320, 180); // resolución "retro"
  const { btx } = R;

  // Enfocar el canvas al hacer clic para que Enter y demás teclas funcionen
  canvas.tabIndex = 0;
  canvas.addEventListener("click", () => {
    canvas.focus();
    initSFX();
  });
  const btnMute = document.getElementById("btn-mute");
  const sfxSlider = document.getElementById("sfx-slider");
  if (btnMute) {
    btnMute.addEventListener("click", (e) => {
      e.preventDefault();
      const nowMuted = !isMuted();
      setMuted(nowMuted);
      btnMute.textContent = nowMuted ? "Unmute" : "Mute";
      if (sfxSlider) sfxSlider.value = nowMuted ? 0 : 100;
    });
  }

  const world = { gravity: 600 };
  const input = createInput();
  let currentLevelId = 1;
  let level = loadLevel(currentLevelId);
  const cam = createCamera(320, 180);
  const camFx = { viewW: cam.viewW, viewH: cam.viewH, x: 0, y: 0 };
  let worldW = level.w * 16;
  let worldH = level.h * 16;
  const respawn = { x: level.spawn.x, y: level.spawn.y };
  let activatedCheckpoints = new Set();
  let collectedHeals = new Set();
  let weaponUpgradeCollected = false;
  let weaponUpgradeMsgTimer = 0;
  const player = createPlayer(40, 60);
  player.x = respawn.x;
  player.y = respawn.y;
  player.vx = 0; player.vy = 0;
  const bullets = createBullets();
  const trails = createTrails();
  const state = createState();
  const fx = createFX();
  const hitParticles = createHitParticles();
  const enemies = createEnemies();
  const spawner = createSpawner();
  const enemyBullets = createEnemyBullets();
  const boss = createBoss(240, 48);
  const boss2 = createBoss2(300, 52);
  let bossDefeatedMsg = 0;
  let checkpointMsgTimer = 0;
  const floatingNumbers = createFloatingNumbers();
  let hitStopRemaining = 0;
  startWave(spawner);

  let transition = { active: false, t: 0, duration: 1.0, toLevel: 2, done: false };

  // boss/oleadas: cuando cambiamos de nivel, reseteamos estas cosas
  function loadLevelInto(id, overrideRespawn = null) {
    currentLevelId = id;
    level = loadLevel(currentLevelId);

    if (overrideRespawn) {
      respawn.x = overrideRespawn.x;
      respawn.y = overrideRespawn.y;
    } else {
      respawn.x = level.spawn.x;
      respawn.y = level.spawn.y;
    }
    worldW = level.w * 16;
    worldH = level.h * 16;

    player.x = respawn.x;
    player.y = respawn.y;
    player.vx = 0;
    player.vy = 0;
    player.invuln = 0;

    deactivateAllBullets(bullets);
    deactivateAllEnemyBullets(enemyBullets);
    enemies.length = 0;

    spawner.wave = 1;
    startWave(spawner);

    boss.active = false;
    boss.dead = false;
    boss2.active = false;
    boss2.dead = false;
    checkpointMsgTimer = 0;
    weaponUpgradeMsgTimer = 0;
  }

  function activateBoss2ForLevel2() {
    // lo ponemos al frente del spawn
    activateBoss2(boss2, player.x + 220, 52);
  }

  let last = performance.now();

  function frame(now) {
    const realDt = Math.min(0.033, (now - last) / 1000);
    last = now;
    hitStopRemaining = Math.max(0, hitStopRemaining - realDt);
    const dt = hitStopRemaining > 0 ? 0 : realDt;

    // CONTINUE desde menú
    if (state.mode === GAME_STATE.MENU && input.wasPressed("KeyC") && hasProgress()) {
      initSFX();
      const data = loadProgress();
      if (data) {
        loadLevelInto(data.level, data.respawn);
        activatedCheckpoints = new Set(data.activatedCheckpoints || []);
        collectedHeals = new Set(data.collectedHeals || []);
        weaponUpgradeCollected = data.weaponUpgradeCollected || false;
        player.weaponLevel = data.weaponLevel ?? 1;
        state.hp = data.hp;
        state.kills = data.kills;
        state.time = data.time;
        state.hitsTaken = data.hitsTaken ?? 0;
        state.mode = GAME_STATE.PLAYING;
        player.x = respawn.x;
        player.y = respawn.y;
        player.vx = 0;
        player.vy = 0;
        player.invuln = 1.2;
        bossDefeatedMsg = 0;
        if (currentLevelId === 2) {
          activateBoss2ForLevel2();
          playBossRoar();
        }
      }
    }

    // NEW GAME desde menú
    if (state.mode === GAME_STATE.MENU && input.wasEnterPressed()) {
      initSFX();
      clearProgress();
      activatedCheckpoints = new Set();
      collectedHeals = new Set();
      weaponUpgradeCollected = false;
      player.weaponLevel = 1;
      resetRun(state);
      loadLevelInto(1);
      player.invuln = 1.2;
      bossDefeatedMsg = 0;
    }

    // Pausa toggle
    if (input.wasPressed("KeyP")) {
      if (state.mode === GAME_STATE.PLAYING) {
        state.mode = GAME_STATE.PAUSED;
        suspendAudio();
      } else if (state.mode === GAME_STATE.PAUSED) {
        state.mode = GAME_STATE.PLAYING;
        resumeAudio();
      }
    }

    // Level Complete → volver al menú
    if (state.mode === GAME_STATE.LEVEL_COMPLETE && input.wasEnterPressed()) {
      state.mode = GAME_STATE.MENU;
    }

    // Restart
    if (state.mode === GAME_STATE.GAME_OVER && input.wasPressed("KeyR")) {
      resetRun(state);
      loadLevelInto(currentLevelId);
      player.invuln = 0.8; // breve invulnerabilidad al reiniciar
      bossDefeatedMsg = 0;
    }

    if (state.mode === GAME_STATE.PLAYING) {
      state.time += dt;

      // Transición de nivel: fade + bloqueo
      if (transition.active) {
        transition.t += dt;
        if (transition.t >= 0.35 && !transition.done) {
          loadLevelInto(transition.toLevel);
          activateBoss2ForLevel2();
          playBossRoar();
          transition.done = true;
          // Guardar checkpoint al entrar nivel 2
          saveProgress({
            level: transition.toLevel,
            respawn: { x: respawn.x, y: respawn.y },
            hp: state.hp,
            kills: state.kills,
            time: state.time,
            hitsTaken: state.hitsTaken,
            activatedCheckpoints: [...activatedCheckpoints],
            collectedHeals: [...collectedHeals],
            weaponUpgradeCollected,
            weaponLevel: player.weaponLevel,
          });
        }
        if (transition.t >= transition.duration) {
          transition.active = false;
        }
      }

      const inTransition = transition.active;
      const inputState = inTransition
        ? { left: false, right: false, jumpPressed: false, jumpDown: false, dashPressed: false }
        : {
            left: input.isDown("KeyA") || input.isDown("ArrowLeft"),
            right: input.isDown("KeyD") || input.isDown("ArrowRight"),
            jumpPressed: input.wasJumpPressed(),
            jumpDown: input.isJumpDown(),
            dashPressed: input.wasPressed("KeyK")
          };

      if (!inTransition) {
      updateGroundState(player, level);
      updatePlayer(player, inputState, dt, world);
      resolvePlayerTiles(player, level, dt);

      if (player.onGround && (inputState.jumpDown || inputState.jumpPressed) && player.vy >= 0) {
        player.vy = -player.jump;
        player.onGround = false;
        player.coyoteTime = 0;
        player.jumpBuffer = 0;
      }

      // límites del mundo (evitar salir del nivel)
      player.x = Math.max(16, Math.min(worldW - player.w - 16, player.x));
      player.y = Math.max(0, Math.min(worldH - player.h, player.y));

      // checkpoint (si pisas C, actualiza respawn y guarda progreso)
      const cp = checkCheckpoint(player, level, respawn, activatedCheckpoints);
      if (cp?.isNew) {
        checkpointMsgTimer = 2.0;
        saveProgress({
            level: currentLevelId,
            respawn: { x: respawn.x, y: respawn.y },
            hp: state.hp,
            kills: state.kills,
            time: state.time,
            hitsTaken: state.hitsTaken,
            activatedCheckpoints: [...activatedCheckpoints],
            collectedHeals: [...collectedHeals],
            weaponUpgradeCollected,
            weaponLevel: player.weaponLevel,
          });
      }

      // Pickups: curación (H) y arma mejorada (W)
      const pickup = checkPickups(player, level, collectedHeals, weaponUpgradeCollected);
      if (pickup === "heal") {
        state.hp = state.maxHp;
        triggerHealFlash(fx);
        spawnHit(hitParticles, player.x + player.w / 2, player.y + player.h / 2);
        playHeal();
      } else if (pickup === "weapon") {
        weaponUpgradeCollected = true;
        player.weaponLevel = 2;
        weaponUpgradeMsgTimer = 2.5;
        triggerShake(fx, 2, 0.12);
        playUpgrade();
      }

      // Puerta Nivel 1 -> Nivel 2 (bloqueada hasta derrotar al boss)
      const doorLocked = currentLevelId === 1 && spawner.wave === 5 && boss.active && !boss.dead;
      if (currentLevelId === 1 && isOnDoor(player, level) && input.wasEnterPressed() && !doorLocked) {
        transition = { active: true, t: 0, duration: 1.0, toLevel: 2, done: false };
        playDoorEnter();
      }

      // spikes: daño si pisa ^
      if (checkHazards(player, level) && player.invuln === 0) {
        state.hp -= 1;
        state.hitsTaken += 1;
        player.invuln = 0.9;
        playHurt();
        triggerShake(fx, 3.5, 0.16);
        triggerHitFlash(fx, 0.18);

        // pequeño empujón hacia arriba para no "quedarse" encima
        player.vy = -180;

        if (state.hp <= 0) {
          state.mode = GAME_STATE.GAME_OVER;
        } else {
          // respawn al último checkpoint
          player.x = respawn.x;
          player.y = respawn.y;
          player.vx = 0; player.vy = 0;
        }
      }

      if (player._playDash) { playDash(); player._playDash = false; }
      if (player.dashing) addTrail(trails, player);
      updateTrails(trails, dt);

      const shootPressed = input.wasPressed("KeyJ");
      if (shootPressed && player.canShootIn === 0) {
        const muzzleX = player.dir === 1 ? player.x + player.w : player.x - 6;
        const muzzleY = player.y + (player.h / 2) - 1;
        const dmg = player.weaponLevel >= 2 ? 2 : 1;
        spawnBullet(bullets, muzzleX, muzzleY, player.dir, dmg, player.weaponLevel >= 2);
        player.canShootIn = 0.18;
        playShoot();
      }

      updateBullets(bullets, dt, worldW);

      const isLevel2 = currentLevelId === 2;

      if (isLevel2) {
        // en nivel 2 no usamos oleadas normales: boss fight
        if (!boss2.active && !boss2.dead) {
          activateBoss2ForLevel2();
          playBossRoar();
        }

        const act = updateBoss2(boss2, dt, player, worldW, worldH);
        if (act === "shoot") {
          // patrón: 3 disparos en abanico hacia el jugador (lovecraft vibes)
          const cx = boss2.x + boss2.w/2;
          const cy = boss2.y + boss2.h*0.65;

          const dx = (player.x + player.w/2) - cx;
          const dy = (player.y + player.h/2) - cy;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = dx / len;
          const ny = dy / len;

          const baseSpeed = boss2.phase === 1 ? 210 : 260;
          const spread = boss2.phase === 1 ? 0.12 : 0.20;

          for (const s of [-spread, 0, spread]) {
            spawnBossBullet(enemyBullets, cx, cy, (nx + s) * baseSpeed, (ny + s) * baseSpeed);
          }
        }
      } else {
        // Nivel 1: oleadas normales
        if (spawner.wave === 5 && !boss.active && !boss.dead) {
          enemies.length = 0;
          deactivateAllEnemyBullets(enemyBullets);
          activateBoss(boss, player.x + 180, 48, spawner.wave);
          playBossRoar();
        }

        if (!boss.active || boss.dead) {
          updateSpawner(spawner, enemies, player, level, dt);
          updateEnemies(enemies, dt, player, spawner.difficulty);

          for (const e of enemies) {
            if (!e.alive) continue;
            if (e.type === "shooter" && e.shootCd <= 0) {
              const dir = player.x < e.x ? -1 : 1;
              spawnEnemyBullet(enemyBullets, e.x + e.w / 2, e.y + e.h / 2, dir, spawner.difficulty);
              e.shootCd = 0.8 + Math.random() * 0.6;
            }
          }
        } else {
          const action = updateBoss(boss, dt, player, worldW);
          if (action === "shoot") {
            const cx = boss.x + boss.w / 2;
            const cy = boss.y + boss.h;
            const dx = (player.x + player.w / 2) - cx;
            const dy = (player.y + player.h / 2) - cy;
            const len = Math.max(1, Math.hypot(dx, dy));
            const nx = dx / len;
            const ny = dy / len;
            const spread = (boss.phase === 1 ? 0.06 : 0.12) * (Math.random() * 2 - 1);
            const vx = (nx + spread) * (220 + spawner.difficulty * 5);
            const vy = (ny + spread) * (220 + spawner.difficulty * 5);
            spawnBossBullet(enemyBullets, cx, cy, vx, vy);
          }
        }
      }

      updateEnemyBullets(enemyBullets, dt, level.w * 16, level.h * 16);

      for (const b of bullets.pool) {
        if (!b.active) continue;
        for (const e of enemies) {
          if (!e.alive) continue;
          if (aabb(b, e)) {
            b.active = false;
            e.alive = false;
            state.kills += 1;
            spawnHit(hitParticles, e.x + e.w / 2, e.y + e.h / 2);
            triggerShake(fx, 2.2, 0.12);
            hitStopRemaining = Math.max(hitStopRemaining, 0.03);
            playKill();
            break;
          }
        }
      }

      if (boss.active && !boss.dead && boss.invuln === 0) {
        for (const b of bullets.pool) {
          if (!b.active) continue;
          if (aabb(b, boss)) {
            b.active = false;
            boss.hp -= (b.damage || 1);
            boss.invuln = 0.05;
            spawnFloatingNumber(floatingNumbers, boss.x + boss.w / 2, boss.y + boss.h / 3, "-" + (b.damage || 1));
            hitStopRemaining = Math.max(hitStopRemaining, boss.hp <= 0 ? 0.06 : 0.04);
            (boss.hp <= 0 ? playKill : playHit)();
            if (boss.hp <= 0) {
              boss.dead = true;
              boss.active = false;
              bossDefeatedMsg = 1.6;
              spawner.wave = 6;
              enemies.length = 0;
              deactivateAllEnemyBullets(enemyBullets);
            }
            break;
          }
        }
      }

      if (currentLevelId === 2 && boss2.active && !boss2.dead && boss2.invuln === 0) {
        for (const b of bullets.pool) {
          if (!b.active) continue;
          if (aabb(b, boss2)) {
            b.active = false;
            boss2.hp -= (b.damage || 1);
            boss2.invuln = 0.04;
            spawnHit(hitParticles, b.x, b.y);
            spawnFloatingNumber(floatingNumbers, boss2.x + boss2.w / 2, boss2.y + boss2.h / 3, "-" + (b.damage || 1));
            triggerShake(fx, 2.0, 0.08);
            hitStopRemaining = Math.max(hitStopRemaining, boss2.hp <= 0 ? 0.06 : 0.04);
            (boss2.hp <= 0 ? playKill : playHit)();
            if (boss2.hp <= 0) {
              boss2.dead = true;
              boss2.active = false;
              state.mode = GAME_STATE.LEVEL_COMPLETE;
            }
            break;
          }
        }
      }

      if (player.invuln === 0) {
        for (const e of enemies) {
          if (!e.alive) continue;
          if (aabb(player, e)) {
            state.hp -= 1;
            state.hitsTaken += 1;
            player.invuln = 0.85;
            playHurt();
            triggerShake(fx, 3.5, 0.16);
            triggerHitFlash(fx, 0.18);

            const dir = player.x < e.x ? -1 : 1;
            player.vx = 220 * dir;
            player.vy = -160;

            if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
            break;
          }
        }

        if (boss.active && !boss.dead && aabb(player, boss)) {
          state.hp -= 1;
          state.hitsTaken += 1;
          player.invuln = 0.85;
          playHurt();
          triggerShake(fx, 3.5, 0.16);
          triggerHitFlash(fx, 0.18);

          const dir = player.x < boss.x + boss.w / 2 ? -1 : 1;
          player.vx = 220 * dir;
          player.vy = -160;

          if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
        }

        if (currentLevelId === 2 && boss2.active && !boss2.dead && aabb(player, boss2)) {
          state.hp -= 1;
          state.hitsTaken += 1;
          player.invuln = 0.85;
          playHurt();
          triggerShake(fx, 3.5, 0.16);
          triggerHitFlash(fx, 0.18);

          const dir = player.x < boss2.x + boss2.w / 2 ? -1 : 1;
          player.vx = 220 * dir;
          player.vy = -160;

          if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
        }

        if (currentLevelId === 2 && boss2.active && !boss2.dead) {
          for (const z of boss2.tentacleZones) {
            if (aabb(player, z)) {
              state.hp -= 1;
              state.hitsTaken += 1;
              player.invuln = 0.85;
              playHurt();
              player.vy = -120;
              triggerShake(fx, 2.5, 0.12);
              triggerHitFlash(fx, 0.15);
              if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
              break;
            }
          }
          if (boss2.laser && !boss2.laser.telegraph && boss2.laser.life > 0) {
            const laserRect = { x: 0, y: boss2.laser.y, w: worldW + 100, h: 8 };
            if (aabb(player, laserRect)) {
              state.hp -= 1;
              state.hitsTaken += 1;
              player.invuln = 0.85;
              playHurt();
              player.vy = -180;
              triggerShake(fx, 3.0, 0.14);
              triggerHitFlash(fx, 0.18);
              if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
            }
          }
        }
      }

      if (player.invuln === 0) {
        for (const eb of enemyBullets.pool) {
          if (!eb.active) continue;
          if (aabb(eb, player)) {
            eb.active = false;

            state.hp -= 1;
            state.hitsTaken += 1;
            player.invuln = 0.85;
            playHurt();
            player.vy = -140;
            triggerShake(fx, 3.5, 0.16);
            triggerHitFlash(fx, 0.18);

            if (state.hp <= 0) state.mode = GAME_STATE.GAME_OVER;
            break;
          }
        }
      }
      } // !inTransition
    }

    // cámara sigue al player
    if (state.mode === GAME_STATE.PLAYING) followCamera(cam, player, worldW, worldH);

    updateFX(fx, dt);
    updateHitParticles(hitParticles, dt);
    updateFloatingNumbers(floatingNumbers, dt);
    if (checkpointMsgTimer > 0) checkpointMsgTimer -= dt;
    if (weaponUpgradeMsgTimer > 0) weaponUpgradeMsgTimer -= dt;

    // render en buffer
    R.begin();

    const shake = getShakeOffset(fx);
    camFx.x = cam.x - shake.x;
    camFx.y = cam.y - shake.y;

    drawTiles(btx, level, camFx, activatedCheckpoints, collectedHeals, weaponUpgradeCollected);

    drawTrails(btx, trails, camFx);

    // player (siempre visible, solo en PLAYING)
    if (state.mode === GAME_STATE.PLAYING) {
      btx.save();
      btx.fillStyle = "#7CFF6B";
      const px = (player.x - camFx.x) | 0;
      const py = (player.y - camFx.y) | 0;
      btx.fillRect(px, py, player.w, player.h);
      btx.restore();
    }

    drawBullets(btx, bullets, camFx);
    drawEnemies(btx, enemies, camFx);
    drawBoss(btx, boss, camFx);
    if (currentLevelId === 2) {
      drawBoss2Tentacles(btx, boss2, camFx);
      drawBoss2Laser(btx, boss2, camFx, worldW);
      drawBoss2(btx, boss2, camFx);
    }
    drawEnemyBullets(btx, enemyBullets, camFx);
    drawHitParticles(btx, hitParticles, camFx);
    drawFloatingNumbers(btx, floatingNumbers, camFx);

    // HUD
    drawUI(btx, state, player, spawner, boss, boss2, {
      onDoor: currentLevelId === 1 && isOnDoor(player, level),
      doorLocked: currentLevelId === 1 && spawner.wave === 5 && boss.active && !boss.dead,
      currentLevelId,
      level,
      cam: camFx,
      hasProgress: hasProgress(),
      checkpointMsgTimer,
      weaponUpgradeMsgTimer,
    });

    if (fx.hitFlash > 0) {
      const a = Math.min(1, fx.hitFlash / 0.18);
      btx.globalAlpha = a * 0.35;
      btx.fillStyle = "#FF4D4D";
      btx.fillRect(0, 0, 320, 180);
      btx.globalAlpha = 1;
    }
    if (fx.healFlash > 0) {
      const a = Math.min(1, fx.healFlash / 0.35) * 0.3;
      btx.globalAlpha = a;
      btx.fillStyle = "#4ade80";
      btx.fillRect(0, 0, 320, 180);
      btx.globalAlpha = 1;
    }

    if (bossDefeatedMsg > 0) {
      if (state.mode === GAME_STATE.PLAYING) bossDefeatedMsg -= dt;
      btx.fillStyle = "rgba(0,0,0,.6)";
      btx.fillRect(0, 0, 320, 180);
      btx.fillStyle = "#fff";
      btx.textAlign = "center";
      btx.font = "16px system-ui";
      btx.fillText("BOSS DEFEATED!", 160, 92);
      btx.textAlign = "left";
    }

    // Transición cinemática entre niveles
    if (transition.active) {
      const t = transition.t;
      let alpha = 0;
      let showText = false;
      if (t < 0.35) alpha = t / 0.35;
      else if (t < 0.5) { alpha = 1; showText = true; }
      else alpha = Math.max(0, (1.0 - t) / 0.5);

      btx.fillStyle = `rgba(0,0,0,${alpha})`;
      btx.fillRect(0, 0, 320, 180);
      if (showText) {
        btx.fillStyle = "rgba(255,255,255,.9)";
        btx.font = "12px system-ui";
        btx.textAlign = "center";
        btx.fillText("The Door Whispered…", 160, 92);
        btx.fillText("Entering Level 2…", 160, 108);
        btx.textAlign = "left";
      }
    }

    R.end();

    // Mostrar opciones de audio solo en menú
    const opts = document.getElementById("game-options");
    if (opts) opts.classList.toggle("visible", state.mode === GAME_STATE.MENU);

    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
