import { TILE, tileAt, isDoor } from "./tiles.js";

/** Detecta si el jugador está sobre o muy cerca de una puerta (revisa toda la huella + filas adyacentes) */
export function isOnDoor(player, level) {
  const footRow = Math.floor((player.y + player.h) / TILE);
  const left = Math.max(0, Math.floor(player.x / TILE) - 1);
  const right = Math.min(level.w - 1, Math.floor((player.x + player.w - 1) / TILE) + 1);

  for (let r = Math.max(0, footRow - 1); r <= Math.min(level.h - 1, footRow + 1); r++) {
    for (let tx = left; tx <= right; tx++) {
      if (isDoor(tileAt(level, tx, r))) return true;
    }
  }
  return false;
}
