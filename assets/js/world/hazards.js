import { TILE, tileAt, isHazard, isCheckpoint, isDoor, isHeal, isWeaponUpgrade } from "./tiles.js";

function playerOverlapsTile(player, tx, ty) {
  const tileX = tx * TILE;
  const tileY = ty * TILE;
  return (
    player.x + player.w > tileX &&
    player.x < tileX + TILE &&
    player.y + player.h > tileY &&
    player.y < tileY + TILE
  );
}

function tilesUnderPlayer(player) {
  // revisamos 2 puntos en los pies (izq/der)
  const y = Math.floor((player.y + player.h - 1) / TILE);
  const x1 = Math.floor((player.x + 2) / TILE);
  const x2 = Math.floor((player.x + player.w - 3) / TILE);
  return { y, x1, x2 };
}

/** Actualiza respawn si toca checkpoint. Retorna { tx, ty } si es nuevo, null si ya estaba activado */
export function checkCheckpoint(player, level, respawn, activatedCheckpoints) {
  const { y, x1, x2 } = tilesUnderPlayer(player);

  for (const tx of [x1, x2]) {
    const ch = tileAt(level, tx, y);
    if (isCheckpoint(ch)) {
      const key = `${level.id}-${tx}-${y}`;
      const isNew = !activatedCheckpoints.has(key);
      if (isNew) activatedCheckpoints.add(key);

      respawn.x = tx * TILE;
      respawn.y = (y * TILE) - player.h;
      return { tx, ty: y, isNew };
    }
  }
  return null;
}

export function checkHazards(player, level) {
  const { y, x1, x2 } = tilesUnderPlayer(player);

  for (const tx of [x1, x2]) {
    const ch = tileAt(level, tx, y);
    if (isHazard(ch)) return true;
  }
  return false;
}

/** Devuelve true si el jugador toca una puerta (D) */
export function checkDoor(player, level) {
  const { y, x1, x2 } = tilesUnderPlayer(player);
  for (const tx of [x1, x2]) {
    const ch = tileAt(level, tx, y);
    if (isDoor(ch)) return true;
  }
  return false;
}

/** Detecta pickups H y W. Retorna "heal" | "weapon" | null. Marca como recolectados. */
export function checkPickups(player, level, collectedHeals, weaponUpgradeCollected) {
  const minTx = Math.floor(player.x / TILE);
  const maxTx = Math.floor((player.x + player.w) / TILE);
  const minTy = Math.floor(player.y / TILE);
  const maxTy = Math.floor((player.y + player.h) / TILE);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      if (ty < 0 || ty >= level.h || tx < 0 || tx >= level.w) continue;
      if (!playerOverlapsTile(player, tx, ty)) continue;
      const ch = tileAt(level, tx, ty);
      if (isHeal(ch)) {
        const key = `${level.id}-${tx}-${ty}`;
        if (collectedHeals.has(key)) continue;
        collectedHeals.add(key);
        return "heal";
      }
      if (isWeaponUpgrade(ch) && !weaponUpgradeCollected) {
        return "weapon";
      }
    }
  }
  return null;
}
