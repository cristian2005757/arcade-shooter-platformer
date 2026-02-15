export function createCamera(viewW, viewH) {
    return {
      x: 0,
      y: 0,
      viewW,
      viewH,
    };
  }
  
  export function followCamera(cam, target, worldW, worldH) {
    // centra cámara en el target
    const cx = target.x + target.w / 2 - cam.viewW / 2;
    const cy = target.y + target.h / 2 - cam.viewH / 2;
  
    // clamp para no salir del mundo
    cam.x = clamp(cx, 0, Math.max(0, worldW - cam.viewW));
    cam.y = clamp(cy, 0, Math.max(0, worldH - cam.viewH));
  }
  
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  