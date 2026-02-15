import { ENEMY_TYPE, spawnEnemy } from "../entities/enemies.js";
import { getEnemySpawnZone, groundYAt } from "../world/levels.js";

const TILE = 16;

export function createSpawner() {
  return {
    wave: 1,
    aliveTarget: 2,
    difficulty: 1,
    waveCooldown: 1.5,
    firstWaveDone: false
  };
}

export function startWave(spawner) {
  spawner.aliveTarget = 2 + Math.floor(spawner.wave * 0.8);
  spawner.difficulty = 1 + spawner.wave;
  spawner.waveCooldown = spawner.firstWaveDone ? 0.9 : 2.0;
  spawner.firstWaveDone = true;
}

export function updateSpawner(spawner, enemies, player, level, dt) {
  let alive = 0;
  for (const e of enemies) if (e.alive) alive++;

  if (alive === 0) {
    spawner.waveCooldown -= dt;
    if (spawner.waveCooldown <= 0) {
      spawner.wave++;
      startWave(spawner);

      const zone = getEnemySpawnZone(level);
      const span = zone.maxX - zone.minX;

      for (let i = 0; i < spawner.aliveTarget; i++) {
        const type = (i % 4 === 0) ? ENEMY_TYPE.SHOOTER : ENEMY_TYPE.RUNNER;

        // X en zona fija (centro-derecha), independiente del jugador
        const x = zone.minX + Math.random() * span;
        const tx = Math.floor(x / TILE);

        // Y = suelo del nivel en esa columna (nunca en el aire)
        const groundTop = groundYAt(level, tx);
        const y = groundTop - 14;

        spawnEnemy(enemies, type, x, y);
      }
    }
  }
}
