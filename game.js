'use strict';
/* Psy-Zone v2: Sector-04 — True 60 FPS 2.5D Alien Shooter / Darkwood Action Engine. */
(() => {
  const WEAPONS = {
    pistol: {
      id: 'pistol',
      slot: 1,
      name: 'ПМ-8 «Импульс»',
      icon: 'vendor/ui/items/pistol.png',
      dmg: 22,
      pellets: 1,
      spread: 0.032,
      cd: 0.21,
      mag: 12,
      reload: 1.0,
      inf: true,
      kb: 95,
      shake: 3.0,
      tracer: '#ffd28a',
      flashRgb: '255, 198, 115',
      flashR: 250,
      casing: true
    },
    shotgun: {
      id: 'shotgun',
      slot: 2,
      name: 'Дробовик «Грань»',
      icon: 'vendor/ui/items/scatter.png',
      dmg: 15,
      pellets: 8,
      spread: 0.21,
      cd: 0.62,
      mag: 6,
      reload: 1.45,
      inf: false,
      kb: 240,
      shake: 7.5,
      tracer: '#ffbe6b',
      flashRgb: '255, 175, 85',
      flashR: 370,
      casing: true
    },
    rifle: {
      id: 'rifle',
      slot: 3,
      name: 'Карабин «Вектор»',
      icon: 'vendor/ui/items/rifle.png',
      dmg: 19,
      pellets: 1,
      spread: 0.055,
      cd: 0.092,
      mag: 32,
      reload: 1.35,
      inf: false,
      kb: 85,
      shake: 3.4,
      tracer: '#ffe094',
      flashRgb: '255, 205, 118',
      flashR: 295,
      casing: true
    },
    arc: {
      id: 'arc',
      slot: 4,
      name: 'Дуговая «Искра»',
      icon: 'vendor/ui/items/plasma.png',
      dmg: 36,
      pellets: 1,
      spread: 0.025,
      cd: 0.25,
      mag: 16,
      reload: 1.45,
      inf: false,
      kb: 115,
      shake: 4.2,
      tracer: '#67f5ff',
      flashRgb: '105, 238, 255',
      flashR: 330,
      chain: 2,
      casing: false
    },
    plasma: {
      id: 'plasma',
      slot: 5,
      name: 'Плазмоган «Кварц»',
      icon: 'vendor/ui/items/quartz.png',
      dmg: 74,
      pellets: 1,
      spread: 0.015,
      cd: 0.42,
      mag: 10,
      reload: 1.55,
      inf: false,
      kb: 200,
      shake: 6.4,
      tracer: '#e879f9',
      flashRgb: '225, 118, 255',
      flashR: 360,
      splash: 92,
      casing: false
    }
  };
  const WEAPON_ORDER = ['pistol', 'shotgun', 'rifle', 'arc', 'plasma'];

  const ENEMY_SPECS = {
    stalker: { hp: 46, spd: 132, r: 17, w: 66, dmg: 12, range: 34, mech: false, score: 1 },
    warg: { hp: 54, spd: 178, r: 17, w: 74, dmg: 14, range: 36, mech: true, score: 1 },
    echo: { hp: 62, spd: 96, r: 17, w: 66, dmg: 13, range: 320, ranged: 'psi', mech: false, score: 2 },
    drone: { hp: 68, spd: 112, r: 18, w: 64, dmg: 10, range: 340, ranged: 'laser', mech: true, score: 2 },
    guard: { hp: 88, spd: 94, r: 18, w: 70, dmg: 11, range: 360, ranged: 'bullet', mech: false, score: 2 },
    boss: { hp: 540, spd: 72, r: 28, w: 112, dmg: 22, range: 420, ranged: 'boss', mech: true, score: 10 }
  };

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const radarCanvas = document.getElementById('radarCanvas');
  const rctx = radarCanvas.getContext('2d');

  // Assets store
  const IMG = {};
  let actorSheet = null;
  let actorMeta = null;
  let depotSheet = null;
  let depotMeta = null;

  // Offscreen world layers
  let floorCanvas = null;
  let decalCanvas = null;
  let decalCtx = null;

  // Live game state
  let G = null;
  let running = false;
  let started = false;
  let lastT = 0;

  // Input state
  const keys = new Set();
  const mouse = { x: 640, y: 360, down: false, worldX: 0, worldY: 0 };
  const touchMove = { active: false, id: null, dx: 0, dy: 0 };
  let touchFireDown = false;

  function loadImg(url) {
    return new Promise((res) => {
      if (!url) return res(null);
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = url;
    });
  }

  async function loadAllAssets() {
    const v2 = globalThis.V2Assets || {};
    const p25 = globalThis.ZoneProps25D || {};
    const vfx = globalThis.ZoneVfxTextures || {};
    actorMeta = globalThis.ZoneActorAtlasData || null;
    depotMeta = globalThis.DepotProps || null;

    const entries = [
      ...Object.entries(v2).map(([k, v]) => [k, v.url]),
      ...Object.entries(p25).map(([k, v]) => [k, v.url]),
      ...Object.entries(vfx).map(([k, v]) => ['vfx_' + k, v]),
      ['objective_arrow', 'vendor/overhead/objective-arrow.webp'],
      ['energy_ring', 'vendor/overhead/energy-ring.webp'],
      ['reticle', 'vendor/ui/icons/focus.png'],
      ['__actors', actorMeta?.url],
      ['__depot', depotMeta?.image]
    ];

    const loaded = await Promise.all(entries.map(([, u]) => loadImg(u)));
    entries.forEach(([k], i) => {
      if (k === '__actors') actorSheet = loaded[i];
      else if (k === '__depot') depotSheet = loaded[i];
      else IMG[k] = loaded[i];
    });
  }

  // Bake seamless floor tiles, ambient wall AO shadows, industrial stencils & breach craters once per run
  function bakeWorldFloor(map) {
    const T = map.TILE;
    floorCanvas = document.createElement('canvas');
    floorCanvas.width = map.WORLD_W;
    floorCanvas.height = map.WORLD_H;
    const fx = floorCanvas.getContext('2d');

    fx.fillStyle = '#090d11';
    fx.fillRect(0, 0, map.WORLD_W, map.WORLD_H);

    const conc = IMG.floor_concrete;
    const steel = IMG.floor_steel;

    // 1. Tile clean concrete sub-patches & steel grates (NEVER mirror concrete so zero butterfly seams occur!)
    const cleanPatches = [
      [24, 146, 92, 92],
      [142, 68, 92, 92],
      [26, 62, 92, 92],
      [138, 18, 92, 92]
    ];
    for (let r = 0; r < map.ROWS; r++) {
      for (let c = 0; c < map.COLS; c++) {
        const cell = map.grid[r][c];
        if (cell === 1) continue;
        const tex = cell === 2 && steel ? steel : conc;
        const px = c * T,
          py = r * T;
        const h = ((c * 73856093) ^ (r * 19349663) ^ ((c + r) * 83492791)) >>> 0;
        if (tex) {
          fx.save();
          fx.translate(px + T * 0.5, py + T * 0.5);
          fx.rotate(((h & 3) * Math.PI) / 2);
          if (cell === 2) {
            const sx = ((h >> 3) & 1) * 128;
            const sy = ((h >> 4) & 1) * 128;
            fx.drawImage(tex, sx, sy, 128, 128, -T * 0.5, -T * 0.5, T, T);
          } else {
            const [sx, sy, sw, sh] = cleanPatches[(h >> 3) & 3];
            fx.drawImage(tex, sx, sy, sw, sh, -T * 0.5, -T * 0.5, T, T);
          }
          fx.restore();
        } else {
          fx.fillStyle = cell === 2 ? '#2b3238' : '#32363a';
          fx.fillRect(px, py, T, T);
        }
        const v = h & 255;
        if (v < 64) {
          fx.fillStyle = `rgba(0,0,0,${(0.04 + (v / 64) * 0.06).toFixed(2)})`;
          fx.fillRect(px, py, T, T);
        } else if (v > 210) {
          fx.fillStyle = 'rgba(220,210,185,0.03)';
          fx.fillRect(px, py, T, T);
        }
      }
    }

    // 1b. World-scale organic moisture/grime macro-pass so large floors feel genuinely hand-weathered
    for (let i = 0; i < 26; i++) {
      const mh = ((i + 1) * 2654435761) >>> 0;
      const gx = (mh % map.WORLD_W);
      const gy = ((mh >>> 12) % map.WORLD_H);
      const gr = 140 + (mh % 160);
      const g = fx.createRadialGradient(gx, gy, 10, gx, gy, gr);
      g.addColorStop(0, i % 3 === 0 ? 'rgba(18, 26, 28, 0.22)' : 'rgba(10, 12, 14, 0.20)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      fx.fillStyle = g;
      fx.beginPath();
      fx.arc(gx, gy, gr, 0, Math.PI * 2);
      fx.fill();
    }

    // 2. Baked dark contact Ambient Occlusion along every adjacent bunker wall edge
    for (let r = 0; r < map.ROWS; r++) {
      for (let c = 0; c < map.COLS; c++) {
        if (map.grid[r][c] === 1) continue;
        const x = c * T,
          y = r * T;
        if (SectorMap.isWallTile(map.grid, c, r - 1)) {
          const g = fx.createLinearGradient(0, y, 0, y + 26);
          g.addColorStop(0, 'rgba(0,0,0,0.68)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y, T, 26);
        }
        if (SectorMap.isWallTile(map.grid, c, r + 1)) {
          const g = fx.createLinearGradient(0, y + T, 0, y + T - 18);
          g.addColorStop(0, 'rgba(0,0,0,0.52)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y + T - 18, T, 18);
        }
        if (SectorMap.isWallTile(map.grid, c - 1, r)) {
          const g = fx.createLinearGradient(x, 0, x + 22, 0);
          g.addColorStop(0, 'rgba(0,0,0,0.58)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y, 22, T);
        }
        if (SectorMap.isWallTile(map.grid, c + 1, r)) {
          const g = fx.createLinearGradient(x + T, 0, x + T - 20, 0);
          g.addColorStop(0, 'rgba(0,0,0,0.54)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x + T - 20, y, 20, T);
        }
      }
    }

    // 3. Subtle weathered stenciled markings only in clear entryways (never colliding with boss/combat center!)
    fx.save();
    fx.font = '800 28px Oswald, Impact, sans-serif';
    fx.textAlign = 'center';
    fx.fillStyle = 'rgba(214, 182, 108, 0.14)';
    fx.fillText('ШЛЮЗ 04', 6 * T, 26.6 * T);
    fx.fillText('СКЛАД В', 7 * T, 8.8 * T);
    fx.fillText('ГЕНЕРАТОР', 21 * T, 7.6 * T);

    // Painted hazard stripes flanking the East Blast Door
    const drawHazard = (hx, hy, hw, hh) => {
      fx.save();
      fx.beginPath();
      fx.rect(hx, hy, hw, hh);
      fx.clip();
      fx.fillStyle = 'rgba(214, 158, 42, 0.42)';
      fx.fillRect(hx, hy, hw, hh);
      fx.fillStyle = 'rgba(14, 16, 18, 0.62)';
      for (let i = -hh; i < hw + hh; i += 18) {
        fx.beginPath();
        fx.moveTo(hx + i, hy);
        fx.lineTo(hx + i + 9, hy);
        fx.lineTo(hx + i - hh + 9, hy + hh);
        fx.lineTo(hx + i - hh, hy + hh);
        fx.closePath();
        fx.fill();
      }
      fx.restore();
    };
    drawHazard(27.25 * T, 15 * T, 14, 2 * T);
    drawHazard(29.02 * T, 15 * T, 14, 2 * T);
    drawHazard(19 * T, 9.7 * T, 4 * T, 12);
    fx.restore();

    // 4. Bake jagged dark mutant breach craters onto floor
    if (IMG.breach_hole) {
      for (const br of map.breaches) {
        const sz = 92;
        fx.drawImage(IMG.breach_hole, br.x - sz / 2, br.y - sz / 2, sz, sz);
      }
    }

    // Persistent gore / spent brass casings / blast craters / slain bodies layer
    decalCanvas = document.createElement('canvas');
    decalCanvas.width = map.WORLD_W;
    decalCanvas.height = map.WORLD_H;
    decalCtx = decalCanvas.getContext('2d');
  }

  function newGameState() {
    const map = SectorMap.create();
    bakeWorldFloor(map);

    const explored = Array.from({ length: map.ROWS }, () => new Uint8Array(map.COLS));

    const player = {
      x: map.playerSpawn.x,
      y: map.playerSpawn.y,
      vx: 0,
      vy: 0,
      angle: -Math.PI * 0.42,
      r: 16,
      hp: 100,
      maxHp: 100,
      armor: 50,
      maxArmor: 50,
      psi: 100,
      maxPsi: 100,
      psiPow: 1.0,
      weapon: 'pistol',
      owned: { pistol: true, shotgun: false, rifle: false, arc: false, plasma: false },
      mag: { pistol: 12, shotgun: 6, rifle: 32, arc: 16, plasma: 10 },
      reserve: { pistol: 999, shotgun: 24, rifle: 128, arc: 48, plasma: 24 },
      fireCD: 0,
      reloadT: 0,
      reloadMax: 0,
      grenades: 3,
      hasPsi: true,
      psiCD: 0,
      dashCD: 0,
      dashT: 0,
      dashDx: 0,
      dashDy: 0,
      invT: 0,
      torch: true,
      kick: 0,
      shootAnimT: 0,
      psiAnimT: 0,
      phase: 0
    };

    const enemies = map.initialSpawns.map((sp, i) => makeEnemy(sp.kind, sp.x, sp.y, i + 1));

    const g = {
      map,
      explored,
      player,
      enemies,
      nextEid: enemies.length + 10,
      projectiles: [],
      grenades: [],
      tracers: [],
      arcs: [],
      explosions: [],
      sparks: [],
      casings: [],
      dying: [],
      floats: [],
      dust: Array.from({ length: 85 }, () => ({
        x: Math.random() * map.WORLD_W,
        y: Math.random() * map.WORLD_H,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        sz: 1.2 + Math.random() * 1.8,
        a: 0.25 + Math.random() * 0.4
      })),
      camX: Math.max(0, Math.min(map.WORLD_W - (canvas.clientWidth || window.innerWidth), player.x - (canvas.clientWidth || window.innerWidth) * 0.5)),
      camY: Math.max(0, Math.min(map.WORLD_H - (canvas.clientHeight || window.innerHeight), player.y - (canvas.clientHeight || window.innerHeight) * 0.5)),
      shake: 0,
      hurtFlash: 0,
      muzzleFlash: { life: 0, max: 0.08, x: 0, y: 0, radius: 280, rgb: '255, 200, 120' },
      powerOn: false,
      bossDead: false,
      victory: false,
      dead: false,
      time: 0,
      kills: 0,
      shotsFired: 0,
      shotsHit: 0,
      shellsBaked: 0,
      radioText: '',
      radioTimer: 0,
      zoneTriggers: { west: false, hall: false, east: false, vault: false }
    };

    showRadio('Питание отключено — запусти генератор на севере.', 5.5);
    return g;
  }

  function makeEnemy(kind, x, y, id, alerted = false) {
    const sp = ENEMY_SPECS[kind] || ENEMY_SPECS.stalker;
    return {
      id,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: sp.hp,
      maxHp: sp.hp,
      spd: sp.spd,
      r: sp.r,
      w: sp.w,
      dmg: sp.dmg,
      range: sp.range,
      ranged: sp.ranged || null,
      mech: sp.mech,
      angle: Math.random() * Math.PI * 2,
      phase: Math.random(),
      alerted,
      attackCD: 0.5 + Math.random() * 0.8,
      lungeT: 0,
      flashT: 0,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      hitAt: -10
    };
  }

  function showRadio(text, dur = 4.6) {
    if (!G) return;
    // Strip redundant speaker prefix & prevent awkward single-word orphan wrap on last line
    const clean = text
      .replace(/^НУЛЬ:\s*/i, '')
      .replace(/\s+(\S+)$/, '\u00A0$1')
      .replace(/(^|\s)(в|на|к|с|у|о|и|за|из|от|до|по)\s+/gi, '$1$2\u00A0');
    G.radioText = clean;
    G.radioTimer = dur;
    const el = document.getElementById('radioLine');
    const txt = document.getElementById('radioText');
    if (txt) txt.textContent = clean;
    else el.textContent = clean;
    el.hidden = false;
    const mp = document.getElementById('missionPill');
    if (mp) mp.classList.add('hide-mobile');
  }

  function addFloat(x, y, text, color = '#fff2c2', size = 14) {
    G.floats.push({ x, y, text, color, size, life: 0.95, max: 0.95 });
  }

  function addSparks(x, y, color, count, speed, baseAngle = null, spread = Math.PI * 2) {
    for (let i = 0; i < count; i++) {
      const a = baseAngle === null ? Math.random() * Math.PI * 2 : baseAngle + (Math.random() - 0.5) * spread;
      const spd = speed * (0.4 + Math.random() * 0.9);
      G.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        life: 0.16 + Math.random() * 0.22,
        max: 0.38,
        sz: 2 + Math.random() * 2.2
      });
    }
  }

  function bakeSplatter(x, y, kind, big = false) {
    if (!decalCtx) return;
    const tex =
      kind === 'echo'
        ? IMG.vfx_psisplat
        : kind === 'mech'
          ? IMG.vfx_scorch
          : IMG.vfx_blood;
    const sz = (big ? 78 : 42) * (0.82 + Math.random() * 0.36);
    decalCtx.save();
    decalCtx.translate(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14);
    decalCtx.rotate(Math.random() * Math.PI * 2);
    decalCtx.globalAlpha = big ? 0.88 : 0.72;
    if (tex) {
      decalCtx.drawImage(tex, -sz / 2, -sz / 2, sz, sz);
    } else {
      decalCtx.fillStyle = kind === 'echo' ? 'rgba(130,52,210,0.6)' : kind === 'mech' ? 'rgba(20,18,16,0.65)' : 'rgba(128,18,16,0.7)';
      decalCtx.beginPath();
      decalCtx.arc(0, 0, sz * 0.35, 0, Math.PI * 2);
      decalCtx.fill();
    }
    decalCtx.restore();
  }

  function bakeScorch(x, y, r) {
    if (!decalCtx) return;
    const sz = r * 1.45;
    decalCtx.save();
    decalCtx.translate(x, y);
    decalCtx.rotate(Math.random() * Math.PI * 2);
    decalCtx.globalAlpha = 0.76;
    if (IMG.vfx_scorch) {
      decalCtx.drawImage(IMG.vfx_scorch, -sz / 2, -sz / 2, sz, sz);
    } else {
      const g = decalCtx.createRadialGradient(0, 0, 4, 0, 0, sz * 0.5);
      g.addColorStop(0, 'rgba(12,10,9,0.82)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      decalCtx.fillStyle = g;
      decalCtx.beginPath();
      decalCtx.arc(0, 0, sz * 0.5, 0, Math.PI * 2);
      decalCtx.fill();
    }
    decalCtx.restore();
  }

  function bakeCasing(c) {
    if (!decalCtx) return;
    decalCtx.save();
    decalCtx.translate(c.x, c.y);
    decalCtx.rotate(c.rot);
    decalCtx.fillStyle = '#c9a145';
    decalCtx.fillRect(-3.2, -1.2, 6.4, 2.4);
    decalCtx.fillStyle = '#f5da88';
    decalCtx.fillRect(-2.4, -1.0, 3.6, 1.0);
    decalCtx.restore();
    G.shellsBaked++;
  }

  function bakeCorpse(d) {
    if (!decalCtx) return;
    decalCtx.save();
    decalCtx.translate(d.x, d.y);
    decalCtx.globalAlpha = 0.80;
    decalCtx.filter = 'brightness(0.55) saturate(0.75)';
    drawActorSprite(decalCtx, d.kind, d.phase, d.angle, d.w, 0);
    decalCtx.filter = 'none';
    decalCtx.restore();
  }

  function spawnCasing(x, y, aimAngle) {
    const eject = aimAngle + Math.PI * 0.52 + (Math.random() - 0.5) * 0.45;
    const spd = 75 + Math.random() * 85;
    G.casings.push({
      x,
      y,
      vx: Math.cos(eject) * spd,
      vy: Math.sin(eject) * spd,
      z: 14,
      vz: 65 + Math.random() * 45,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 24,
      bounces: 0
    });
    AudioFX.casing();
  }

  function getMuzzlePos() {
    const p = G.player;
    const reach = 30;
    const side = 7;
    return {
      x: p.x + Math.cos(p.angle) * reach - Math.sin(p.angle) * side,
      y: p.y + Math.sin(p.angle) * reach + Math.cos(p.angle) * side
    };
  }

  function alertNearby(x, y, radius) {
    for (const e of G.enemies) {
      if (e.hp > 0 && !e.alerted && Math.hypot(e.x - x, e.y - y) < radius) {
        if (e.kind === 'boss' && !G.zoneTriggers.vault && !SectorMap.hasLOS(G.map, x, y, e.x, e.y)) {
          continue;
        }
        e.alerted = true;
      }
    }
  }

  function triggerExplosion(x, y, radius, dmg, color = '255, 138, 52') {
    AudioFX.explosion(radius > 140 ? 1.25 : 0.95);
    G.shake = Math.min(18, Math.max(G.shake, radius > 140 ? 15 : 10));
    bakeScorch(x, y, radius);
    G.explosions.push({
      x,
      y,
      r: radius,
      life: 0.42,
      max: 0.42,
      rot: Math.random() * Math.PI * 2,
      alt: Math.random() < 0.5,
      rgb: color
    });
    addSparks(x, y, '#ffcc66', 26, 260);

    // Damage enemies
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist < radius + e.r) {
        const falloff = 1 - (dist / (radius + e.r)) * 0.55;
        const a = Math.atan2(e.y - y, e.x - x);
        damageEnemy(e, dmg * falloff, a, 280 * falloff, true);
      }
    }

    // Chain-detonate nearby explosive barrels!
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      if (Math.hypot(b.x - x, b.y - y) < radius * 0.95) {
        b.hp = 0;
        setTimeout(() => {
          if (G && !G.dead) triggerExplosion(b.x, b.y, 155, 145);
        }, 90);
      }
    }

    // Shatter nearby crates
    for (const cr of G.map.crates) {
      if (cr.hp <= 0) continue;
      if (Math.hypot(cr.x - x, cr.y - y) < radius) {
        damageCrate(cr, 999);
      }
    }

    // Self-damage if too close
    const pd = Math.hypot(G.player.x - x, G.player.y - y);
    if (pd < radius * 0.72) {
      damagePlayer(Math.round(28 * (1 - pd / (radius * 0.72))));
    }
    alertNearby(x, y, 760);
  }

  function damageCrate(cr, amount) {
    if (cr.hp <= 0) return;
    cr.hp -= amount;
    addSparks(cr.x, cr.y, '#c9a063', 8, 120);
    if (cr.hp <= 0) {
      AudioFX.hit(false);
      bakeScorch(cr.x, cr.y, 26);
      SectorMap.rebuildOccluderSegments(G.map);
      const label =
        cr.drop === 'hp' ? '+35 КОРПУС' : cr.drop === 'grenade' ? '+1 ГРАНАТА' : '+ПАТРОНЫ';
      G.map.pickups.push({
        id: 'drop_' + cr.id + '_' + Math.random().toString(36).slice(2, 5),
        kind: cr.drop,
        label,
        x: cr.x,
        y: cr.y
      });
    }
  }

  function damageEnemy(e, dmg, knockAngle, knockForce, isExplosion = false) {
    if (e.hp <= 0) return;
    e.hp -= dmg;
    e.alerted = true;
    e.flashT = 0.075;
    e.hitAt = G.time;
    const kbMult = e.kind === 'boss' ? 0.16 : 1.0;
    e.vx += Math.cos(knockAngle) * knockForce * kbMult;
    e.vy += Math.sin(knockAngle) * knockForce * kbMult;

    bakeSplatter(e.x, e.y, e.kind === 'echo' ? 'echo' : e.mech ? 'mech' : 'blood', false);
    addSparks(e.x, e.y, e.mech ? '#ffcf70' : e.kind === 'echo' ? '#d884ff' : '#d9382c', 6, 155, knockAngle, 1.3);
    if (!isExplosion) AudioFX.hit(e.mech);

    if (e.hp <= 0) {
      G.kills++;
      AudioFX.kill(e.kind === 'boss');
      bakeSplatter(e.x, e.y, e.kind === 'echo' ? 'echo' : e.mech ? 'mech' : 'blood', true);
      G.dying.push({
        kind: e.kind,
        x: e.x,
        y: e.y,
        vx: Math.cos(knockAngle) * (e.kind === 'boss' ? 85 : 190),
        vy: Math.sin(knockAngle) * (e.kind === 'boss' ? 85 : 190),
        angle: e.angle,
        phase: e.phase,
        w: e.w,
        life: 0.45
      });
      if (e.kind === 'boss') {
        G.bossDead = true;
        triggerExplosion(e.x, e.y, 185, 90, '255, 115, 45');
        showRadio('НУЛЬ: Джаггернаут уничтожен! Подойди к Пси-Ядру [E] и заверши зачистку.', 6.0);
        updateMissionText();
      } else if (Math.random() < 0.24) {
        const dropKind = Math.random() < 0.45 ? 'ammo' : Math.random() < 0.78 ? 'hp' : 'armor';
        G.map.pickups.push({
          id: 'edrop_' + e.id,
          kind: dropKind,
          label: dropKind === 'hp' ? '+25 КОРПУС' : dropKind === 'armor' ? '+20 БРОНЯ' : '+ПАТРОНЫ',
          x: e.x,
          y: e.y
        });
      }
    }
  }

  function damagePlayer(amount) {
    const p = G.player;
    if (p.invT > 0 || G.dead || G.victory) return;
    let rem = amount;
    if (p.armor > 0) {
      const absorb = Math.min(p.armor, Math.ceil(rem * 0.55));
      p.armor -= absorb;
      rem -= absorb;
    }
    p.hp = Math.max(0, p.hp - rem);
    p.invT = 0.26;
    G.hurtFlash = 0.45;
    G.shake = Math.min(14, Math.max(G.shake, 7));
    AudioFX.hurt();
    bakeSplatter(p.x, p.y, 'blood', false);
    if (p.hp <= 0) {
      G.dead = true;
      showEndOverlay(false);
    }
  }

  function startReload() {
    const p = G.player;
    const w = WEAPONS[p.weapon];
    if (p.reloadT > 0 || p.mag[w.id] >= w.mag) return;
    if (!w.inf && p.reserve[w.id] <= 0) return;
    p.reloadT = w.reload;
    p.reloadMax = w.reload;
    AudioFX.reload();
  }

  function fireWeapon() {
    const p = G.player;
    const w = WEAPONS[p.weapon];
    if (p.fireCD > 0 || p.reloadT > 0 || G.dead || G.victory) return;
    if (p.mag[w.id] <= 0) {
      startReload();
      return;
    }

    p.mag[w.id]--;
    p.fireCD = w.cd;
    p.kick = 1.0;
    p.shootAnimT = 0.22;
    G.shake = Math.min(14, Math.max(G.shake, w.shake));
    AudioFX.shoot(w.id);

    const mz = getMuzzlePos();
    // Ensure muzzle isn't poking inside a wall
    const origin = SectorMap.hasLOS(G.map, p.x, p.y, mz.x, mz.y) ? mz : { x: p.x, y: p.y };

    G.muzzleFlash = {
      life: 0.085,
      max: 0.085,
      x: origin.x,
      y: origin.y,
      radius: w.flashR,
      rgb: w.flashRgb
    };

    if (w.casing) spawnCasing(origin.x, origin.y, p.angle);
    alertNearby(p.x, p.y, 580);

    const maxRange = w.id === 'shotgun' ? 340 : w.id === 'pistol' ? 480 : 580;
    for (let i = 0; i < w.pellets; i++) {
      G.shotsFired++;
      const a = p.angle + (Math.random() - 0.5) * w.spread * 2;
      const dx = Math.cos(a),
        dy = Math.sin(a);
      const wallHit = SectorMap.raycast(G.map, origin.x, origin.y, dx, dy, maxRange);
      let bestDist = wallHit.dist;
      let hitTarget = null;
      let hitType = wallHit.hit ? 'wall' : 'none';

      // Test barrels
      for (const b of G.map.barrels) {
        if (b.hp <= 0) continue;
        const vx = b.x - origin.x,
          vy = b.y - origin.y;
        const along = vx * dx + vy * dy;
        const perp = Math.abs(vx * dy - vy * dx);
        if (along > 0 && along < bestDist && perp < 19) {
          bestDist = along;
          hitTarget = b;
          hitType = 'barrel';
        }
      }

      // Test destructible crates
      for (const cr of G.map.crates) {
        if (cr.hp <= 0) continue;
        const vx = cr.x - origin.x,
          vy = cr.y - origin.y;
        const along = vx * dx + vy * dy;
        const perp = Math.abs(vx * dy - vy * dx);
        if (along > 0 && along < bestDist && perp < 21) {
          bestDist = along;
          hitTarget = cr;
          hitType = 'crate';
        }
      }

      // Test enemies
      for (const e of G.enemies) {
        if (e.hp <= 0) continue;
        const vx = e.x - origin.x,
          vy = e.y - origin.y;
        const along = vx * dx + vy * dy;
        const perp = Math.abs(vx * dy - vy * dx);
        if (along > 0 && along < bestDist && perp < e.r + 5) {
          bestDist = along;
          hitTarget = e;
          hitType = 'enemy';
        }
      }

      const ex = origin.x + dx * bestDist;
      const ey = origin.y + dy * bestDist;

      G.tracers.push({
        x1: origin.x,
        y1: origin.y,
        x2: ex,
        y2: ey,
        color: w.tracer,
        width: w.id === 'plasma' ? 5.2 : w.id === 'arc' ? 3.8 : w.id === 'shotgun' ? 2.6 : 2.8,
        life: w.id === 'plasma' ? 0.16 : 0.095,
        max: w.id === 'plasma' ? 0.16 : 0.095,
        electric: w.id === 'arc',
        shotgun: w.id === 'shotgun'
      });

      if (hitType === 'enemy' && hitTarget) {
        G.shotsHit++;
        damageEnemy(hitTarget, w.dmg, a, w.kb);
        // Arc lightning chain jump (strictly along clear LOS so lightning NEVER slices through pillars!)
        if (w.chain) {
          const near = G.enemies
            .filter(
              (o) =>
                o !== hitTarget &&
                o.hp > 0 &&
                Math.hypot(o.x - hitTarget.x, o.y - hitTarget.y) < 190 &&
                SectorMap.hasLOS(G.map, hitTarget.x, hitTarget.y, o.x, o.y)
            )
            .slice(0, w.chain);
          for (const o of near) {
            G.arcs.push({ x1: hitTarget.x, y1: hitTarget.y, x2: o.x, y2: o.y, life: 0.18, max: 0.18, color: '#67f5ff' });
            damageEnemy(o, w.dmg * 0.65, Math.atan2(o.y - hitTarget.y, o.x - hitTarget.x), 80);
          }
        }
        if (w.splash) {
          triggerExplosion(ex, ey, w.splash, 45, '215, 92, 255');
        }
      } else if (hitType === 'barrel' && hitTarget) {
        G.shotsHit++;
        hitTarget.hp -= w.dmg;
        addSparks(ex, ey, '#ffae42', 8, 160, a + Math.PI, 1.4);
        if (hitTarget.hp <= 0) {
          triggerExplosion(hitTarget.x, hitTarget.y, 165, 165);
        }
      } else if (hitType === 'crate' && hitTarget) {
        G.shotsHit++;
        damageCrate(hitTarget, w.dmg);
      } else if (hitType === 'wall') {
        addSparks(ex, ey, w.id === 'arc' ? '#67f5ff' : w.id === 'plasma' ? '#e879f9' : '#ffd28a', 5, 140, a + Math.PI, 1.3);
        if (w.splash) triggerExplosion(ex, ey, w.splash * 0.85, 38, '215, 92, 255');
      }
    }

    if (p.mag[w.id] <= 0) startReload();
  }

  function castPsiShock() {
    const p = G.player;
    if (!p.hasPsi || p.psiCD > 0 || p.psi < 30 || G.dead || G.victory) return;
    p.psi = Math.max(0, p.psi - 30);
    p.psiCD = 4.2;
    p.psiAnimT = 0.45;
    AudioFX.psiShock();
    G.shake = 10;
    G.muzzleFlash = { life: 0.18, max: 0.18, x: p.x, y: p.y, radius: 420, rgb: '120, 225, 255' };

    const rad = 240;
    G.explosions.push({ x: p.x, y: p.y, r: 145, life: 0.34, max: 0.34, rot: 0, psi: true, rgb: '100, 235, 255' });
    const mz = getMuzzlePos();
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < rad && SectorMap.hasLOS(G.map, p.x, p.y, e.x, e.y)) {
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        G.arcs.push({ x1: mz.x, y1: mz.y, x2: e.x, y2: e.y, life: 0.24, max: 0.24, color: '#7af5ff' });
        damageEnemy(e, (e.mech ? 95 : 64) * (p.psiPow || 1), a, 320);
      }
    }
  }

  function throwGrenade() {
    const p = G.player;
    if (p.grenades <= 0 || G.dead || G.victory) return;
    p.grenades--;
    const dist = Math.min(340, Math.max(110, Math.hypot(mouse.worldX - p.x, mouse.worldY - p.y)));
    G.grenades.push({
      x: p.x,
      y: p.y,
      vx: Math.cos(p.angle) * (dist * 1.45),
      vy: Math.sin(p.angle) * (dist * 1.45),
      z: 18,
      vz: 145,
      fuse: 1.05
    });
  }

  function triggerDash() {
    const p = G.player;
    if (p.dashCD > 0 || G.dead || G.victory) return;
    let dx = 0,
      dy = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
    if (touchMove.active && Math.hypot(touchMove.dx, touchMove.dy) > 0.15) {
      dx = touchMove.dx;
      dy = touchMove.dy;
    }
    const len = Math.hypot(dx, dy);
    if (len < 0.05) {
      dx = Math.cos(p.angle);
      dy = Math.sin(p.angle);
    } else {
      dx /= len;
      dy /= len;
    }
    p.dashDx = dx;
    p.dashDy = dy;
    p.dashT = 0.18;
    p.dashCD = 1.65;
    p.invT = Math.max(p.invT, 0.24);
    addSparks(p.x, p.y, '#7df9ff', 10, 120);
  }

  function getNearbyTerminal() {
    const p = G.player;
    for (const tm of G.map.terminals) {
      if (tm.activated) continue;
      if (Math.hypot(p.x - tm.x, p.y - tm.y) < 88) return tm;
    }
    return null;
  }

  function tryInteract() {
    const tm = getNearbyTerminal();
    if (!tm) return;
    if (tm.id === 'generator') {
      tm.activated = true;
      G.powerOn = true;
      AudioFX.generator();
      AudioFX.door();
      G.shake = 11;
      for (const d of G.map.doors) d.locked = false;
      const bcn = G.map.lamps.find((l) => l.id === 'door_beacon');
      if (bcn) {
        bcn.rgb = '74, 240, 168';
        bcn.pulse = 1.8;
      }
      // Unleash fierce Alien Shooter counter-swarm from Central Hall breaches!
      wakeBreach('b_hall1', 6);
      wakeBreach('b_hall2', 6);
      showRadio('Питание подано, шлюз открыт — берегись прорыва мутантов!', 5.5);
      updateMissionText();
    } else if (tm.id === 'psicore') {
      if (tm.requiresBossDead && !G.bossDead) {
        showRadio('Сначала уничтожь Джаггернаута — он блокирует ядро!', 3.6);
        return;
      }
      tm.activated = true;
      G.victory = true;
      AudioFX.psiShock();
      showEndOverlay(true);
    }
  }

  function wakeBreach(id, count) {
    const br = G.map.breaches.find((b) => b.id === id);
    if (!br) return;
    br.active = true;
    br.spawnLeft += count;
    br.timer = 0.2;
  }

  function checkZoneTriggers() {
    const p = G.player;
    const T = G.map.TILE;
    if (!G.zoneTriggers.west && p.x < 13 * T && p.y < 12 * T) {
      G.zoneTriggers.west = true;
      wakeBreach('b_west', 5);
      showRadio('Пролом в стене склада! Забери дробовик и сдержи стаю.', 4.5);
    }
    if (!G.zoneTriggers.hall && p.x > 14.5 * T && p.x < 27 * T && p.y > 12 * T) {
      G.zoneTriggers.hall = true;
      wakeBreach('b_hall1', 4);
      showRadio('Восточный шлюз обесточен — запусти генератор на севере.', 5.0);
    }
    if (!G.zoneTriggers.east && p.x > 29.2 * T && p.y < 18 * T) {
      G.zoneTriggers.east = true;
      wakeBreach('b_east', 6);
      showRadio('Восточный коридор! Рядом зафиксирован имплант «Разряд».', 5.0);
    }
    if (!G.zoneTriggers.vault && p.x > 29 * T && p.y > 19.5 * T) {
      G.zoneTriggers.vault = true;
      wakeBreach('b_vault', 5);
      showRadio('Уничтожь Джаггернаута — он блокирует Пси\u2011Ядро!', 5.5);
      updateMissionText();
    }
  }

  function updateMissionText() {
    const el = document.getElementById('missionText');
    if (!G.powerOn) el.textContent = 'Цель: северный генератор';
    else if (!G.bossDead) el.textContent = 'Босс: Пси-Ядро';
    else el.textContent = 'Активируй Пси-Ядро [E]';
  }

  function getActiveObjectivePos() {
    if (!G.powerOn) return G.map.terminals[0];
    const boss = G.enemies.find((e) => e.kind === 'boss' && e.hp > 0);
    if (boss) return boss;
    return G.map.terminals[1];
  }

  function update(dt) {
    G.time += dt;
    const p = G.player;

    // Smooth Psi-Charge regeneration over time
    if (p.psi < p.maxPsi) p.psi = Math.min(p.maxPsi, p.psi + dt * 9.5);
    if (G.radioTimer > 0) {
      G.radioTimer -= dt;
      if (G.radioTimer <= 0) {
        document.getElementById('radioLine').hidden = true;
        const mp = document.getElementById('missionPill');
        if (mp) mp.classList.remove('hide-mobile');
      }
    }

    // Slide unlocked blast doors open smoothly
    let doorChanged = false;
    for (const d of G.map.doors) {
      if (!d.locked && d.openFrac < 1) {
        const prev = d.openFrac;
        d.openFrac = Math.min(1, d.openFrac + dt * 0.95);
        if ((prev <= 0.75 && d.openFrac > 0.75) || d.openFrac >= 1) doorChanged = true;
      }
    }
    if (doorChanged) SectorMap.rebuildOccluderSegments(G.map);

    if (!started || G.dead || G.victory) {
      // Still animate subtle dust & camera idle breathe on title screen
      updateDust(dt);
      return;
    }

    // Timers
    p.fireCD = Math.max(0, p.fireCD - dt);
    p.psiCD = Math.max(0, p.psiCD - dt);
    p.dashCD = Math.max(0, p.dashCD - dt);
    p.invT = Math.max(0, p.invT - dt);
    p.kick = Math.max(0, p.kick - dt * 8);
    p.shootAnimT = Math.max(0, p.shootAnimT - dt);
    p.psiAnimT = Math.max(0, p.psiAnimT - dt);
    G.shake = Math.max(0, G.shake - dt * 28);
    G.hurtFlash = Math.max(0, G.hurtFlash - dt * 1.6);
    if (G.muzzleFlash.life > 0) G.muzzleFlash.life = Math.max(0, G.muzzleFlash.life - dt);

    if (p.reloadT > 0) {
      p.reloadT -= dt;
      if (p.reloadT <= 0) {
        const w = WEAPONS[p.weapon];
        if (w.inf) {
          p.mag[w.id] = w.mag;
        } else {
          const need = w.mag - p.mag[w.id];
          const take = Math.min(need, p.reserve[w.id]);
          p.mag[w.id] += take;
          p.reserve[w.id] -= take;
        }
      }
    }

    // Player WASD / Touch movement
    let mx = 0,
      my = 0;
    if (p.dashT > 0) {
      p.dashT -= dt;
      mx = p.dashDx * 540;
      my = p.dashDy * 540;
    } else {
      if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
      if (touchMove.active) {
        mx += touchMove.dx;
        my += touchMove.dy;
      }
      const mlen = Math.hypot(mx, my);
      if (mlen > 0.05) {
        const spd = 228;
        mx = (mx / mlen) * spd * Math.min(1, mlen);
        my = (my / mlen) * spd * Math.min(1, mlen);
        p.phase = (p.phase + (Math.hypot(mx, my) * dt) / 62) % 1;
        AudioFX.step();
      }
    }

    const moved = SectorMap.resolveCircle(G.map, p.x + mx * dt, p.y + my * dt, p.r);
    p.x = moved.x;
    p.y = moved.y;
    // Soft collision against intact explosive barrels so hero's weapon never clips inside a barrel!
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      const bdx = p.x - b.x,
        bdy = p.y - b.y;
      const bd = Math.hypot(bdx, bdy);
      const minD = p.r + 20;
      if (bd > 0.01 && bd < minD) {
        p.x = b.x + (bdx / bd) * minD;
        p.y = b.y + (bdy / bd) * minD;
      }
    }

    // Update world mouse aim (or auto-aim nearest visible enemy on touch fire)
    mouse.worldX = mouse.x + G.camX;
    mouse.worldY = mouse.y + G.camY;
    if (touchMove.active || touchFireDown) {
      let best = null,
        bd = 440;
      for (const e of G.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bd && SectorMap.hasLOS(G.map, p.x, p.y, e.x, e.y)) {
          bd = d;
          best = e;
        }
      }
      if (best) p.angle = Math.atan2(best.y - p.y, best.x - p.x);
      else if (Math.hypot(mx, my) > 20) p.angle = Math.atan2(my, mx);
    } else {
      p.angle = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);
    }

    // Continuous LMB hold-to-fire
    if (mouse.down || touchFireDown) fireWeapon();

    // Mark explored radar tiles around player
    const pc = Math.floor(p.x / G.map.TILE),
      pr = Math.floor(p.y / G.map.TILE);
    for (let r = Math.max(0, pr - 5); r <= Math.min(G.map.ROWS - 1, pr + 5); r++) {
      for (let c = Math.max(0, pc - 5); c <= Math.min(G.map.COLS - 1, pc + 5); c++) {
        if ((c - pc) * (c - pc) + (r - pr) * (r - pr) <= 28) G.explored[r][c] = 1;
      }
    }

    // Pickups collection
    for (let i = G.map.pickups.length - 1; i >= 0; i--) {
      const pk = G.map.pickups[i];
      if (Math.hypot(p.x - pk.x, p.y - pk.y) < 38) {
        let taken = true;
        if (pk.kind === 'weapon') {
          p.owned[pk.weapon] = true;
          p.weapon = pk.weapon;
          p.reloadT = 0;
          const w = WEAPONS[pk.weapon];
          p.mag[w.id] = w.mag;
          p.reserve[w.id] = Math.max(p.reserve[w.id], w.mag * 4);
          buildWeaponRack();
          showRadio('ПОЛУЧЕНО ОРУЖИЕ: ' + w.name, 3.2);
        } else if (pk.kind === 'psi') {
          p.hasPsi = true;
          p.maxPsi = 140;
          p.psi = 140;
          p.psiPow = 1.45;
          showRadio('Пси-модуль «Резонанс» установлен — импульс усилен!', 4.5);
        } else if (pk.kind === 'hp') {
          if (p.hp >= p.maxHp) taken = false;
          else p.hp = Math.min(p.maxHp, p.hp + 40);
        } else if (pk.kind === 'armor') {
          if (p.armor >= p.maxArmor) taken = false;
          else p.armor = Math.min(p.maxArmor, p.armor + 25);
        } else if (pk.kind === 'grenade') {
          p.grenades += 2;
        } else if (pk.kind === 'ammo') {
          p.reserve.shotgun += 12;
          p.reserve.rifle += 48;
          p.reserve.arc += 20;
          p.reserve.plasma += 10;
        }
        if (taken) {
          AudioFX.pickup();
          addFloat(pk.x, pk.y - 16, pk.label, '#7ef7eb', 14);
          G.map.pickups.splice(i, 1);
        }
      }
    }

    checkZoneTriggers();

    // Active mutant breach spawners!
    for (const br of G.map.breaches) {
      if (!br.active || br.spawnLeft <= 0) continue;
      br.timer -= dt;
      if (br.timer <= 0) {
        br.timer = 0.85 + Math.random() * 0.55;
        br.spawnLeft--;
        const kind = Math.random() < 0.48 ? 'warg' : Math.random() < 0.85 ? 'stalker' : 'echo';
        const ang = Math.random() * Math.PI * 2;
        G.enemies.push(makeEnemy(kind, br.x + Math.cos(ang) * 18, br.y + Math.sin(ang) * 18, G.nextEid++, true));
        addSparks(br.x, br.y, '#cc3328', 6, 95);
      }
    }

    // Update Enemies (alerting, chasing, separation, ranged shots & boss patterns)
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      e.flashT = Math.max(0, e.flashT - dt);
      e.attackCD = Math.max(0, e.attackCD - dt);
      e.vx *= Math.exp(-9 * dt);
      e.vy *= Math.exp(-9 * dt);

      const dx = p.x - e.x,
        dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const canSee = dist < 560 && SectorMap.hasLOS(G.map, e.x, e.y, p.x, p.y);
      if (canSee || (dist < 170 && e.kind !== 'boss')) e.alerted = true;

      if (e.alerted) {
        const desiredAngle = Math.atan2(dy, dx);
        const diff = Math.atan2(Math.sin(desiredAngle - e.angle), Math.cos(desiredAngle - e.angle));
        e.angle += Math.sign(diff) * Math.min(Math.abs(diff), dt * (e.kind === 'boss' ? 3.5 : 10));

        let moveX = 0,
          moveY = 0;
        if (!e.ranged) {
          // Relentless swarmer / rusher
          const boost = e.kind === 'warg' && dist < 210 && canSee ? 1.32 : 1.0;
          moveX = (dx / dist) * e.spd * boost;
          moveY = (dy / dist) * e.spd * boost;
          if (dist < e.range + p.r && e.attackCD <= 0) {
            e.attackCD = e.kind === 'warg' ? 0.72 : 0.92;
            damagePlayer(e.dmg);
          }
        } else {
          // Tactical ranged unit (Guard, Drone, Echo, Boss)
          const ideal = e.kind === 'boss' ? 230 : 210;
          if (!canSee || dist > ideal + 45) {
            moveX = (dx / dist) * e.spd;
            moveY = (dy / dist) * e.spd;
          } else if (dist < ideal - 60) {
            moveX = -(dx / dist) * e.spd * 0.6;
            moveY = -(dy / dist) * e.spd * 0.6;
          } else {
            moveX = (-dy / dist) * e.spd * 0.55 * e.strafeDir;
            moveY = (dx / dist) * e.spd * 0.55 * e.strafeDir;
          }
          if (canSee && dist < e.range && e.attackCD <= 0) {
            fireEnemyWeapon(e, desiredAngle);
          }
        }

        // Soft separation from player & other enemies so melee foes stop cleanly at striking range (never overlap hero!)
        const minPlayerSep = p.r + e.r + 10;
        if (dist > 0.1 && dist < minPlayerSep) {
          const pushP = ((minPlayerSep - dist) / minPlayerSep) * 260;
          moveX -= (dx / dist) * pushP;
          moveY -= (dy / dist) * pushP;
        }
        for (const o of G.enemies) {
          if (o === e || o.hp <= 0) continue;
          const sx = e.x - o.x,
            sy = e.y - o.y;
          const sd = Math.hypot(sx, sy);
          const minSep = e.r + o.r + 4;
          if (sd > 0.1 && sd < minSep) {
            const push = ((minSep - sd) / minSep) * 140;
            moveX += (sx / sd) * push;
            moveY += (sy / sd) * push;
          }
        }

        const nx = e.x + (moveX + e.vx) * dt;
        const ny = e.y + (moveY + e.vy) * dt;
        const res = SectorMap.resolveCircle(G.map, nx, ny, e.r);
        e.x = res.x;
        e.y = res.y;
        // Hard minimum distance from player so melee sprites never overlap/clip onto hero!
        const pdx = e.x - p.x,
          pdy = e.y - p.y;
        const pd = Math.hypot(pdx, pdy);
        const minP = p.r + e.r + 8;
        if (pd > 0.01 && pd < minP) {
          const pushed = SectorMap.resolveCircle(G.map, p.x + (pdx / pd) * minP, p.y + (pdy / pd) * minP, e.r);
          e.x = pushed.x;
          e.y = pushed.y;
        }

        const movedLen = Math.hypot(moveX, moveY) * dt;
        if (e.kind === 'drone') e.phase = (e.phase + dt * 2.1) % 1;
        else if (movedLen > 0.2) e.phase = (e.phase + movedLen / 50) % 1;
      } else if (e.kind === 'drone') {
        e.phase = (e.phase + dt * 1.8) % 1;
        e.angle += dt * 0.75; // Sweeping security drone searchlight!
      }
    }

    // Update enemy projectiles
    for (let i = G.projectiles.length - 1; i >= 0; i--) {
      const pr = G.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      const c = Math.floor(pr.x / G.map.TILE),
        r = Math.floor(pr.y / G.map.TILE);
      if (pr.life <= 0 || SectorMap.isSolidAtTile(G.map, c, r)) {
        addSparks(pr.x, pr.y, pr.color, 4, 110);
        G.projectiles.splice(i, 1);
        continue;
      }
      if (Math.hypot(pr.x - p.x, pr.y - p.y) < p.r + pr.r) {
        damagePlayer(pr.dmg);
        addSparks(pr.x, pr.y, pr.color, 6, 130);
        G.projectiles.splice(i, 1);
      }
    }

    // Update thrown grenades
    for (let i = G.grenades.length - 1; i >= 0; i--) {
      const gr = G.grenades[i];
      gr.fuse -= dt;
      gr.vz -= 420 * dt;
      gr.z += gr.vz * dt;
      if (gr.z < 0) {
        gr.z = 0;
        gr.vz = -gr.vz * 0.42;
        gr.vx *= 0.62;
        gr.vy *= 0.62;
      }
      const next = SectorMap.resolveCircle(G.map, gr.x + gr.vx * dt, gr.y + gr.vy * dt, 7);
      if (Math.abs(next.x - (gr.x + gr.vx * dt)) > 0.2) gr.vx *= -0.5;
      if (Math.abs(next.y - (gr.y + gr.vy * dt)) > 0.2) gr.vy *= -0.5;
      gr.x = next.x;
      gr.y = next.y;
      if (gr.fuse <= 0) {
        triggerExplosion(gr.x, gr.y, 175, 170);
        G.grenades.splice(i, 1);
      }
    }

    // Update brass shell casings -> bake permanently onto floor once settled!
    for (let i = G.casings.length - 1; i >= 0; i--) {
      const c = G.casings[i];
      c.vz -= 360 * dt;
      c.z += c.vz * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      if (c.z <= 0) {
        c.z = 0;
        c.bounces++;
        c.vz = -c.vz * 0.34;
        c.vx *= 0.52;
        c.vy *= 0.52;
        c.vrot *= 0.48;
        if (c.bounces >= 2 || Math.abs(c.vz) < 18) {
          bakeCasing(c);
          G.casings.splice(i, 1);
        }
      }
    }

    // Update sliding dying bodies -> bake permanently onto floor decal canvas!
    for (let i = G.dying.length - 1; i >= 0; i--) {
      const d = G.dying[i];
      d.life -= dt;
      const res = SectorMap.resolveCircle(G.map, d.x + d.vx * dt, d.y + d.vy * dt, 14);
      d.x = res.x;
      d.y = res.y;
      d.vx *= Math.exp(-8 * dt);
      d.vy *= Math.exp(-8 * dt);
      if (d.life <= 0) {
        bakeCorpse(d);
        G.dying.splice(i, 1);
      }
    }

    // Update VFX lifetimes
    for (let i = G.tracers.length - 1; i >= 0; i--) {
      G.tracers[i].life -= dt;
      if (G.tracers[i].life <= 0) G.tracers.splice(i, 1);
    }
    for (let i = G.arcs.length - 1; i >= 0; i--) {
      G.arcs[i].life -= dt;
      if (G.arcs[i].life <= 0) G.arcs.splice(i, 1);
    }
    for (let i = G.explosions.length - 1; i >= 0; i--) {
      G.explosions[i].life -= dt;
      if (G.explosions[i].life <= 0) G.explosions.splice(i, 1);
    }
    for (let i = G.sparks.length - 1; i >= 0; i--) {
      const s = G.sparks[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.exp(-5 * dt);
      s.vy *= Math.exp(-5 * dt);
      if (s.life <= 0) G.sparks.splice(i, 1);
    }
    for (let i = G.floats.length - 1; i >= 0; i--) {
      G.floats[i].life -= dt;
      G.floats[i].y -= 28 * dt;
      if (G.floats[i].life <= 0) G.floats.splice(i, 1);
    }

    updateDust(dt);

    // Smooth tactical look-ahead camera (shifts toward mouse cursor so player peers down dark halls!)
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    const lookX = (mouse.x - vw * 0.5) * 0.24;
    const lookY = (mouse.y - vh * 0.5) * 0.24;
    const targetCamX = Math.max(0, Math.min(G.map.WORLD_W - vw, p.x + lookX - vw * 0.5));
    const targetCamY = Math.max(0, Math.min(G.map.WORLD_H - vh, p.y + lookY - vh * 0.5));
    const camLerp = Math.min(1, dt * 8.5);
    G.camX += (targetCamX - G.camX) * camLerp;
    G.camY += (targetCamY - G.camY) * camLerp;

    syncHUD();
  }

  function fireEnemyWeapon(e, angle) {
    AudioFX.enemyShoot();
    if (e.kind === 'boss') {
      const phase2 = e.hp < e.maxHp * 0.5;
      e.attackCD = phase2 ? 0.95 : 1.35;
      const spreadCount = phase2 ? 5 : 3;
      for (let i = 0; i < spreadCount; i++) {
        const off = (i - (spreadCount - 1) * 0.5) * 0.16;
        G.projectiles.push({
          x: e.x + Math.cos(angle) * 36,
          y: e.y + Math.sin(angle) * 36,
          vx: Math.cos(angle + off) * (phase2 ? 410 : 340),
          vy: Math.sin(angle + off) * (phase2 ? 410 : 340),
          r: 6,
          dmg: e.dmg,
          color: phase2 ? '#ff5522' : '#ff9944',
          life: 2.2
        });
      }
      return;
    }
    e.attackCD = e.kind === 'drone' ? 1.15 : e.kind === 'echo' ? 1.45 : 1.25;
    const spd = e.kind === 'echo' ? 280 : 380;
    G.projectiles.push({
      x: e.x + Math.cos(angle) * 24,
      y: e.y + Math.sin(angle) * 24,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      r: e.kind === 'echo' ? 6 : 4,
      dmg: e.dmg,
      color: e.kind === 'echo' ? '#d946ef' : e.kind === 'drone' ? '#ff4a4a' : '#ffbe55',
      life: 1.9
    });
  }

  function updateDust(dt) {
    for (const d of G.dust) {
      d.x = (d.x + d.vx * dt + G.map.WORLD_W) % G.map.WORLD_W;
      d.y = (d.y + d.vy * dt + G.map.WORLD_H) % G.map.WORLD_H;
    }
  }

  // Draw an animated multi-frame sprite from ZoneActorAtlasData
  function drawActorSprite(c, clipName, phase, angle, targetW, kick = 0, flash = false) {
    if (!actorSheet || !actorMeta?.clips?.[clipName]) {
      c.fillStyle = '#c8c0b0';
      c.beginPath();
      c.arc(0, 0, targetW * 0.25, 0, Math.PI * 2);
      c.fill();
      return;
    }
    const clip = actorMeta.clips[clipName];
    const idx = Math.max(0, Math.min(clip.frames.length - 1, Math.floor(phase * clip.frames.length)));
    const [fx, fy] = clip.frames[idx];
    const [fw, fh] = clip.size;
    const pose = clip.poses[idx] || [fw * 0.5, fh * 0.5, fw * 0.9, fh * 0.5, 0];
    const [cx, cy, , , bore] = pose;
    const scale = targetW / (clip.referenceWidth || 148);

    c.save();
    c.rotate(angle - (bore || 0));
    if (kick > 0.01) c.translate(-kick * 4.5, 0);
    c.drawImage(actorSheet, fx, fy, fw, fh, -cx * scale, -cy * scale, fw * scale, fh * scale);
    if (flash) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.42;
      c.drawImage(actorSheet, fx, fy, fw, fh, -cx * scale, -cy * scale, fw * scale, fh * scale);
    }
    c.restore();
  }

  function drawGroundedProp(im, x, y, drawW, shadowAlpha = 0.46) {
    if (!im) return;
    const drawH = (im.height / Math.max(1, im.width)) * drawW;
    // Soft feathered radial contact shadow tucked cleanly beneath the prop footprint (never a flat dark oval!)
    ctx.save();
    ctx.translate(x + 2, y + drawH * 0.24);
    ctx.scale(1, 0.48);
    const sr = drawW * 0.52;
    const sg = ctx.createRadialGradient(0, 0, sr * 0.18, 0, 0, sr);
    sg.addColorStop(0, `rgba(0, 0, 0, ${shadowAlpha})`);
    sg.addColorStop(0.62, `rgba(0, 0, 0, ${(shadowAlpha * 0.42).toFixed(2)})`);
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(im, x - drawW * 0.5, y - drawH * 0.55, drawW, drawH);
  }

  function drawDepotRegion(key, x, y, drawW) {
    const reg = depotMeta?.regions?.[key];
    if (!depotSheet || !reg) return;
    const [rx, ry, rw, rh] = reg;
    const drawH = (rh / Math.max(1, rw)) * drawW;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(x + 4, y + drawH * 0.34, drawW * 0.48, drawH * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(depotSheet, rx, ry, rw, rh, x - drawW * 0.5, y - drawH * 0.55, drawW, drawH);
    ctx.restore();
  }

  function render() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sx = G.shake > 0.1 ? (Math.random() - 0.5) * G.shake * 1.4 : 0;
    const sy = G.shake > 0.1 ? (Math.random() - 0.5) * G.shake * 1.4 : 0;
    const camX = Math.round(G.camX + sx);
    const camY = Math.round(G.camY + sy);

    ctx.fillStyle = '#06090c';
    ctx.fillRect(0, 0, vw, vh);

    const T = G.map.TILE;
    const WH = G.map.WALL_H;
    const c0 = Math.max(0, Math.floor(camX / T) - 1);
    const c1 = Math.min(G.map.COLS - 1, Math.ceil((camX + vw) / T) + 1);
    const r0 = Math.max(0, Math.floor(camY / T) - 1);
    const r1 = Math.min(G.map.ROWS - 1, Math.ceil((camY + vh) / T) + 2);

    ctx.save();
    ctx.translate(-camX, -camY);

    // 1. Pre-baked wet concrete/steel floor + permanent blood/casings/scorch/corpses layer!
    ctx.drawImage(floorCanvas, camX, camY, vw, vh, camX, camY, vw, vh);
    ctx.drawImage(decalCanvas, camX, camY, vw, vh, camX, camY, vw, vh);

    // 2. South-facing 2.5D vertical bunker wall facades (real architectural thickness!)
    const wf = IMG.wall_front;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (G.map.grid[r][c] !== 1) continue;
        if (r + 1 < G.map.ROWS && G.map.grid[r + 1][c] === 1) continue;
        const x = c * T,
          y = (r + 1) * T - WH;
        if (wf) {
          ctx.drawImage(wf, (c % 2) * 128, 128, 128, 128, x, y, T, WH);
        } else {
          ctx.fillStyle = '#383a3c';
          ctx.fillRect(x, y, T, WH);
        }
        // Dark mortar line along bottom base
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(x, y + WH - 2, T, 2);
      }
    }

    // 3. Sliding Armored Steel Blast Doors
    for (const d of G.map.doors) {
      const slideY = -d.openFrac * (d.h * 0.88);
      ctx.save();
      ctx.translate(d.x, d.y + slideY);
      ctx.rotate(Math.PI * 0.5);
      if (IMG.blast_door) {
        ctx.drawImage(IMG.blast_door, -d.h * 0.5, -d.w * 0.42, d.h, d.w * 0.84);
      } else {
        ctx.fillStyle = '#40484e';
        ctx.fillRect(-d.h * 0.5, -d.w * 0.4, d.h, d.w * 0.8);
      }
      ctx.restore();
    }

    // 4. Static cover props, interactive terminals, destructible crates & explosive barrels
    for (const pr of G.map.props) {
      drawGroundedProp(IMG[pr.kind], pr.x, pr.y, pr.w, 0.48);
    }
    for (const tm of G.map.terminals) {
      if (tm.kind === 'generator') {
        drawGroundedProp(IMG.generator, tm.x, tm.y, 92, 0.58);
      } else {
        // Grand centerpiece Psi-Core Reactor with pulsing violet-cyan halo & rotating energy ring!
        const pulse = 0.85 + 0.15 * Math.sin(G.time * 3.4);
        const rg = ctx.createRadialGradient(tm.x, tm.y, 12, tm.x, tm.y, 92 * pulse);
        rg.addColorStop(0, 'rgba(130, 240, 255, 0.45)');
        rg.addColorStop(0.5, 'rgba(178, 76, 255, 0.24)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(tm.x, tm.y, 92 * pulse, 0, Math.PI * 2);
        ctx.fill();
        if (IMG.energy_ring) {
          ctx.save();
          ctx.translate(tm.x, tm.y + 4);
          ctx.rotate(G.time * 0.75);
          ctx.globalAlpha = 0.84;
          const rsz = 132 * pulse;
          ctx.drawImage(IMG.energy_ring, -rsz * 0.5, -rsz * 0.5, rsz, rsz);
          ctx.restore();
        }
        drawDepotRegion('coil', tm.x, tm.y, 108);
      }
    }
    for (const cr of G.map.crates) {
      if (cr.hp > 0) drawGroundedProp(IMG.wood_crate, cr.x, cr.y, 50, 0.52);
    }
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      const wob = b.hp < b.max ? Math.sin(G.time * 42) * 2.5 : 0;
      drawGroundedProp(IMG[b.kind], b.x + wob, b.y, 40, 0.55);
    }

    // 5. Glowing ground pickups (weapon crates, medkits, ammo, psi-implant)
    for (const pk of G.map.pickups) {
      const bob = Math.sin(G.time * 4.2 + pk.x) * 3;
      const col =
        pk.kind === 'weapon'
          ? 'rgba(255, 200, 72, 0.45)'
          : pk.kind === 'psi'
            ? 'rgba(192, 110, 255, 0.52)'
            : pk.kind === 'hp'
              ? 'rgba(74, 222, 128, 0.44)'
              : 'rgba(94, 234, 212, 0.42)';
      const g = ctx.createRadialGradient(pk.x, pk.y, 4, pk.x, pk.y, 34);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, 34, 0, Math.PI * 2);
      ctx.fill();

      const key =
        pk.kind === 'hp'
          ? 'pickup_hp'
          : pk.kind === 'psi'
            ? 'pickup_calm'
            : pk.kind === 'armor'
              ? 'pickup_overdrive'
              : 'pickup_ammo';
      if (pk.kind === 'weapon') {
        drawDepotRegion('case', pk.x, pk.y + bob, 46);
      } else {
        drawGroundedProp(IMG[key], pk.x, pk.y + bob, 36, 0.4);
      }
    }

    // 6. Sliding dying bodies (before baking to floor)
    for (const d of G.dying) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.globalAlpha = 0.9;
      drawActorSprite(ctx, d.kind, d.phase, d.angle, d.w, 0);
      ctx.restore();
    }

    // 6b. Floor-level Psi-Shockwave rings drawn BELOW live actors (so hero stands 100% crisp & unobstructed!)
    for (const ex of G.explosions) {
      if (!ex.psi) continue;
      const p = 1 - ex.life / ex.max;
      const sz = ex.r * (0.68 + p * 0.34);
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.rotate(ex.rot + p * 0.9);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - p) * 0.54;
      if (IMG.vfx_vortex) ctx.drawImage(IMG.vfx_vortex, -sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }

    // Helper: hide enemies behind unexplored sealed bunker walls (clean fog-of-war!)
    const isEnemyVisible = (e) => {
      const dist = Math.hypot(e.x - G.player.x, e.y - G.player.y);
      if (dist < 185) return true;
      const ec = Math.floor(e.x / T),
        er = Math.floor(e.y / T);
      const explored = er >= 0 && er < G.map.ROWS && ec >= 0 && ec < G.map.COLS && G.explored[er][ec];
      if (explored && dist < 640) return true;
      return dist < 560 && SectorMap.hasLOS(G.map, G.player.x, G.player.y, e.x, e.y);
    };

    // 7. Y-sorted live actors (hero + visible enemies) with grounded shadows, rim glow & animated 24fps rigs
    const actors = [];
    for (const e of G.enemies) if (e.hp > 0 && isEnemyVisible(e)) actors.push({ type: 'enemy', y: e.y, ref: e });
    if (!G.dead) actors.push({ type: 'player', y: G.player.y, ref: G.player });
    actors.sort((a, b) => a.y - b.y);

    for (const a of actors) {
      if (a.type === 'player') {
        const p = a.ref;
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.ellipse(p.x + 5, p.y + 8, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(p.x, p.y);
        const clip = p.psiAnimT > 0 ? 'psi' : p.shootAnimT > 0 ? 'shoot' : 'cyborg';
        const phase = clip === 'shoot' ? (0.22 - p.shootAnimT) / 0.22 : p.phase;
        drawActorSprite(ctx, clip, phase, p.angle, 74, p.kick);
        ctx.restore();
      } else {
        const e = a.ref;
        const hover = e.kind === 'drone' ? 14 : e.kind === 'echo' ? 8 : 0;
        // Warm/crimson silhouette rim aura so dark mutants read clearly even outside the direct flashlight beam!
        const distP = Math.hypot(e.x - G.player.x, e.y - G.player.y);
        if (distP < 560) {
          const rimR = e.r * 2.15;
          const rg = ctx.createRadialGradient(e.x, e.y, e.r * 0.3, e.x, e.y, rimR);
          rg.addColorStop(
            0,
            e.kind === 'echo'
              ? 'rgba(215, 130, 255, 0.36)'
              : e.kind === 'boss'
                ? 'rgba(255, 156, 72, 0.36)'
                : 'rgba(255, 184, 124, 0.32)'
          );
          rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(e.x, e.y, rimR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = e.kind === 'drone' ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.46)';
        ctx.beginPath();
        ctx.ellipse(e.x + 6 + hover * 0.3, e.y + 10 + hover * 0.75, e.r * 1.18, e.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(e.x, e.y - hover * 0.4);
        drawActorSprite(ctx, e.kind, e.phase, e.angle, e.w, 0, e.flashT > 0);
        ctx.restore();
      }
    }

    // 8. Bouncing golden brass shell casings in flight
    for (const c of G.casings) {
      ctx.save();
      ctx.translate(c.x, c.y - c.z * 0.7);
      ctx.rotate(c.rot);
      ctx.fillStyle = '#f8df8c';
      ctx.fillRect(-3.4, -1.3, 6.8, 2.6);
      ctx.restore();
    }

    // 9. Thrown grenades with blinking red LED
    for (const gr of G.grenades) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(gr.x, gr.y + 4, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#39463e';
      ctx.beginPath();
      ctx.arc(gr.x, gr.y - gr.z * 0.75, 5.5, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(G.time * 28) > 0) {
        ctx.fillStyle = '#ff3838';
        ctx.beginPath();
        ctx.arc(gr.x, gr.y - gr.z * 0.75, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 10. Subtle floating bunker dust motes
    ctx.fillStyle = 'rgba(225, 215, 190, 0.34)';
    for (const d of G.dust) {
      if (d.x < camX || d.x > camX + vw || d.y < camY || d.y > camY + vh) continue;
      ctx.fillRect(d.x, d.y, d.sz, d.sz);
    }

    ctx.restore(); // end world transform before Lighting2D pass

    // 11. REAL-TIME RAYCAST SHADOWS & DYNAMIC LIGHTMAP PASS (The Alien Shooter / Darkwood Magic!)
    const dynamicLights = [];
    for (const l of G.map.lamps) {
      const boost = G.powerOn && l.powerBoost ? l.powerBoost : l.intensity;
      dynamicLights.push({ ...l, intensity: boost });
    }
    // Add blazing explosion firelights
    for (const ex of G.explosions) {
      const p = ex.life / ex.max;
      dynamicLights.push({ x: ex.x, y: ex.y, r: ex.r * 2.1, rgb: ex.rgb, intensity: 1.0 * p });
    }
    // Add eerie red searchlights on VISIBLE patrolling drones only
    for (const e of G.enemies) {
      if (e.hp > 0 && e.kind === 'drone' && isEnemyVisible(e)) {
        dynamicLights.push({
          x: e.x + Math.cos(e.angle) * 58,
          y: e.y + Math.sin(e.angle) * 58,
          r: 120,
          rgb: '255, 68, 56',
          intensity: 0.62
        });
      }
    }
    // Add glow around weapon/psi pickups so they beckon softly in the dark!
    for (const pk of G.map.pickups) {
      if (pk.kind === 'weapon' || pk.kind === 'psi') {
        dynamicLights.push({
          x: pk.x,
          y: pk.y,
          r: 110,
          rgb: pk.kind === 'psi' ? '195, 105, 255' : '255, 196, 85',
          intensity: 0.58,
          pulse: 3.1,
          seed: pk.x * 0.01
        });
      }
    }

    Lighting2D.render(ctx, vw, vh, camX, camY, {
      playerX: G.player.x,
      playerY: G.player.y,
      aimAngle: G.player.angle,
      flashlightOn: G.player.torch,
      powerOn: G.powerOn,
      segments: G.map.segments,
      lights: dynamicLights,
      muzzleFlash: G.muzzleFlash,
      time: G.time,
      ambientBoost: started ? 1.0 : 1.55
    });

    // 12. POST-LIGHTING PASS: Emissive Tracers / Explosions -> 2.5D Extruded Wall Roof Caps (occludes blasts behind walls!) -> HP Bars!
    ctx.save();
    ctx.translate(-camX, -camY);

    // Crisp tactical laser sight from muzzle (stops cleanly at cursor or wall — never shoots past crosshair into empty air!)
    if (started && !G.dead && !G.victory) {
      const mz = getMuzzlePos();
      const maxAimDist = touchMove.active || touchFireDown ? 380 : Math.min(520, Math.max(40, Math.hypot(mouse.worldX - mz.x, mouse.worldY - mz.y)));
      const hit = SectorMap.raycast(G.map, mz.x, mz.y, Math.cos(G.player.angle), Math.sin(G.player.angle), maxAimDist);
      const wCol = WEAPONS[G.player.weapon].id === 'arc' ? 'rgba(103,245,255,0.44)' : WEAPONS[G.player.weapon].id === 'plasma' ? 'rgba(232,121,249,0.44)' : 'rgba(255,82,66,0.40)';
      ctx.strokeStyle = wCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(mz.x, mz.y);
      ctx.lineTo(hit.x, hit.y);
      ctx.stroke();
      if (hit.hit) {
        ctx.fillStyle = wCol.replace('0.40', '0.92').replace('0.44', '0.92');
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Muzzle-anchored fiery bullet tracers & organic branching plasma arcs (ZERO floating detached sticks!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const tr of G.tracers) {
      const a = tr.life / tr.max;
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      if (tr.electric) {
        drawJaggedLightning(ctx, tr.x1, tr.y1, tr.x2, tr.y2, tr.color, 3.2);
      } else {
        const dx = tr.x2 - tr.x1,
          dy = tr.y2 - tr.y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = dx / len,
          ny = dy / len;
        // Anchor strictly to the gun muzzle (tr.x1, tr.y1) and streak forward without crossing darkness detached!
        const streakLen = Math.min(len, tr.shotgun ? 125 : 210);
        const ex = tr.x1 + nx * streakLen;
        const ey = tr.y1 + ny * streakLen;
        const grad = ctx.createLinearGradient(tr.x1, tr.y1, ex, ey);
        grad.addColorStop(0, '#fff9e6');
        grad.addColorStop(0.32, tr.color);
        grad.addColorStop(1, 'rgba(255, 165, 62, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = tr.shotgun ? tr.width * 1.35 : tr.width * 1.15;
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
    for (const arc of G.arcs) {
      ctx.globalAlpha = arc.life / arc.max;
      drawJaggedLightning(ctx, arc.x1, arc.y1, arc.x2, arc.y2, arc.color, 3.4);
    }

    // Directional glowing energy / tracer bolts (never plain flat circles!)
    for (const pr of G.projectiles) {
      const pa = Math.atan2(pr.vy, pr.vx);
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pa);
      const blen = pr.r * 4.2;
      const g = ctx.createLinearGradient(-blen, 0, pr.r * 1.4, 0);
      g.addColorStop(0, 'rgba(255, 140, 48, 0)');
      g.addColorStop(0.65, pr.color);
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g;
      ctx.lineWidth = pr.r * 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-blen, 0);
      ctx.lineTo(pr.r * 0.9, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Sparks
    for (const sp of G.sparks) {
      ctx.globalAlpha = sp.life / sp.max;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = sp.sz;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - sp.vx * 0.032, sp.y - sp.vy * 0.032);
      ctx.stroke();
    }
    ctx.restore();

    // Painterly fire explosions (drawn BELOW wall roofs so explosions never clip over solid walls!)
    for (const ex of G.explosions) {
      if (ex.psi) continue;
      const p = 1 - ex.life / ex.max;
      const sz = ex.r * (0.82 + p * 0.45);
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.rotate(ex.rot);
      ctx.globalAlpha = (1 - p) * 0.90;
      const tex = ex.alt ? IMG.vfx_explosion2 || IMG.vfx_explosion : IMG.vfx_explosion;
      if (tex) ctx.drawImage(tex, -sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }

    // 2.5D Varied Weathered Concrete Bunker Wall Roofs & Square Chamfered Bolted Pillar Caps (zero chip spam!)
    const pillarCap = IMG.roof_3 || IMG.wall_top;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (G.map.grid[r][c] !== 1) continue;
        const x = c * T,
          y = r * T - WH;
        const nUp = r > 0 && G.map.grid[r - 1][c] === 1;
        const nDn = r + 1 < G.map.ROWS && G.map.grid[r + 1][c] === 1;
        const nLt = c > 0 && G.map.grid[r][c - 1] === 1;
        const nRt = c + 1 < G.map.COLS && G.map.grid[r][c + 1] === 1;
        const isPillar = !nUp && !nDn && !nLt && !nRt;
        const h = ((c * 374761393) ^ (r * 668265263) ^ ((c + r) * 2147483647)) >>> 0;

        if (isPillar && pillarCap) {
          ctx.drawImage(pillarCap, x, y, T + 0.6, T + 0.6);
        } else {
          const pick = h % 10;
          const isVent = pick === 9 && IMG.roof_1;
          const isJoint = (pick === 7 || pick === 8) && IMG.roof_2;
          const tileTex = isVent ? IMG.roof_1 : isJoint ? IMG.roof_2 : IMG.roof_0 || IMG.wall_top;
          if (tileTex) {
            ctx.save();
            ctx.translate(x + T * 0.5, y + T * 0.5);
            ctx.rotate(((h >>> 4) & 3) * (Math.PI * 0.5));
            if (isJoint) {
              // Sample clean upper-left seam of roof_2 avoiding dark corner blotch!
              ctx.drawImage(tileTex, 8, 8, 132, 132, -T * 0.5 - 0.3, -T * 0.5 - 0.3, T + 0.6, T + 0.6);
            } else {
              ctx.drawImage(tileTex, -T * 0.5 - 0.3, -T * 0.5 - 0.3, T + 0.6, T + 0.6);
            }
            ctx.restore();
            // Macro architectural panel shading (grouped in 2x2 zones so walls read as big monolithic concrete!)
            const mh = ((Math.floor(c / 2) * 19349663) ^ (Math.floor(r / 2) * 83492791)) >>> 0;
            const tone = mh & 15;
            ctx.fillStyle = tone < 5 ? 'rgba(4, 7, 10, 0.24)' : tone > 11 ? 'rgba(18, 26, 32, 0.10)' : 'rgba(6, 10, 14, 0.16)';
            ctx.fillRect(x, y, T + 0.6, T + 0.6);
          } else {
            ctx.fillStyle = '#1c2329';
            ctx.fillRect(x, y, T + 0.6, T + 0.6);
          }
        }
        // Soft chamfered concrete parapet bevel strictly on exposed boundaries (zero 1px light seams!)
        if (!nUp) {
          const g = ctx.createLinearGradient(0, y, 0, y + 6);
          g.addColorStop(0, 'rgba(182, 196, 206, 0.18)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, T, 6);
        }
        if (!nDn) {
          const g = ctx.createLinearGradient(0, y + T - 7, 0, y + T);
          g.addColorStop(0, 'rgba(0, 0, 0, 0)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y + T - 7, T, 7);
        }
        if (!nLt) {
          const g = ctx.createLinearGradient(x, 0, x + 5, 0);
          g.addColorStop(0, 'rgba(170, 184, 194, 0.14)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, 5, T);
        }
        if (!nRt) {
          const g = ctx.createLinearGradient(x + T - 6, 0, x + T, 0);
          g.addColorStop(0, 'rgba(0, 0, 0, 0)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0.56)');
          ctx.fillStyle = g;
          ctx.fillRect(x + T - 6, y, 6, T);
        }
      }
    }

    // Riveted Metallic Segmented Enemy HP Bars (matches HUD dieselpunk gauge craft, zero flat boxes!)
    for (const e of G.enemies) {
      if (e.hp <= 0 || e.kind === 'boss') continue;
      if (e.hp >= e.maxHp || !isEnemyVisible(e)) continue;
      const bw = 46,
        bh = 8;
      const bx = Math.round(e.x - bw * 0.5);
      const by = Math.round(e.y - e.r - 22);
      // Outer dark gunmetal frame + antique brass bezel border
      ctx.fillStyle = '#0c1115';
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.strokeStyle = '#9c8352';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
      // Corner brass rivets
      ctx.fillStyle = '#d4b472';
      ctx.fillRect(bx - 2, by - 2, 2, 2);
      ctx.fillRect(bx + bw, by - 2, 2, 2);
      ctx.fillRect(bx - 2, by + bh, 2, 2);
      ctx.fillRect(bx + bw, by + bh, 2, 2);
      // Segmented glowing crimson LED cells inside recessed trough
      const ratio = Math.max(0, e.hp / e.maxHp);
      const fillW = Math.round(bw * ratio);
      if (fillW > 0) {
        const bg = ctx.createLinearGradient(0, by, 0, by + bh);
        bg.addColorStop(0, '#ff8a78');
        bg.addColorStop(0.5, '#dc2c22');
        bg.addColorStop(1, '#85130d');
        ctx.fillStyle = bg;
        ctx.fillRect(bx, by, fillW, bh);
        ctx.fillStyle = 'rgba(8, 12, 16, 0.72)';
        for (let sx = bx + 6; sx < bx + fillW; sx += 7) {
          ctx.fillRect(sx, by, 1.5, bh);
        }
      }
    }

    // Floating world callouts (weapon pickups / medkits)
    ctx.font = '700 13px Consolas, monospace';
    ctx.textAlign = 'center';
    for (const f of G.floats) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (f.life / f.max) * 1.4);
      ctx.strokeStyle = '#05080b';
      ctx.lineWidth = 3.5;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Subtle pulsing painted amber objective chevron over interactive terminals (Boss already has top Boss Bar!)
    const obj = getActiveObjectivePos();
    if (obj && obj.kind !== 'boss' && started && !G.victory) {
      const ox = obj.x - camX,
        oy = obj.y - camY;
      const pad = 42;
      const inView = ox > pad && ox < vw - pad && oy > pad && oy < vh - pad;
      if (inView) {
        const pulse = Math.sin(G.time * 4.5) * 5;
        if (IMG.objective_arrow) {
          ctx.drawImage(IMG.objective_arrow, obj.x - 16, obj.y - 68 + pulse, 32, 26);
        }
      }
    }

    ctx.restore(); // end post-light world transform

    // 13. Screen-space FX: subtle crimson damage vignette, purple madness vignette & dynamic crosshair!
    if (G.hurtFlash > 0.02) {
      const vg = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.3, vw / 2, vh / 2, Math.max(vw, vh) * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(190, 22, 18, ${(G.hurtFlash * 0.65).toFixed(2)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, vw, vh);
    }
    if (G.player.psiAnimT > 0.02) {
      const m = G.player.psiAnimT / 0.45;
      const vg = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.34, vw / 2, vh / 2, Math.max(vw, vh) * 0.68);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(112, 64, 218, ${(m * 0.28).toFixed(2)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, vw, vh);
    }

    // Stylized Glowing Dieselpunk Optical Crosshair Reticle + Reload Arc (never a 4-stroke stick cross!)
    if (started && !G.dead && !G.victory && !matchMedia('(pointer: coarse)').matches) {
      const cx = mouse.x,
        cy = mouse.y;
      const rad = 11 + G.player.kick * 6 + WEAPONS[G.player.weapon].spread * 24;
      ctx.save();
      // Subtle optical amber-cyan reticle glow halo
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad + 10);
      rg.addColorStop(0, 'rgba(255, 108, 72, 0.35)');
      rg.addColorStop(0.55, 'rgba(94, 234, 212, 0.16)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 10, 0, Math.PI * 2);
      ctx.fill();

      // Painted focus ring sprite or crisp segmented optical brackets
      if (IMG.reticle) {
        ctx.globalAlpha = 0.85;
        const rsz = rad * 1.9;
        ctx.drawImage(IMG.reticle, cx - rsz * 0.5, cy - rsz * 0.5, rsz, rsz);
      }
      // Precision glowing corner arc brackets
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = '#ffdfb0';
      ctx.lineWidth = 1.8;
      for (let q = 0; q < 4; q++) {
        const a0 = q * (Math.PI * 0.5) + 0.32;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 3, a0, a0 + 0.92);
        ctx.stroke();
      }
      // Crisp glowing crimson laser center pip
      ctx.fillStyle = '#ff543e';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (G.player.reloadT > 0) {
        const prog = 1 - G.player.reloadT / Math.max(0.01, G.player.reloadMax);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 8, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderRadar();
  }

  function drawJaggedLightning(c, x1, y1, x2, y2, color, lw) {
    const segs = 11;
    const dx = x2 - x1,
      dy = y2 - y1;
    const nx = -dy,
      ny = dx;
    const len = Math.hypot(dx, dy) || 1;
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const env = Math.sin(t * Math.PI);
      const jit = (Math.random() - 0.5) * 16 * env;
      pts.push({ x: x1 + dx * t + (nx / len) * jit, y: y1 + dy * t + (ny / len) * jit });
    }
    pts.push({ x: x2, y: y2 });

    const tracePath = () => {
      c.beginPath();
      c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
    };
    // Soft glowing outer plasma halo
    c.save();
    tracePath();
    c.strokeStyle = 'rgba(84, 216, 255, 0.28)';
    c.lineWidth = lw * 3.4;
    c.stroke();
    // Main electric ribbon + crisp hot white filament core
    tracePath();
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.stroke();
    tracePath();
    c.strokeStyle = '#ffffff';
    c.lineWidth = lw * 0.42;
    c.stroke();
    // Delicate forked plasma micro-branches for organic energy feel
    for (let b = 3; b < segs - 2; b += 4) {
      const p0 = pts[b];
      const ang = Math.atan2(dy, dx) + (b % 2 === 0 ? 0.55 : -0.55) + (Math.random() - 0.5) * 0.35;
      const bl = 18 + Math.random() * 18;
      c.beginPath();
      c.moveTo(p0.x, p0.y);
      c.lineTo(p0.x + Math.cos(ang) * bl * 0.55, p0.y + Math.sin(ang) * bl * 0.55);
      c.lineTo(p0.x + Math.cos(ang + 0.22) * bl, p0.y + Math.sin(ang + 0.22) * bl);
      c.strokeStyle = 'rgba(130, 245, 255, 0.72)';
      c.lineWidth = lw * 0.38;
      c.stroke();
    }
    c.restore();
  }

  function renderRadar() {
    const rw = radarCanvas.width,
      rh = radarCanvas.height;
    const sx = rw / G.map.COLS,
      sy = rh / G.map.ROWS;
    // Translucent phosphor CRT glass over painted scope.png!
    rctx.clearRect(0, 0, rw, rh);
    rctx.fillStyle = 'rgba(6, 22, 16, 0.52)';
    rctx.fillRect(0, 0, rw, rh);

    // Subtle CRT phosphor grid & range rings
    rctx.strokeStyle = 'rgba(84, 228, 174, 0.11)';
    rctx.lineWidth = 1;
    for (let x = 26; x < rw; x += 26) {
      rctx.beginPath();
      rctx.moveTo(x + 0.5, 0);
      rctx.lineTo(x + 0.5, rh);
      rctx.stroke();
    }
    for (let y = 26; y < rh; y += 26) {
      rctx.beginPath();
      rctx.moveTo(0, y + 0.5);
      rctx.lineTo(rw, y + 0.5);
      rctx.stroke();
    }

    // Explored bunker geometry in soft phosphor-emerald
    for (let r = 0; r < G.map.ROWS; r++) {
      for (let c = 0; c < G.map.COLS; c++) {
        if (!G.explored[r][c]) continue;
        rctx.fillStyle = G.map.grid[r][c] === 1 ? 'rgba(92, 182, 152, 0.52)' : 'rgba(26, 62, 52, 0.58)';
        rctx.fillRect(c * sx, r * sy, Math.ceil(sx), Math.ceil(sy));
      }
    }

    // Rotating phosphor radar sweep centered on player
    const px = (G.player.x / G.map.WORLD_W) * rw,
      py = (G.player.y / G.map.WORLD_H) * rh;
    const sweepA = (G.time * 1.9) % (Math.PI * 2);
    rctx.save();
    rctx.fillStyle = 'rgba(88, 245, 192, 0.14)';
    rctx.beginPath();
    rctx.moveTo(px, py);
    rctx.arc(px, py, 36, sweepA - 0.55, sweepA);
    rctx.closePath();
    rctx.fill();
    rctx.strokeStyle = 'rgba(110, 248, 200, 0.22)';
    rctx.beginPath();
    rctx.arc(px, py, 24, 0, Math.PI * 2);
    rctx.stroke();
    rctx.restore();

    // Blast doors
    for (const d of G.map.doors) {
      rctx.fillStyle = d.locked ? '#ff4a3d' : '#45f5a4';
      rctx.fillRect((d.x / G.map.TILE) * sx - 2, (d.y / G.map.TILE) * sy - 4, 4, 8);
    }
    // Pulsing objective beacon
    const obj = getActiveObjectivePos();
    if (obj) {
      const ox = (obj.x / G.map.WORLD_W) * rw,
        oy = (obj.y / G.map.WORLD_H) * rh;
      rctx.strokeStyle = 'rgba(248, 196, 82, 0.45)';
      rctx.beginPath();
      rctx.arc(ox, oy, 5.5 + Math.sin(G.time * 5) * 1.8, 0, Math.PI * 2);
      rctx.stroke();
      rctx.fillStyle = '#ffd166';
      rctx.beginPath();
      rctx.arc(ox, oy, 2.8, 0, Math.PI * 2);
      rctx.fill();
    }
    // Enemies within radar sensor range
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - G.player.x, e.y - G.player.y) > 660 && e.kind !== 'boss') continue;
      const ex = (e.x / G.map.WORLD_W) * rw,
        ey = (e.y / G.map.WORLD_H) * rh;
      rctx.fillStyle = e.kind === 'boss' ? '#ff9442' : '#ff5247';
      rctx.beginPath();
      rctx.arc(ex, ey, e.kind === 'boss' ? 3.2 : 1.9, 0, Math.PI * 2);
      rctx.fill();
    }
    // Player dot + flashlight heading tick
    rctx.strokeStyle = 'rgba(130, 255, 224, 0.85)';
    rctx.lineWidth = 1.5;
    rctx.beginPath();
    rctx.moveTo(px, py);
    rctx.lineTo(px + Math.cos(G.player.angle) * 10, py + Math.sin(G.player.angle) * 10);
    rctx.stroke();
    rctx.fillStyle = '#a2ffea';
    rctx.beginPath();
    rctx.arc(px, py, 2.8, 0, Math.PI * 2);
    rctx.fill();
  }

  function buildWeaponRack() {
    const rack = document.getElementById('weaponRack');
    rack.innerHTML = WEAPON_ORDER.map((wid) => {
      const w = WEAPONS[wid];
      const owned = G.player.owned[wid];
      const active = G.player.weapon === wid;
      return `<button class="w-slot ${owned ? 'owned' : ''} ${active ? 'active' : ''}" data-weapon="${wid}" title="${w.name} [${w.slot}]">
        <kbd>${w.slot}</kbd><img src="${w.icon}" alt="">
      </button>`;
    }).join('');
    rack.querySelectorAll('.w-slot').forEach((btn) => {
      btn.addEventListener('click', () => selectWeapon(btn.dataset.weapon));
    });
  }

  function selectWeapon(wid) {
    if (!G || !G.player.owned[wid] || G.player.weapon === wid) return;
    G.player.weapon = wid;
    G.player.reloadT = 0;
    buildWeaponRack();
  }

  function syncHUD() {
    const p = G.player;
    const w = WEAPONS[p.weapon];
    document.getElementById('hpFill').style.width = (p.hp / p.maxHp) * 100 + '%';
    document.getElementById('hpVal').textContent = Math.ceil(p.hp);
    document.getElementById('armorFill').style.width = (p.armor / p.maxArmor) * 100 + '%';
    document.getElementById('armorVal').textContent = Math.ceil(p.armor);
    document.getElementById('madFill').style.width = (p.psi / p.maxPsi) * 100 + '%';
    document.getElementById('madVal').textContent = Math.floor(p.psi);
    document.getElementById('killCount').textContent = String(G.kills);
    document.getElementById('weaponName').textContent = w.name;
    document.getElementById('magVal').textContent = p.mag[w.id];
    document.getElementById('resVal').textContent = w.inf ? '∞' : p.reserve[w.id];
    document.getElementById('reloadTag').hidden = p.reloadT <= 0;
    document.getElementById('grenVal').textContent = p.grenades;
    document.getElementById('chipGrenade').classList.toggle('cd', p.grenades <= 0);

    const psiBlocked = p.psiCD > 0 || p.psi < 30;
    const psiChip = document.getElementById('chipPsi');
    psiChip.classList.toggle('cd', psiBlocked);
    const psiTxt = p.psiCD > 0 ? Math.ceil(p.psiCD) + 'с' : '';
    document.getElementById('psiVal').textContent = psiTxt;

    const dashChip = document.getElementById('chipDash');
    if (dashChip) dashChip.classList.toggle('cd', p.dashCD > 0);
    document.getElementById('dashVal').textContent = p.dashCD > 0 ? Math.ceil(p.dashCD) + 'с' : '';

    const tGren = document.getElementById('tGrenVal');
    if (tGren) tGren.textContent = p.grenades;
    const tGrenBtn = document.getElementById('tGren');
    if (tGrenBtn) tGrenBtn.classList.toggle('cd', p.grenades <= 0);
    const tDashBtn = document.getElementById('tDash');
    if (tDashBtn) tDashBtn.classList.toggle('cd', p.dashCD > 0);
    const tPsiBtn = document.getElementById('tPsi');
    if (tPsiBtn) tPsiBtn.classList.toggle('cd', psiBlocked);
    const tPsi = document.getElementById('tPsiVal');
    if (tPsi) {
      tPsi.textContent = psiTxt;
      tPsi.hidden = !psiTxt;
    }
    const tSwapIco = document.getElementById('tSwapIco');
    if (tSwapIco && !tSwapIco.src.endsWith(w.icon.replace('../dist/', ''))) tSwapIco.src = w.icon;

    // Boss top-center health bar ONLY when engaging Juggernaut in Vault or direct line of sight
    const boss = G.enemies.find(
      (e) =>
        e.kind === 'boss' &&
        e.hp > 0 &&
        (G.zoneTriggers.vault || (e.alerted && SectorMap.hasLOS(G.map, p.x, p.y, e.x, e.y)))
    );
    const bossEl = document.getElementById('bossBar');
    if (boss) {
      bossEl.hidden = false;
      const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      document.getElementById('bossFill').style.width = pct + '%';
    } else {
      bossEl.hidden = true;
    }

    const tm = getNearbyTerminal();
    const ip = document.getElementById('interactPrompt');
    const tUse = document.getElementById('tUse');
    if (tm) {
      ip.hidden = false;
      tUse.hidden = false;
      document.getElementById('interactText').textContent = tm.prompt;
    } else {
      ip.hidden = true;
      tUse.hidden = true;
    }
  }

  function showEndOverlay(victory) {
    const ov = document.getElementById('endOverlay');
    document.getElementById('endKicker').textContent = victory ? 'СЕКТОР-04 ЗАЧИЩЕН' : 'НОСИТЕЛЬ ПОТЕРЯН';
    document.getElementById('endTitle').textContent = victory ? 'ПСИ-ЯДРО СТАБИЛИЗИРОВАНО' : 'КИБОРГ УНИЧТОЖЕН';
    document.getElementById('endDesc').textContent = victory
      ? 'Питание комплекса восстановлено, охрана ядра ликвидирована. Связь с внешним периметром открыта.'
      : 'ИИ «Нуль» инициирует сборку нового носителя. Можно немедленно повторить штурм Сектора-04.';
    const acc = G.shotsFired ? Math.round((G.shotsHit / G.shotsFired) * 100) : 0;
    const mins = Math.floor(G.time / 60);
    const secs = String(Math.floor(G.time % 60)).padStart(2, '0');
    document.getElementById('endStats').innerHTML = `
      <div class="stat-cell"><span>УНИЧТОЖЕНО</span><b>${G.kills}</b></div>
      <div class="stat-cell"><span>ТОЧНОСТЬ</span><b>${acc}%</b></div>
      <div class="stat-cell"><span>ГИЛЬЗ НА ПОЛУ</span><b>${G.shellsBaked}</b></div>
      <div class="stat-cell"><span>ВРЕМЯ ЗАЧИСТКИ</span><b>${mins}:${secs}</b></div>
    `;
    ov.hidden = false;
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - (lastT || ts)) / 1000));
    lastT = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function bindEvents() {
    window.addEventListener('keydown', (e) => {
      keys.add(e.code);
      if (!started) {
        if (e.code === 'Enter' || e.code === 'Space') startMission();
        return;
      }
      if (e.code === 'Digit1') selectWeapon('pistol');
      if (e.code === 'Digit2') selectWeapon('shotgun');
      if (e.code === 'Digit3') selectWeapon('rifle');
      if (e.code === 'Digit4') selectWeapon('arc');
      if (e.code === 'Digit5') selectWeapon('plasma');
      if (e.code === 'KeyR') startReload();
      if (e.code === 'KeyQ') castPsiShock();
      if (e.code === 'KeyG') throwGrenade();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
      if (e.code === 'KeyE') tryInteract();
      if (e.code === 'KeyF') {
        G.player.torch = !G.player.torch;
        document.getElementById('btnTorch').classList.toggle('on', G.player.torch);
      }
      if (e.code === 'KeyM') {
        const m = AudioFX.toggleMute();
        document.getElementById('btnMute').classList.toggle('on', !m);
        const ico = document.getElementById('muteIco');
        if (ico) ico.src = m ? 'vendor/ui/icons/mute.png' : 'vendor/ui/icons/sound.png';
      }
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (G && started && !G.dead && !G.victory && !touchMove.active && !touchFireDown) {
        mouse.worldX = mouse.x + G.camX;
        mouse.worldY = mouse.y + G.camY;
        G.player.angle = Math.atan2(mouse.worldY - G.player.y, mouse.worldX - G.player.x);
      }
    });
    canvas.addEventListener('mousedown', (e) => {
      AudioFX.ensure();
      if (!started) return;
      if (e.button === 0) mouse.down = true;
      if (e.button === 2) castPsiShock();
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) mouse.down = false;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!started) return;
        const owned = WEAPON_ORDER.filter((id) => G.player.owned[id]);
        if (owned.length < 2) return;
        const idx = owned.indexOf(G.player.weapon);
        const next = owned[(idx + (e.deltaY > 0 ? 1 : -1) + owned.length) % owned.length];
        selectWeapon(next);
      },
      { passive: true }
    );

    document.getElementById('btnStart').addEventListener('click', startMission);
    document.getElementById('btnRestart').addEventListener('click', restartMission);
    document.getElementById('btnTorch').addEventListener('click', () => {
      G.player.torch = !G.player.torch;
      document.getElementById('btnTorch').classList.toggle('on', G.player.torch);
    });
    const toggleSoundAll = () => {
      const m = AudioFX.toggleMute();
      const src = m ? 'vendor/ui/icons/mute.png' : 'vendor/ui/icons/sound.png';
      document.getElementById('btnMute').classList.toggle('on', !m);
      const tbtn = document.getElementById('btnTitleMute');
      if (tbtn) tbtn.classList.toggle('on', !m);
      const ico = document.getElementById('muteIco');
      if (ico) ico.src = src;
      const tico = document.getElementById('titleMuteIco');
      if (tico) tico.src = src;
    };
    document.getElementById('btnMute').addEventListener('click', toggleSoundAll);
    const titleMuteBtn = document.getElementById('btnTitleMute');
    if (titleMuteBtn) titleMuteBtn.addEventListener('click', toggleSoundAll);

    // Touch controls bindings
    const stick = document.getElementById('moveStick');
    const knob = stick.querySelector('.stick-knob');
    const updateStick = (clientX, clientY) => {
      const r = stick.getBoundingClientRect();
      const cx = r.left + r.width / 2,
        cy = r.top + r.height / 2;
      const dx = clientX - cx,
        dy = clientY - cy;
      const maxR = r.width * 0.42;
      const d = Math.hypot(dx, dy);
      const clamped = Math.min(maxR, d);
      const nx = d > 1 ? (dx / d) * (clamped / maxR) : 0;
      const ny = d > 1 ? (dy / d) * (clamped / maxR) : 0;
      touchMove.dx = nx;
      touchMove.dy = ny;
      knob.style.transform = `translate(${nx * maxR}px, ${ny * maxR}px)`;
    };
    stick.addEventListener('pointerdown', (e) => {
      AudioFX.ensure();
      touchMove.active = true;
      touchMove.id = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    stick.addEventListener('pointermove', (e) => {
      if (touchMove.active && e.pointerId === touchMove.id) updateStick(e.clientX, e.clientY);
    });
    const endStick = (e) => {
      if (e.pointerId === touchMove.id) {
        touchMove.active = false;
        touchMove.dx = 0;
        touchMove.dy = 0;
        knob.style.transform = '';
      }
    };
    stick.addEventListener('pointerup', endStick);
    stick.addEventListener('pointercancel', endStick);

    const tFire = document.getElementById('tFire');
    tFire.addEventListener('pointerdown', () => {
      AudioFX.ensure();
      touchFireDown = true;
    });
    tFire.addEventListener('pointerup', () => (touchFireDown = false));
    tFire.addEventListener('pointercancel', () => (touchFireDown = false));
    document.getElementById('tDash').addEventListener('click', triggerDash);
    document.getElementById('tGren').addEventListener('click', throwGrenade);
    document.getElementById('tPsi').addEventListener('click', castPsiShock);
    document.getElementById('tUse').addEventListener('click', tryInteract);
    document.getElementById('tSwap').addEventListener('click', () => {
      const owned = WEAPON_ORDER.filter((id) => G.player.owned[id]);
      if (owned.length < 2) return;
      selectWeapon(owned[(owned.indexOf(G.player.weapon) + 1) % owned.length]);
    });
  }

  function startMission() {
    AudioFX.ensure();
    started = true;
    document.getElementById('titleOverlay').hidden = true;
    document.getElementById('hud').hidden = false;
    buildWeaponRack();
    updateMissionText();
    syncHUD();
  }

  function restartMission() {
    document.getElementById('endOverlay').hidden = true;
    G = newGameState();
    started = true;
    document.getElementById('hud').hidden = false;
    buildWeaponRack();
    updateMissionText();
    syncHUD();
  }

  async function init() {
    await loadAllAssets();
    G = newGameState();
    bindEvents();
    running = true;
    requestAnimationFrame(loop);

    // Clean QA / debug API
    window.V2Game = {
      getState: () => G,
      start: startMission,
      selectWeapon,
      fire: fireWeapon,
      castPsi: castPsiShock,
      grenade: throwGrenade,
      interact: tryInteract,
      explode: triggerExplosion,
      snapCamera: () => {
        const vw = canvas.clientWidth || window.innerWidth;
        const vh = canvas.clientHeight || window.innerHeight;
        G.camX = Math.max(0, Math.min(G.map.WORLD_W - vw, G.player.x - vw * 0.5));
        G.camY = Math.max(0, Math.min(G.map.WORLD_H - vh, G.player.y - vh * 0.5));
      }
    };
  }

  init();
})();
