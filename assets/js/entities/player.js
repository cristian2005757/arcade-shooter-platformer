export function createPlayer(x = 40, y = 120) {
  return {
    x, y,
    w: 12, h: 16,
    vx: 0, vy: 0,
    weaponLevel: 1,
    speed: 140,
    jump: 280,
    onGround: false,
    dir: 1,
    canShootIn: 0,

    dashTime: 0,
    dashCooldown: 0,
    dashing: false,

    invuln: 0,
    coyoteTime: 0,
    jumpBuffer: 0,
  };
}

export function updatePlayer(p, input, dt, world) {
  p.canShootIn = Math.max(0, p.canShootIn - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.invuln = Math.max(0, p.invuln - dt);

  if (p.onGround) {
    p.coyoteTime = 0.2;
  } else {
    p.coyoteTime = Math.max(0, p.coyoteTime - dt);
  }

  if (input.jumpPressed || input.jumpDown) {
    p.jumpBuffer = 0.2;
  } else {
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  }

  if (input.left) p.dir = -1;
  if (input.right) p.dir = 1;

  if (input.dashPressed && p.dashCooldown === 0 && !p.dashing) {
    p.dashing = true;
    p.dashTime = 0.10;
    p.dashCooldown = 0.80;
    p.vy = 0;
    p._playDash = true;
  }

  if (p.dashing) {
    p.vx = p.dir * 520;
    p.vy = 0;
    p.dashTime -= dt;
    if (p.dashTime <= 0) {
      p.dashing = false;
    }
  } else {
    const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    p.vx = ax * p.speed;

    const canJump = (p.onGround || p.coyoteTime > 0) && p.jumpBuffer > 0;
    if (canJump) {
      p.vy = -p.jump;
      p.onGround = false;
      p.coyoteTime = 0;
      p.jumpBuffer = 0;
    }

    // gravedad asimétrica: más suave al subir, más pegada al bajar
    const gravityMult = p.vy < 0 ? 0.82 : 1.18;
    p.vy += world.gravity * gravityMult * dt;

    // altura variable: suelta salto pronto = salto corto (control preciso)
    if (p.vy < 0 && !input.jumpDown) {
      p.vy *= 0.55;
    }

    // velocidad máxima de caída
    const maxFall = 420;
    if (p.vy > maxFall) p.vy = maxFall;
  }

  // La integración de posición se hace en collisions.js con substeps anti-tunneling
}
