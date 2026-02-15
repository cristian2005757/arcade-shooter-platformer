import { TILE } from "./tiles.js";
import { tileAt, isSolid, isDoor } from "./tiles.js";

// 40 cols (640px) x 11 rows (176px)

const LEVEL1 = [
  "########################################",
  "#......................................#",
  "#......................................#",
  "#...........##..............##.........#",
  "#......................................#",
  "#......##.................H.....^^.....#",
  "#......................................#",
  "#..##......C..............##.......D...#",
  "#....................##.............##.#",
  "#............##.......................#",
  "########################################",
];

const LEVEL2 = [
  "########################################",
  "#......................................#",
  "#......................................#",
  "#.................####.................#",
  "#......................................#",
  "#....^^...W....................^^......#",
  "#......................................#",
  "#..........####........####............#",
  "#......................................#",
  "#......................................#",
  "########################################",
];

export function loadLevel(n = 1) {
  const src = n === 2 ? LEVEL2 : LEVEL1;
  const grid = src.map(r => r.split(""));

  return {
    id: n,
    grid,
    w: grid[0].length,
    h: grid.length,
    spawn: n === 2
      ? { x: 2 * TILE, y: 8 * TILE }
      : { x: 2 * TILE, y: 8 * TILE }
  };
}

/** Devuelve la Y del suelo (arriba del bloque sólido) para la columna tx */
export function groundYAt(level, tx) {
  for (let ty = level.h - 1; ty >= 0; ty--) {
    if (isSolid(tileAt(level, tx, ty))) {
      return ty * TILE;
    }
  }
  return (level.h - 1) * TILE;
}

/** Posición mundo de la puerta (D) o null si no hay */
export function getDoorPosition(level) {
  for (let ty = 0; ty < level.h; ty++) {
    for (let tx = 0; tx < level.w; tx++) {
      if (isDoor(tileAt(level, tx, ty))) {
        return { x: tx * TILE, y: ty * TILE };
      }
    }
  }
  return null;
}

/** Zona fija de spawn de enemigos: centro-derecha del nivel (lejos del spawn del jugador) */
export function getEnemySpawnZone(level) {
  const worldW = level.w * TILE;
  const safeZoneLeft = 140; // nunca spawn antes de esto (jugador empieza ~32)
  return {
    minX: safeZoneLeft,
    maxX: worldW - 40
  };
}
