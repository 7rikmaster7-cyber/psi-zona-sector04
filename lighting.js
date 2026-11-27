'use strict';
/* Real-time 2D Raycast Visibility Polygon & Dynamic Bunker Lightmap Engine (Darkwood / Alien Shooter feel). */
const Lighting2D = (() => {
  let lightCanvas = null;
  let lctx = null;
  const SCALE = 0.55; // Smooth shadow penumbra + locked 60 FPS even on 1440p displays

  function ensureCanvas(w, h) {
    const lw = Math.max(1, Math.round(w * SCALE));
    const lh = Math.max(1, Math.round(h * SCALE));
    if (!lightCanvas) {
      lightCanvas = document.createElement('canvas');
      lctx = lightCanvas.getContext('2d');
    }
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
    }
    return { canvas: lightCanvas, ctx: lctx, lw, lh };
  }

  // Exact ray-segment intersection: ray P + t*D (t>=0), segment A + u*(B-A) (0<=u<=1)
  function raySegDist(px, py, dx, dy, ax, ay, bx, by) {
    const sx = bx - ax,
      sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-8) return Infinity;
    const qpx = ax - px,
      qpy = ay - py;
    const t = (qpx * sy - qpy * sx) / denom;
    if (t < 0) return Infinity;
    const u = (qpx * dy - qpy * dx) / denom;
    if (u < -1e-4 || u > 1.0001) return Infinity;
    return t;
  }

  // Compute exact 2D raycast visibility polygon around (ox, oy) clipped to maxDist
  function computeVisibility(ox, oy, segments, maxDist) {
    const r = maxDist;
    const minX = ox - r,
      maxX = ox + r,
      minY = oy - r,
      maxY = oy + r;

    // Collect only segments overlapping the bounding box + 4 bounding-box edges
    const localSegs = [
      { x1: minX, y1: minY, x2: maxX, y2: minY },
      { x1: maxX, y1: minY, x2: maxX, y2: maxY },
      { x1: maxX, y1: maxY, x2: minX, y2: maxY },
      { x1: minX, y1: maxY, x2: minX, y2: minY }
    ];

    const angles = [];
    const pushCorner = (vx, vy) => {
      const a = Math.atan2(vy - oy, vx - ox);
      angles.push(a - 0.00045, a, a + 0.00045);
    };

    // Bounding corners guarantee a closed polygon even in open rooms
    pushCorner(minX, minY);
    pushCorner(maxX, minY);
    pushCorner(maxX, maxY);
    pushCorner(minX, maxY);

    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (Math.max(s.x1, s.x2) < minX || Math.min(s.x1, s.x2) > maxX) continue;
      if (Math.max(s.y1, s.y2) < minY || Math.min(s.y1, s.y2) > maxY) continue;
      localSegs.push(s);
      pushCorner(s.x1, s.y1);
      pushCorner(s.x2, s.y2);
    }

    // Add gentle radial fill rays so circular edges stay silky smooth
    for (let k = 0; k < 24; k++) {
      angles.push(-Math.PI + (k / 24) * Math.PI * 2);
    }

    const pts = new Array(angles.length);
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const dx = Math.cos(a),
        dy = Math.sin(a);
      let best = r * 1.42;
      for (let j = 0; j < localSegs.length; j++) {
        const s = localSegs[j];
        const d = raySegDist(ox, oy, dx, dy, s.x1, s.y1, s.x2, s.y2);
        if (d < best) best = d;
      }
      pts[i] = { a, x: ox + dx * best, y: oy + dy * best };
    }
    pts.sort((u, v) => u.a - v.a);
    return pts;
  }

  function render(mainCtx, viewW, viewH, camX, camY, opts) {
    const {
      playerX,
      playerY,
      aimAngle,
      flashlightOn,
      powerOn,
      segments,
      lights,
      muzzleFlash,
      time,
      ambientBoost = 1.0
    } = opts;

    const { canvas: lc, ctx: lx, lw, lh } = ensureCanvas(viewW, viewH);

    // 1. Base bunker ambient darkness (deep moody slate — preserves nearby silhouettes & wall detail!)
    lx.globalCompositeOperation = 'source-over';
    const bR = Math.round((powerOn ? 40 : 26) * ambientBoost);
    const bG = Math.round((powerOn ? 50 : 34) * ambientBoost);
    const bB = Math.round((powerOn ? 60 : 44) * ambientBoost);
    lx.fillStyle = `rgb(${bR}, ${bG}, ${bB})`;
    lx.fillRect(0, 0, lw, lh);

    // 2. Compute exact wall-occluded visibility polygon from player's shoulder/flashlight
    const poly = computeVisibility(playerX, playerY, segments, 650);

    lx.save();
    lx.scale(SCALE, SCALE);
    lx.translate(-camX, -camY);

    // Clip player's tactical flashlight + personal peripheral glow + muzzle flash strictly to visible geometry!
    lx.save();
    lx.beginPath();
    for (let i = 0; i < poly.length; i++) {
      if (i === 0) lx.moveTo(poly[i].x, poly[i].y);
      else lx.lineTo(poly[i].x, poly[i].y);
    }
    lx.closePath();
    lx.clip();

    lx.globalCompositeOperation = 'lighter';

    // Close personal suit chest-lamp aura (keeps hero & immediate melee attackers crisp and readable!)
    const aura = lx.createRadialGradient(playerX, playerY, 22, playerX, playerY, 205);
    aura.addColorStop(0, 'rgba(195, 222, 235, 0.96)');
    aura.addColorStop(0.52, 'rgba(122, 162, 182, 0.52)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lx.fillStyle = aura;
    lx.beginPath();
    lx.arc(playerX, playerY, 205, 0, Math.PI * 2);
    lx.fill();

    // Directional tactical flashlight beam (soft feathered outer penumbra + crisp inner core!)
    if (flashlightOn) {
      const beamLen = 630;
      const halfCone = 0.50;
      const bx = playerX + Math.cos(aimAngle) * 14;
      const by = playerY + Math.sin(aimAngle) * 14;

      lx.save();
      // Ultra-soft wide spill cone (prevents razor-cut triangle artifacts)
      lx.beginPath();
      lx.moveTo(bx, by);
      lx.arc(bx, by, beamLen * 1.04, aimAngle - halfCone * 1.48, aimAngle + halfCone * 1.48);
      lx.closePath();
      const spillG = lx.createRadialGradient(bx, by, 14, bx, by, beamLen * 1.04);
      spillG.addColorStop(0, 'rgba(210, 228, 236, 0.34)');
      spillG.addColorStop(0.55, 'rgba(140, 174, 192, 0.16)');
      spillG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lx.fillStyle = spillG;
      lx.fill();

      // Main penumbra cone
      lx.beginPath();
      lx.moveTo(bx, by);
      lx.arc(bx, by, beamLen, aimAngle - halfCone * 1.15, aimAngle + halfCone * 1.15);
      lx.closePath();
      const outerG = lx.createRadialGradient(bx, by, 14, bx, by, beamLen);
      outerG.addColorStop(0, 'rgba(255, 246, 222, 0.88)');
      outerG.addColorStop(0.42, 'rgba(225, 238, 244, 0.54)');
      outerG.addColorStop(0.8, 'rgba(142, 182, 198, 0.22)');
      outerG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lx.fillStyle = outerG;
      lx.fill();

      // Hot inner core cone
      lx.beginPath();
      lx.moveTo(bx, by);
      lx.arc(bx, by, beamLen * 0.86, aimAngle - halfCone * 0.62, aimAngle + halfCone * 0.62);
      lx.closePath();
      const coreG = lx.createRadialGradient(bx, by, 10, bx, by, beamLen * 0.86);
      coreG.addColorStop(0, 'rgba(255, 252, 236, 0.98)');
      coreG.addColorStop(0.52, 'rgba(248, 238, 212, 0.66)');
      coreG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lx.fillStyle = coreG;
      lx.fill();
      lx.restore();
    }

    // Dynamic weapon muzzle flash illuminating entire visible chamber!
    if (muzzleFlash && muzzleFlash.life > 0) {
      const p = muzzleFlash.life / muzzleFlash.max;
      const mr = muzzleFlash.radius * (0.75 + 0.35 * p);
      const mg = lx.createRadialGradient(muzzleFlash.x, muzzleFlash.y, 6, muzzleFlash.x, muzzleFlash.y, mr);
      mg.addColorStop(0, `rgba(${muzzleFlash.rgb}, ${(0.95 * p).toFixed(2)})`);
      mg.addColorStop(0.45, `rgba(${muzzleFlash.rgb}, ${(0.48 * p).toFixed(2)})`);
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lx.fillStyle = mg;
      lx.beginPath();
      lx.arc(muzzleFlash.x, muzzleFlash.y, mr, 0, Math.PI * 2);
      lx.fill();
    }

    lx.restore(); // end visibility clip

    // 3. World point lights (flickering lamps, emergency beacons, fireballs, explosions, psi core, drone cones)
    lx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < lights.length; i++) {
      const L = lights[i];
      if (
        L.x + L.r < camX - 60 ||
        L.x - L.r > camX + viewW + 60 ||
        L.y + L.r < camY - 60 ||
        L.y - L.r > camY + viewH + 60
      ) {
        continue;
      }
      let inten = L.intensity ?? 1;
      if (L.flicker) {
        const f = Math.sin(time * (7 + L.seed * 5) + L.seed * 19) * Math.sin(time * 23 + L.seed * 7);
        inten *= f > 0.72 ? 0.38 : 0.86 + 0.14 * Math.sin(time * 3.2 + L.seed);
      } else if (L.pulse) {
        inten *= 0.65 + 0.35 * Math.sin(time * L.pulse + (L.seed || 0));
      }
      if (inten <= 0.02) continue;

      const g = lx.createRadialGradient(L.x, L.y, L.r * 0.06, L.x, L.y, L.r);
      g.addColorStop(0, `rgba(${L.rgb}, ${Math.min(1, inten).toFixed(2)})`);
      g.addColorStop(0.45, `rgba(${L.rgb}, ${Math.min(1, inten * 0.45).toFixed(2)})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lx.fillStyle = g;
      lx.beginPath();
      lx.arc(L.x, L.y, L.r, 0, Math.PI * 2);
      lx.fill();
    }

    lx.restore();

    // 4. Multiply lightmap onto the live rendered bunker scene!
    mainCtx.save();
    mainCtx.globalCompositeOperation = 'multiply';
    mainCtx.imageSmoothingEnabled = true;
    mainCtx.drawImage(lc, 0, 0, viewW, viewH);
    mainCtx.restore();

    // 5. Subtle additive volumetric flashlight dust cone (makes beam slice visibly through dusty air!)
    if (flashlightOn) {
      mainCtx.save();
      mainCtx.translate(-camX, -camY);
      mainCtx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        if (i === 0) mainCtx.moveTo(poly[i].x, poly[i].y);
        else mainCtx.lineTo(poly[i].x, poly[i].y);
      }
      mainCtx.closePath();
      mainCtx.clip();

      mainCtx.globalCompositeOperation = 'lighter';
      const bx = playerX + Math.cos(aimAngle) * 18;
      const by = playerY + Math.sin(aimAngle) * 18;
      const beamLen = 540;
      mainCtx.beginPath();
      mainCtx.moveTo(bx, by);
      mainCtx.arc(bx, by, beamLen, aimAngle - 0.38, aimAngle + 0.38);
      mainCtx.closePath();
      const fogG = mainCtx.createRadialGradient(bx, by, 10, bx, by, beamLen);
      fogG.addColorStop(0, 'rgba(215, 240, 245, 0.14)');
      fogG.addColorStop(0.45, 'rgba(165, 210, 224, 0.065)');
      fogG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      mainCtx.fillStyle = fogG;
      mainCtx.fill();
      mainCtx.restore();
    }

    return poly;
  }

  return { computeVisibility, render };
})();
