const JUMP_KEYS = ["Space", "ArrowUp"];

export function createInput() {
  const down = new Set();
  const pressed = new Set();

  function onKeyDown(e) {
    const code = e.code;
    if (!down.has(code)) pressed.add(code);
    down.add(code);

    if (
      JUMP_KEYS.includes(code) ||
      ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "KeyJ", "KeyK", "KeyP", "KeyR", "Enter", "NumpadEnter"].includes(code)
    ) {
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    down.delete(e.code);
    if (JUMP_KEYS.includes(e.code)) e.preventDefault();
  }

  window.addEventListener("keydown", onKeyDown, { passive: false });
  window.addEventListener("keyup", onKeyUp, { passive: false });

  return {
    isDown(code) {
      return down.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    wasEnterPressed() {
      return pressed.has("Enter") || pressed.has("NumpadEnter");
    },
    isJumpDown() {
      return JUMP_KEYS.some((k) => down.has(k));
    },
    wasJumpPressed() {
      return JUMP_KEYS.some((k) => pressed.has(k));
    },
    get left() {
      return down.has("KeyA") || down.has("ArrowLeft");
    },
    get right() {
      return down.has("KeyD") || down.has("ArrowRight");
    },
    endFrame() {
      pressed.clear();
    },
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      down.clear();
      pressed.clear();
    }
  };
}
  
