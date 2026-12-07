// Walk-polygon navigation, depth perspective scaling, click ripples, and footstep dust particles.

export function createNavigator(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    targetX: spawn.x,
    targetY: spawn.y,
    facing: spawn.facing ?? 1,
    walking: false,
    fastWalk: false,
    walkPhase: 0,
    stepTimer: 0,
    pendingAction: null,
    ripples: [],
    dust: [],
  };
}

export function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function clampToWalkPoly(px, py, poly) {
  if (pointInPolygon(px, py, poly)) return { x: px, y: py };
  let best = { x: poly[0].x, y: poly[0].y };
  let bestDist = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / lenSq));
    const cx = a.x + t * dx;
    const cy = a.y + t * dy;
    const d = (px - cx) * (px - cx) + (py - cy) * (py - cy);
    if (d < bestDist) {
      bestDist = d;
      best = { x: cx, y: cy };
    }
  }
  return best;
}

export function depthScaleForY(y, band) {
  const t = Math.max(0, Math.min(1, (y - band.minY) / Math.max(1, band.maxY - band.minY)));
  return band.minScale + t * (band.maxScale - band.minScale);
}

export function commandWalk(nav, x, y, scene, options = {}) {
  const clamped = clampToWalkPoly(x, y, scene.walkPoly);
  nav.targetX = clamped.x;
  nav.targetY = clamped.y;
  nav.fastWalk = Boolean(options.fast);
  nav.pendingAction = options.onArrive ?? null;

  if (options.ripple !== false) {
    nav.ripples.push({ x: clamped.x, y: clamped.y, age: 0, maxAge: 0.55, color: options.rippleColor ?? '#22549e' });
  }

  const dx = nav.targetX - nav.x;
  const dy = nav.targetY - nav.y;
  if (Math.hypot(dx, dy) < 8 || options.instant) {
    nav.x = nav.targetX;
    nav.y = nav.targetY;
    nav.walking = false;
    if (options.finalFacing) nav.facing = options.finalFacing;
    const act = nav.pendingAction;
    nav.pendingAction = null;
    if (act) act();
    return;
  }

  nav.facing = dx >= 0 ? 1 : -1;
  nav.walking = true;
}

export function teleportActor(nav, pos) {
  nav.x = pos.x;
  nav.y = pos.y;
  nav.targetX = pos.x;
  nav.targetY = pos.y;
  nav.facing = pos.facing ?? 1;
  nav.walking = false;
  nav.fastWalk = false;
  nav.pendingAction = null;
}

export function updateNavigator(nav, dt, playSfx) {
  for (let i = nav.ripples.length - 1; i >= 0; i--) {
    nav.ripples[i].age += dt;
    if (nav.ripples[i].age >= nav.ripples[i].maxAge) nav.ripples.splice(i, 1);
  }
  for (let i = nav.dust.length - 1; i >= 0; i--) {
    const p = nav.dust[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age >= p.maxAge) nav.dust.splice(i, 1);
  }

  if (!nav.walking) return;

  const speed = nav.fastWalk ? 560 : 320;
  const dx = nav.targetX - nav.x;
  const dy = nav.targetY - nav.y;
  const dist = Math.hypot(dx, dy);

  if (dist <= speed * dt + 2) {
    nav.x = nav.targetX;
    nav.y = nav.targetY;
    nav.walking = false;
    nav.fastWalk = false;
    const action = nav.pendingAction;
    nav.pendingAction = null;
    if (action) action();
    return;
  }

  nav.x += (dx / dist) * speed * dt;
  nav.y += (dy / dist) * speed * dt;
  if (Math.abs(dx) > 2) nav.facing = dx > 0 ? 1 : -1;

  nav.walkPhase += dt * (nav.fastWalk ? 15 : 10.5);
  nav.stepTimer += dt;
  const stepInterval = nav.fastWalk ? 0.19 : 0.28;
  if (nav.stepTimer >= stepInterval) {
    nav.stepTimer = 0;
    if (playSfx) playSfx('step');
    nav.dust.push({
      x: nav.x - nav.facing * 8,
      y: nav.y - 2,
      vx: -nav.facing * 18,
      vy: -14,
      age: 0,
      maxAge: 0.42,
    });
  }
}

export function drawNavigationEffects(ctx, nav) {
  for (const r of nav.ripples) {
    const p = r.age / r.maxAge;
    const rad = 6 + p * 26;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.85;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, rad, rad * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const d of nav.dust) {
    const p = d.age / d.maxAge;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.5;
    ctx.fillStyle = '#f8e7c4';
    ctx.strokeStyle = '#6c513c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3 + p * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
