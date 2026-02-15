export const TILE = 16;

export function isSolid(ch) {
  return ch === "#" || ch === "D";
}

export function isHazard(ch) {
  return ch === "^";
}

export function isCheckpoint(ch) {
  return ch === "C";
}

export function isDoor(ch) {
  return ch === "D";
}

export function isHeal(ch) {
  return ch === "H";
}

export function isWeaponUpgrade(ch) {
  return ch === "W";
}

export function tileAt(level, tx, ty) {
  if (ty < 0 || ty >= level.h || tx < 0 || tx >= level.w) return "#";
  return level.grid[ty][tx];
}

export function drawTiles(ctx, level, cam, activatedCheckpoints = new Set(), collectedHeals = new Set(), weaponUpgradeCollected = false) {
  const startX = Math.floor(cam.x / TILE);
  const endX = Math.ceil((cam.x + cam.viewW) / TILE);
  const startY = Math.floor(cam.y / TILE);
  const endY = Math.ceil((cam.y + cam.viewH) / TILE);

  for (let y = startY; y < endY; y++) {
    if (y < 0 || y >= level.h) continue;
    const row = level.grid[y];

    for (let x = startX; x < endX; x++) {
      if (x < 0 || x >= level.w) continue;

      const ch = row[x];
      const px = x * TILE - cam.x;
      const py = y * TILE - cam.y;

      if (ch === "#") {
        ctx.fillStyle = "#1b1f2a";
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = "rgba(255,255,255,.06)";
        ctx.fillRect(px, py, TILE, 1);
        ctx.fillRect(px, py, 1, TILE);
      }

      if (ch === "^") {
        ctx.fillStyle = "#ff4d4d";
        ctx.beginPath();
        ctx.moveTo(px + TILE/2, py + 3);
        ctx.lineTo(px + 2, py + TILE - 2);
        ctx.lineTo(px + TILE - 2, py + TILE - 2);
        ctx.closePath();
        ctx.fill();
      }

      if (ch === "C") {
        const key = `${level.id}-${x}-${y}`;
        const activated = activatedCheckpoints.has(key);
        ctx.fillStyle = activated ? "#4ade80" : "#7c5cff";
        ctx.fillRect(px + 4, py + 4, TILE - 8, TILE - 8);
        ctx.fillStyle = activated ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.25)";
        ctx.fillRect(px + 6, py + 6, TILE - 12, 2);
        if (activated) {
          ctx.strokeStyle = "rgba(255,255,255,.4)";
          ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
        }
      }

      if (ch === "H") {
        const key = `${level.id}-${x}-${y}`;
        if (collectedHeals.has(key)) continue;
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.arc(px + TILE/2, py + TILE/2, TILE/2 - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.4)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (ch === "W") {
        if (weaponUpgradeCollected) continue;
        ctx.fillStyle = "#facc15";
        ctx.fillRect(px + 3, py + 4, TILE - 6, TILE - 8);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(px + 5, py + 2, 4, 4);
        ctx.strokeStyle = "rgba(0,0,0,.3)";
        ctx.strokeRect(px + 3, py + 4, TILE - 6, TILE - 8);
      }

      if (ch === "D") {
        // puerta estilizada
        ctx.fillStyle = "#2b2b3a";
        ctx.fillRect(px + 4, py + 2, TILE - 8, TILE - 2);

        ctx.fillStyle = "rgba(124,92,255,.7)";
        ctx.fillRect(px + 6, py + 6, TILE - 12, 3);

        ctx.fillStyle = "rgba(255,255,255,.18)";
        ctx.fillRect(px + 7, py + 10, TILE - 14, 2);
      }
    }
  }
}
