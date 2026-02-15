# Arcade Shooter Platformer

Juego 2D estilo arcade/plataformas desarrollado con **HTML5 Canvas + JavaScript (ES Modules)**, con enfoque en buenas prácticas, arquitectura modular y "game feel" pulido. Incluye dos niveles, sistema de checkpoints con persistencia, boss final de estética lovecraftiana e ítems de progresión.

**Autor:** Cristian Alvarez

---

## 🎮 Demo

**[Jugar ahora →](https://arcade-shooter-platformer-rhjlf4faz.vercel.app)**

---

## ✨ Características principales

### Jugabilidad
- **Movimiento:** Caminar, salto (coyote time + jump buffer) y **dash** con cooldown y estela visual
- **Disparo:** Sistema de balas con cooldown (player, enemigos, boss)
- **Dos niveles** con transición cinemática por puerta
- **Puerta bloqueada:** En nivel 1, la puerta al nivel 2 se desbloquea al derrotar al boss de oleadas

### Progresión
- **Checkpoints:** Tiles que guardan progreso y restauran en respawn
- **Persistencia:** Guardado en `localStorage` (checkpoint, nivel, HP, kills, tiempo)
- **Menú Continue:** Continuar partida guardada desde el menú principal
- **Ítems:**
  - **Curación total (H):** Restaura HP completo (5/5)
  - **Arma mejorada (W):** Aumenta daño x2 en nivel 2

### Enemigos y bosses
- **Oleadas** con spawner y dificultad progresiva
- **2 tipos de enemigos:** Runner (persecución) y Shooter (a distancia)
- **Boss oleadas (nivel 1):** Aparece en wave 5, con fases según HP
- **The Abyss Eye (nivel 2):** Boss lovecraftiano con patrones (fan, tentáculos, láser), telegraph visual y barra de vida con indicador de fase

### Feedback y UX
- **FX:** Screen shake, hit flash rojo, heal flash verde
- **Partículas:** Impacto, números flotantes de daño, trails de dash
- **Audio:** 6+ sonidos procedimentales (Web Audio API): shoot, hit, kill, dash, hurt, boss roar, door, heal, upgrade
- **Opciones:** Sliders de volumen SFX/Music en menú, guardados en `localStorage`
- **Pausa:** Detiene el juego y el audio

### UI/HUD
- Barra de HP con iconos de corazón
- Indicador de energía de dash
- Barra de vida del boss con indicador "Phase 2"
- Mensajes contextuales: "Checkpoint Saved", "Weapon upgraded!", "Door Locked – Defeat the boss"
- Objetivos por nivel: "Reach the Door", "Defeat THE ABYSS EYE"

### Técnico
- **Pooling:** Balas, partículas y trails reutilizan objetos (anti-GC, menos `splice`)
- **Anti-tunneling:** Substeps automáticos cuando la velocidad supera umbral (dash)
- **Colisiones:** Resolución por ejes (X luego Y) con skin widths

---

## 🕹️ Controles

| Acción | Tecla |
|--------|-------|
| Mover | `A` / `D` o `←` / `→` |
| Saltar | `Space` o `↑` |
| Disparar | `J` |
| Dash | `K` |
| Pausa | `P` |
| Puerta / Confirmar | `Enter` |
| Continuar (menú) | `C` |
| Reiniciar (Game Over) | `R` |

---

## 🚀 Cómo ejecutar

```bash
# Instalar dependencias (opcional, solo para serve)
npm install

# Servir en local (requiere conexión por política CORS de ES modules)
npm run dev
# o
npx serve -l 3000
```

Abre `http://localhost:3000` en el navegador. **Importante:** El juego debe servirse por HTTP (no `file://`) por el uso de ES Modules.

---

## 📁 Estructura del proyecto

```
arcade-shooter-platformer/
├── index.html
├── package.json
├── README.md
│
└── assets/
    ├── css/
    │   └── styles.css
    │
    └── js/
        ├── main.js                 # Entry point + setup opciones
        │
        ├── core/
        │   ├── loop.js              # Game loop, estados, input
        │   ├── input.js             # Teclado (wasPressed, isDown)
        │   ├── renderer.js          # Canvas 2D + buffer
        │   └── camera.js            # Seguimiento y límites
        │
        ├── world/
        │   ├── levels.js            # Niveles (tilemaps)
        │   ├── tiles.js             # Dibujo tiles, isSolid/isHazard
        │   ├── collisions.js        # Integración + substeps, resolve
        │   ├── hazards.js           # Checkpoints, spikes, pickups
        │   └── door.js              # Detección puerta
        │
        ├── entities/
        │   ├── player.js            # Movimiento, dash, jump
        │   ├── bullets.js           # Pool balas jugador
        │   ├── enemybullets.js      # Pool balas enemigos
        │   ├── enemies.js          # Runner, Shooter
        │   ├── boss.js              # Boss oleadas
        │   ├── boss2.js             # The Abyss Eye
        │   └── particles.js        # Trails, hit, floating numbers
        │
        ├── systems/
        │   ├── state.js             # GAME_STATE, hp, kills, time
        │   ├── ui.js                # HUD, overlays, barras
        │   ├── spawner.js           # Oleadas, dificultad
        │   ├── fx.js                # Shake, hit/heal flash
        │   ├── sfx.js               # Sonidos Web Audio
        │   ├── settings.js          # Volúmenes, localStorage
        │   └── checkpoint.js        # Save/load progreso
        │
        └── utils/
            └── collisions.js        # AABB
```

---

## 🛠️ Stack tecnológico

- **Lenguaje:** JavaScript (ES6+)
- **Módulos:** ES Modules (sin bundler)
- **Render:** HTML5 Canvas 2D (320×180, escalado)
- **Audio:** Web Audio API (osciladores procedimentales)
- **Persistencia:** localStorage

---

## 📝 Notas de diseño

- **Tilemap:** 40×11 tiles (16px), caracteres: `#` sólido, `^` spikes, `C` checkpoint, `D` puerta, `H` heal, `W` arma.
- **Resolución:** 320×180 con `image-rendering: pixelated` para estética retro.
- **Audio:** Requiere interacción del usuario (click en canvas) para desbloquear `AudioContext` en navegadores modernos.

---

## 📄 Licencia

[MIT](LICENSE) — Libre para uso personal y educativo.
