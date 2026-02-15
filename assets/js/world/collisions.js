import { TILE, tileAt, isSolid } from "./tiles.js";

const SKIN = 0.5;
const VEL_THRESHOLD = 280;
const MAX_SUBSTEPS = 6;
const MIN_STEP_DIST = TILE / 2;

function rectVsTiles(level, rx, ry, rw, rh) {
  const left   = Math.floor(rx / TILE);
  const right  = Math.floor((rx + rw - 1) / TILE);
  const top    = Math.floor(ry / TILE);
  const bottom = Math.floor((ry + rh - 1) / TILE);

  for (let ty = top; ty <= bottom; ty++) {
    for (let tx = left; tx <= right; tx++) {
      const ch = tileAt(level, tx, ty);
      if (isSolid(ch)) return { tx, ty };
    }
  }
  return null;
}

/** Actualiza onGround al inicio del frame (posición actual, sin mover). Permite salto inmediato al estar parado. */
export function updateGroundState(player, level) {
  const feetY = player.y + player.h;
  const tileBelowTop = Math.ceil(feetY / TILE) * TILE;
  const tolerance = 10;
  if (tileBelowTop - feetY <= tolerance && player.vy >= 0) {
    const tx = Math.floor((player.x + player.w / 2) / TILE);
    const ty = Math.min(level.h - 1, Math.floor(tileBelowTop / TILE));
    if (ty >= 0 && isSolid(tileAt(level, tx, ty))) {
      player.onGround = true;
      return;
    }
  }
  player.onGround = false;
}

/** Solo paredes laterales (excluye suelo donde apoyamos pies) */
function rectVsWalls(level, rx, ry, rw, rh) {
  const left   = Math.floor(rx / TILE);
  const right  = Math.floor((rx + rw - 1) / TILE);
  const top    = Math.floor(ry / TILE);
  const bottom = Math.floor((ry + rh - 1) / TILE);

  for (let ty = top; ty < bottom; ty++) {
    for (let tx = left; tx <= right; tx++) {
      const ch = tileAt(level, tx, ty);
      if (isSolid(ch)) return { tx, ty };
    }
  }
  return null;
}

/** Resuelve colisión eje X: empuja fuera del tile con skin width */
function resolveX(player, level) {
  const hit = rectVsWalls(level, player.x, player.y, player.w, player.h);
  if (!hit) return;
  if (player.vx > 0) {
    player.x = hit.tx * TILE - player.w - SKIN;
    player.vx = 0;
  } else if (player.vx < 0) {
    player.x = (hit.tx + 1) * TILE + SKIN;
    player.vx = 0;
  } else {
    const pc = player.x + player.w / 2;
    const tc = (hit.tx + 0.5) * TILE;
    if (pc < tc) {
      player.x = hit.tx * TILE - player.w - SKIN;
    } else {
      player.x = (hit.tx + 1) * TILE + SKIN;
    }
    player.vx = 0;
  }
}

/** Resuelve colisión eje Y: suelo/techo con skin width */
function resolveY(player, level) {
  const hit = rectVsTiles(level, player.x, player.y, player.w, player.h);
  if (!hit) return;
  if (player.vy > 0) {
    player.y = hit.ty * TILE - player.h - SKIN;
    player.vy = 0;
    player.onGround = true;
  } else if (player.vy < 0) {
    player.y = (hit.ty + 1) * TILE + SKIN;
    player.vy = 0;
  }
}

/** Integración con substeps anti-tunneling + resolución por ejes (X luego Y) */
export function integrateAndResolve(player, level, dt) {
  player.onGround = false;

  const travelX = Math.abs(player.vx * dt);
  const travelY = Math.abs(player.vy * dt);
  const fast = travelX > VEL_THRESHOLD * dt || travelY > VEL_THRESHOLD * dt;

  let n = 1;
  if (fast) {
    const maxTravel = Math.max(travelX, travelY);
    n = Math.min(MAX_SUBSTEPS, Math.max(2, Math.ceil(maxTravel / MIN_STEP_DIST)));
  }

  const subDt = dt / n;

  for (let i = 0; i < n; i++) {
    // 1. Mover X
    player.x += player.vx * subDt;
    resolveX(player, level);

    // 2. Mover Y
    player.y += player.vy * subDt;
    resolveY(player, level);
  }

  // Toleration suelo (coyote / saltos precisos)
  const feetY = player.y + player.h;
  const tileBelowTop = Math.ceil(feetY / TILE) * TILE;
  const tolerance = 10;
  if (!player.onGround && tileBelowTop - feetY <= tolerance && player.vy >= 0) {
    const tx = Math.floor((player.x + player.w / 2) / TILE);
    const ty = Math.min(level.h - 1, Math.floor(tileBelowTop / TILE));
    if (ty >= 0 && isSolid(tileAt(level, tx, ty))) {
      player.onGround = true;
    }
  }
}

/** Retrocompatibilidad: wrapper que llama integrateAndResolve */
export function resolvePlayerTiles(player, level, dt = 0.016) {
  integrateAndResolve(player, level, dt);
}
