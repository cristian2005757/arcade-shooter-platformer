export function createRenderer(canvas, virtualW = 320, virtualH = 180) {
    if (!canvas || !canvas.getContext) {
      throw new Error("Canvas invalido");
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      throw new Error("No se pudo obtener contexto 2D del canvas");
    }
  
    // canvas interno (resolución virtual)
    const buffer = document.createElement("canvas");
    buffer.width = virtualW;
    buffer.height = virtualH;
    const btx = buffer.getContext("2d", { alpha: false });
  
    // pixel perfect
    ctx.imageSmoothingEnabled = false;
    btx.imageSmoothingEnabled = false;
  
    function resize() {
      const parent = canvas.parentElement || document.body;
      const maxW = parent.clientWidth > 0 ? parent.clientWidth : 320;
      const maxH = (window.innerHeight * 0.75) > 0 ? window.innerHeight * 0.75 : 180;

      const scale = Math.max(
        1,
        Math.floor(Math.min(maxW / virtualW, maxH / virtualH))
      );

      canvas.width = virtualW * scale;
      canvas.height = virtualH * scale;

      ctx.imageSmoothingEnabled = false;
    }
  
    window.addEventListener("resize", resize);
    resize();
  
    return {
      ctx,
      btx,
      buffer,
      virtualW,
      virtualH,
      begin() {
        // limpia buffer
        btx.fillStyle = "#05060a";
        btx.fillRect(0, 0, virtualW, virtualH);
      },
      end() {
        // dibuja buffer escalado al canvas real
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);
      }
    };
  }
  