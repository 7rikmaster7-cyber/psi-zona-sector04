'use strict';
/* Psy-Zone v2.5: AAA 2.5D Alien Shooter / Roguelite Action RPG Engine.
 * Features: 3 Modes (Sector-04 Campaign, Survival Waves, Daily Mutators), 3 Cyber-Classes,
 * Permanent Armory & Cyber-Lab Meta-Progression, 20 In-Run Level-Up Perk Modules, 7 Weapons
 * (incl. Rotary Minigun & Flamethrower), Auto-Turret [V], Orbital Psi-Blades, Combo Multiplier,
 * Elites, Kamikaze Bombers, Multi-Phase Boss Mortars, Real-Time Raycast Shadows & Layered Audio. */
(() => {
  const WEAPONS = {
    pistol: {
      id: 'pistol',
      slot: 1,
      name: 'ПМ-8 «Импульс»',
      icon: 'vendor/ui/items/pistol.png',
      dmg: 22,
      pellets: 1,
      spread: 0.03,
      cd: 0.21,
      mag: 12,
      reload: 0.95,
      inf: true,
      kb: 95,
      shake: 2.8,
      range: 490,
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
      dmg: 16,
      pellets: 8,
      spread: 0.21,
      cd: 0.60,
      mag: 6,
      reload: 1.4,
      inf: false,
      kb: 240,
      shake: 7.4,
      range: 345,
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
      dmg: 20,
      pellets: 1,
      spread: 0.05,
      cd: 0.092,
      mag: 32,
      reload: 1.3,
      inf: false,
      kb: 85,
      shake: 3.2,
      range: 570,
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
      dmg: 38,
      pellets: 1,
      spread: 0.025,
      cd: 0.24,
      mag: 16,
      reload: 1.4,
      inf: false,
      kb: 115,
      shake: 4.0,
      range: 540,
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
      dmg: 76,
      pellets: 1,
      spread: 0.015,
      cd: 0.40,
      mag: 10,
      reload: 1.5,
      inf: false,
      kb: 200,
      shake: 6.2,
      range: 560,
      tracer: '#e879f9',
      flashRgb: '225, 118, 255',
      flashR: 360,
      splash: 95,
      casing: false
    },
    minigun: {
      id: 'minigun',
      slot: 6,
      name: 'Миниган «Вулкан»',
      icon: 'vendor/ui/items/smg.png',
      assetIcon: 'icon_minigun',
      dmg: 16,
      pellets: 1,
      spread: 0.085,
      cd: 0.052,
      mag: 90,
      reload: 1.9,
      inf: false,
      kb: 65,
      shake: 2.6,
      range: 560,
      tracer: '#ffd670',
      flashRgb: '255, 194, 88',
      flashR: 330,
      casing: true
    },
    flame: {
      id: 'flame',
      slot: 7,
      name: 'Огнемёт «Инферно»',
      icon: 'vendor/ui/items/barrel.png',
      assetIcon: 'icon_flame',
      dmg: 14,
      pellets: 2,
      spread: 0.16,
      cd: 0.068,
      mag: 60,
      reload: 1.55,
      inf: false,
      kb: 38,
      shake: 1.6,
      range: 255,
      tracer: '#ff7a2f',
      flashRgb: '255, 128, 42',
      flashR: 340,
      flame: true,
      casing: false
    }
  };
  const WEAPON_ORDER = ['pistol', 'shotgun', 'rifle', 'arc', 'plasma', 'minigun', 'flame'];

  const ENEMY_SPECS = {
    stalker: { hp: 46, spd: 132, r: 17, w: 66, dmg: 12, range: 36, mech: false, xp: 14, cr: 5 },
    warg: { hp: 56, spd: 176, r: 17, w: 74, dmg: 14, range: 38, mech: true, xp: 18, cr: 7 },
    bomber: { hp: 44, spd: 162, r: 18, w: 68, dmg: 26, range: 44, mech: false, bomber: true, xp: 24, cr: 10 },
    echo: { hp: 64, spd: 96, r: 17, w: 66, dmg: 13, range: 320, ranged: 'psi', mech: false, xp: 22, cr: 9 },
    drone: { hp: 68, spd: 112, r: 18, w: 64, dmg: 10, range: 340, ranged: 'laser', mech: true, xp: 24, cr: 10 },
    guard: { hp: 88, spd: 94, r: 18, w: 72, dmg: 11, range: 360, ranged: 'bullet', mech: false, xp: 26, cr: 11 },
    boss: { hp: 580, spd: 74, r: 36, w: 184, dmg: 22, range: 430, ranged: 'boss', mech: true, xp: 140, cr: 95 }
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

  // Live state
  let G = null;
  let running = false;
  let started = false;
  let paused = false;
  let lastT = 0;
  let hitstopT = 0;
  let activeHubTab = 'deploy';
  let activeArmorySub = 'lab';
  let pendingChoices = [];
  let rerollsLeft = 1;

  // Input state
  const keys = new Set();
  const mouse = { x: 640, y: 360, down: false, worldX: 0, worldY: 0 };
  const touchMove = { active: false, id: null, dx: 0, dy: 0 };
  let touchFireDown = false;

  function weaponIconUrl(w) {
    if (w.assetIcon && globalThis.V2Assets && globalThis.V2Assets[w.assetIcon]) {
      return globalThis.V2Assets[w.assetIcon].url;
    }
    return w.icon;
  }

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
      ['nameplate', 'vendor/overhead/nameplate.webp'],
      ['energy_ring', 'vendor/overhead/energy-ring.webp'],
      ['drop_credit', 'vendor/ui/items/scrap.png'],
      ['drop_crystal', 'vendor/ui/items/shard.png'],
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

  // Bake seamless floor tiles (ZERO mirror seams!), wall AO, stencils, hazard markings & breach craters
  function bakeWorldFloor(map) {
    const T = map.TILE;
    floorCanvas = document.createElement('canvas');
    floorCanvas.width = map.WORLD_W;
    floorCanvas.height = map.WORLD_H;
    const fx = floorCanvas.getContext('2d');

    fx.fillStyle = '#090d11';
    fx.fillRect(0, 0, map.WORLD_W, map.WORLD_H);

    // 1. Continuous world-space seamless poured bunker concrete (ZERO square tile grid seams!)
    if (IMG.floor_poured) {
      const pat = fx.createPattern(IMG.floor_poured, 'repeat');
      fx.fillStyle = pat;
      fx.fillRect(0, 0, map.WORLD_W, map.WORLD_H);
    } else {
      fx.fillStyle = '#32363a';
      fx.fillRect(0, 0, map.WORLD_W, map.WORLD_H);
    }

    // 1a. Subtle organic battle-worn decals scattered irregularly across floor (oil puddles, scorches, aggregate wear, rust — ZERO aligned tile grid!)
    for (let i = 0; i < 68; i++) {
      const h = ((i + 11) * 2654435761) >>> 0;
      const dx = (h % Math.max(128, map.WORLD_W - 128)) + 64;
      const dy = ((h >>> 11) % Math.max(128, map.WORLD_H - 128)) + 64;
      const rr = 34 + (h % 72);
      const kind = i % 4;
      const g = fx.createRadialGradient(dx, dy, 4, dx, dy, rr);
      if (kind === 0) {
        g.addColorStop(0, 'rgba(6, 12, 16, 0.48)');
        g.addColorStop(0.62, 'rgba(10, 18, 22, 0.26)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (kind === 1) {
        g.addColorStop(0, 'rgba(18, 13, 9, 0.40)');
        g.addColorStop(0.55, 'rgba(30, 22, 15, 0.18)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (kind === 2) {
        g.addColorStop(0, 'rgba(184, 174, 154, 0.12)');
        g.addColorStop(0.65, 'rgba(148, 140, 126, 0.05)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        g.addColorStop(0, 'rgba(56, 34, 18, 0.26)');
        g.addColorStop(0.58, 'rgba(28, 18, 12, 0.10)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      fx.save();
      fx.translate(dx, dy);
      fx.rotate(((h >>> 5) % 628) / 100);
      fx.scale(1.0 + ((h >>> 2) % 45) / 100, 0.68 + ((h >>> 8) % 42) / 100);
      fx.fillStyle = g;
      fx.beginPath();
      fx.arc(0, 0, rr, 0, Math.PI * 2);
      fx.fill();
      fx.restore();
    }

    // 1b. Subtle non-grid organic concrete crack branches & scattered blast pockmarks
    fx.save();
    fx.strokeStyle = 'rgba(10, 12, 14, 0.34)';
    fx.lineWidth = 1.4;
    for (let i = 0; i < 36; i++) {
      const h = ((i + 37) * 2246822519) >>> 0;
      let cx = (h % Math.max(128, map.WORLD_W - 128)) + 64;
      let cy = ((h >>> 10) % Math.max(128, map.WORLD_H - 128)) + 64;
      let ang = ((h >>> 4) % 628) / 100;
      fx.beginPath();
      fx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        ang += (((h >>> (s * 5)) & 15) - 7.5) * 0.08;
        cx += Math.cos(ang) * (14 + ((h >>> s) % 16));
        cy += Math.sin(ang) * (14 + ((h >>> (s + 3)) % 16));
        fx.lineTo(cx, cy);
      }
      fx.stroke();
    }
    fx.restore();

    // 2. Soft feathered Ambient Occlusion along bunker walls (zero harsh rectangular shadow strips under pillars!)
    for (let r = 0; r < map.ROWS; r++) {
      for (let c = 0; c < map.COLS; c++) {
        if (map.grid[r][c] === 1) continue;
        const x = c * T,
          y = r * T;
        const isIsolated = (wc, wr) =>
          SectorMap.isWallTile(map.grid, wc, wr) &&
          !SectorMap.isWallTile(map.grid, wc - 1, wr) &&
          !SectorMap.isWallTile(map.grid, wc + 1, wr) &&
          !SectorMap.isWallTile(map.grid, wc, wr - 1) &&
          !SectorMap.isWallTile(map.grid, wc, wr + 1);
        if (SectorMap.isWallTile(map.grid, c, r - 1)) {
          const soft = isIsolated(c, r - 1);
          const a = soft ? 0.26 : 0.42;
          const g = fx.createLinearGradient(0, y, 0, y + (soft ? 16 : 22));
          g.addColorStop(0, `rgba(0,0,0,${a})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y, T, soft ? 16 : 22);
        }
        if (SectorMap.isWallTile(map.grid, c, r + 1) && !isIsolated(c, r + 1)) {
          const g = fx.createLinearGradient(0, y + T, 0, y + T - 14);
          g.addColorStop(0, 'rgba(0,0,0,0.32)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y + T - 14, T, 14);
        }
        if (SectorMap.isWallTile(map.grid, c - 1, r) && !isIsolated(c - 1, r)) {
          const g = fx.createLinearGradient(x, 0, x + 16, 0);
          g.addColorStop(0, 'rgba(0,0,0,0.34)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x, y, 16, T);
        }
        if (SectorMap.isWallTile(map.grid, c + 1, r) && !isIsolated(c + 1, r)) {
          const g = fx.createLinearGradient(x + T, 0, x + T - 16, 0);
          g.addColorStop(0, 'rgba(0,0,0,0.32)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fx.fillStyle = g;
          fx.fillRect(x + T - 16, y, 16, T);
        }
      }
    }

    // 3. Stenciled zone markings (campaign corridor edges only — never under Survival center combat!) & hazard stripes
    fx.save();
    if (map.mode !== 'survival') {
      fx.font = '800 26px Oswald, Impact, sans-serif';
      fx.textAlign = 'center';
      fx.fillStyle = 'rgba(214, 182, 108, 0.11)';
      for (const st of map.stencils || []) {
        fx.fillText(st.text, st.x, st.y);
      }
    }

    const drawHazard = (hx, hy, hw, hh) => {
      fx.save();
      fx.beginPath();
      fx.rect(hx, hy, hw, hh);
      fx.clip();
      fx.fillStyle = 'rgba(202, 148, 38, 0.30)';
      fx.fillRect(hx, hy, hw, hh);
      fx.fillStyle = 'rgba(14, 16, 18, 0.48)';
      for (let i = -hh; i < hw + hh; i += 18) {
        fx.beginPath();
        fx.moveTo(hx + i, hy);
        fx.lineTo(hx + i + 9, hy);
        fx.lineTo(hx + i - hh + 9, hy + hh);
        fx.lineTo(hx + i - hh, hy + hh);
        fx.closePath();
        fx.fill();
      }
      // Soft weathered concrete fade at both ends so markings blend naturally into floor (ZERO sharp hard cut-off!)
      if (hw > hh) {
        const gL = fx.createLinearGradient(hx, 0, hx + 26, 0);
        gL.addColorStop(0, 'rgba(34, 38, 42, 0.92)');
        gL.addColorStop(1, 'rgba(34, 38, 42, 0)');
        fx.fillStyle = gL;
        fx.fillRect(hx, hy, 26, hh);
        const gR = fx.createLinearGradient(hx + hw, 0, hx + hw - 26, 0);
        gR.addColorStop(0, 'rgba(34, 38, 42, 0.92)');
        gR.addColorStop(1, 'rgba(34, 38, 42, 0)');
        fx.fillStyle = gR;
        fx.fillRect(hx + hw - 26, hy, 26, hh);
      } else {
        const gT = fx.createLinearGradient(0, hy, 0, hy + 24);
        gT.addColorStop(0, 'rgba(34, 38, 42, 0.92)');
        gT.addColorStop(1, 'rgba(34, 38, 42, 0)');
        fx.fillStyle = gT;
        fx.fillRect(hx, hy, hw, 24);
        const gB = fx.createLinearGradient(0, hy + hh, 0, hy + hh - 24);
        gB.addColorStop(0, 'rgba(34, 38, 42, 0.92)');
        gB.addColorStop(1, 'rgba(34, 38, 42, 0)');
        fx.fillStyle = gB;
        fx.fillRect(hx, hy + hh - 24, hw, 24);
      }
      fx.restore();
    };
    if (map.mode !== 'survival') {
      drawHazard(27.25 * T, 15 * T, 14, 2 * T);
      drawHazard(29.02 * T, 15 * T, 14, 2 * T);
      drawHazard(19 * T, 9.7 * T, 4 * T, 12);
    }
    fx.restore();

    // 4. Mutant breach craters (layered broken concrete & rebar HD crater — ZERO pitch-black void!)
    if (IMG.breach_hd || IMG.breach_hole) {
      const tex = IMG.breach_hd || IMG.breach_hole;
      map.breaches.forEach((br, idx) => {
        const sz = 92 + ((idx * 13) % 16);
        const rot = br.rot != null ? br.rot : idx * 1.57 + 0.32;
        fx.save();
        fx.translate(br.x, br.y);
        fx.rotate(rot);
        fx.drawImage(tex, -sz / 2, -sz / 2, sz, sz);
        fx.restore();
      });
    }

    decalCanvas = document.createElement('canvas');
    decalCanvas.width = map.WORLD_W;
    decalCanvas.height = map.WORLD_H;
    decalCtx = decalCanvas.getContext('2d');
  }

  function makeEnemy(kind, x, y, id, alerted = false, elite = false, hpScale = 1, dmgScale = 1) {
    const safeKind = ENEMY_SPECS[kind] ? kind : 'stalker';
    const s = ENEMY_SPECS[safeKind];
    const eMult = elite ? 2.4 : 1.0;
    const maxHp = Math.round(s.hp * hpScale * eMult);
    return {
      id,
      kind: safeKind,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      r: elite ? Math.round(s.r * 1.16) : s.r,
      w: elite ? Math.round(s.w * 1.22) : s.w,
      hp: maxHp,
      maxHp,
      spd: s.spd * (elite ? 1.08 : 1.0),
      dmg: Math.round(s.dmg * dmgScale * (elite ? 1.28 : 1.0)),
      range: s.range,
      ranged: s.ranged || null,
      mech: s.mech,
      bomber: !!s.bomber,
      elite,
      xp: Math.round(s.xp * (elite ? 2.8 : 1)),
      cr: Math.round(s.cr * (elite ? 3.2 : 1)),
      phase: Math.random(),
      alerted,
      attackCD: 0.45 + Math.random() * 0.75,
      mortarCD: 3.4,
      flashT: 0,
      freezeT: 0,
      burnT: 0,
      burnTick: 0,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      hitAt: -10
    };
  }

  function newGameState() {
    const save = Meta.get();
    const mods = Meta.getComputedModifiers();
    const mode = save.selectedMode || 'campaign';
    const dailyMut = mode === 'daily' ? mods.daily : null;
    const map = SectorMap.create(mode, dailyMut);
    bakeWorldFloor(map);

    const explored = Array.from({ length: map.ROWS }, () => new Uint8Array(map.COLS));
    if (mode === 'survival') {
      // Reveal the whole open Survival Reactor Arena cleanly on the tactical CRT radar!
      for (let r = 0; r < map.ROWS; r++) for (let c = 0; c < map.COLS; c++) explored[r][c] = 1;
    }

    const owned = { ...mods.unlockedWeapons, pistol: true };
    let startWeapon = 'pistol';
    if (dailyMut && dailyMut.startWeapon) {
      owned[dailyMut.startWeapon] = true;
      startWeapon = dailyMut.startWeapon;
    } else if (owned.minigun) startWeapon = 'minigun';
    else if (owned.flame) startWeapon = 'flame';
    else if (owned.rifle) startWeapon = 'rifle';
    else if (owned.shotgun) startWeapon = 'shotgun';

    const mag = {};
    const reserve = {};
    for (const id of WEAPON_ORDER) {
      const w = WEAPONS[id];
      const scaledMag = Math.max(w.mag, Math.round(w.mag * mods.magMult));
      mag[id] = scaledMag;
      reserve[id] = w.inf ? 999 : scaledMag * 4;
    }

    const player = {
      x: map.playerSpawn.x,
      y: map.playerSpawn.y,
      vx: 0,
      vy: 0,
      angle: -Math.PI * 0.42,
      r: 16,
      hp: mods.maxHp,
      maxHp: mods.maxHp,
      armor: mods.maxArmor,
      maxArmor: mods.maxArmor,
      psi: mods.maxPsi,
      maxPsi: mods.maxPsi,
      psiPow: mods.psiPow,
      weapon: startWeapon,
      owned,
      mag,
      reserve,
      fireCD: 0,
      reloadT: 0,
      reloadMax: 0,
      grenades: mods.startGrenades,
      hasPsi: true,
      psiCD: 0,
      dashCD: 0,
      dashT: 0,
      dashDx: 0,
      dashDy: 0,
      hasTurret: mods.hasTurret,
      turretCD: 0,
      invT: 0,
      lastHitT: -10,
      torch: true,
      kick: 0,
      shootAnimT: 0,
      psiAnimT: 0,
      phase: 0,
      level: 1,
      xp: 0,
      xpNext: 75,
      vampCount: 0,
      orbitalAngle: 0
    };

    const diff = mods.diff;
    const eliteChance = diff.eliteChance * (dailyMut && dailyMut.blackout ? 2.0 : 1.0);
    const enemyDmgScale = diff.enemyDmg * (dailyMut ? dailyMut.enemyDmgMult : 1.0);
    const enemies = map.initialSpawns.map((sp, i) => {
      const isElite = sp.kind !== 'boss' && sp.kind !== 'bomber' && i > 3 && Math.random() < eliteChance;
      return makeEnemy(sp.kind, sp.x, sp.y, i + 1, false, isElite, diff.enemyHp, enemyDmgScale);
    });

    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    const g = {
      mode,
      mods,
      dailyMut,
      build: Perks.createBuild(),
      map,
      explored,
      player,
      enemies,
      nextEid: enemies.length + 20,
      projectiles: [],
      grenades: [],
      tracers: [],
      arcs: [],
      explosions: [],
      firePools: [],
      flames: [],
      turrets: [],
      mortars: [],
      drops: [],
      dropPods: [],
      ghosts: [],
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
      camX: Math.max(0, Math.min(map.WORLD_W - vw, player.x - vw * 0.5)),
      camY: Math.max(0, Math.min(map.WORLD_H - vh, player.y - vh * 0.5)),
      camZoom: vw >= 1000 ? 1.24 : 1.0,
      shake: 0,
      hurtFlash: 0,
      muzzleFlash: { life: 0, max: 0.08, x: 0, y: 0, radius: 280, rgb: '255, 200, 120' },
      powerOn: mode === 'survival' ? true : false,
      bossDead: false,
      victory: false,
      dead: false,
      time: 0,
      kills: 0,
      elitesKilled: 0,
      bossesKilled: 0,
      shotsFired: 0,
      shotsHit: 0,
      shellsBaked: 0,
      creditsEarned: 0,
      crystalsEarned: 0,
      combo: 0,
      comboT: 0,
      bestCombo: 0,
      wave: mode === 'survival' ? 1 : 0,
      waveSpawnLeft: 0,
      waveTimer: 0,
      waveIntermission: mode === 'survival' ? 1.2 : 0,
      radioText: '',
      radioTimer: 0,
      zoneTriggers: { west: false, hall: false, east: false, vault: false }
    };

    if (mode === 'survival') {
      showRadio('Реакторный зал! Продержись против волн орды и собирай капсулы.', 5.0);
    } else if (mode === 'daily' && dailyMut) {
      showRadio(`Контракт дня: ${dailyMut.name}. Зачисти Хранилище Пси\u2011Ядра!`, 5.5);
    } else {
      showRadio('Питание отключено — запусти генератор на севере.', 5.5);
    }
    return g;
  }

  function showRadio(text, dur = 4.6) {
    if (!G) return;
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
  }

  function addFloat(x, y, text, color = '#fff2c2', size = 14) {
    G.floats.push({ x, y, text, color, size, life: 0.85, max: 0.85 });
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
    const tex = kind === 'echo' ? IMG.vfx_psisplat : kind === 'mech' ? IMG.vfx_scorch : IMG.vfx_blood;
    const sz = (big ? 78 : 42) * (0.82 + Math.random() * 0.36);
    decalCtx.save();
    decalCtx.translate(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14);
    decalCtx.rotate(Math.random() * Math.PI * 2);
    decalCtx.globalAlpha = big ? 0.88 : 0.72;
    if (tex) decalCtx.drawImage(tex, -sz / 2, -sz / 2, sz, sz);
    decalCtx.restore();
  }

  function bakeScorch(x, y, r) {
    if (!decalCtx) return;
    const sz = r * 1.45;
    decalCtx.save();
    decalCtx.translate(x, y);
    decalCtx.rotate(Math.random() * Math.PI * 2);
    decalCtx.globalAlpha = 0.76;
    if (IMG.vfx_scorch) decalCtx.drawImage(IMG.vfx_scorch, -sz / 2, -sz / 2, sz, sz);
    decalCtx.restore();
  }

  function bakeCasing(c) {
    if (!decalCtx) return;
    G.shellsBaked++;
    decalCtx.save();
    decalCtx.translate(c.x, c.y);
    decalCtx.rotate(c.rot);
    decalCtx.fillStyle = '#d7b45c';
    decalCtx.fillRect(-3.2, -1.2, 6.4, 2.4);
    decalCtx.fillStyle = '#fff1b8';
    decalCtx.fillRect(-2.0, -0.7, 3.0, 0.9);
    decalCtx.restore();
  }

  function bakeCorpse(d) {
    if (!decalCtx) return;
    decalCtx.save();
    decalCtx.translate(d.x, d.y);
    decalCtx.globalAlpha = 0.68;
    if (d.kind === 'bomber' && IMG.enemy_bomber) {
      decalCtx.rotate(d.angle);
      decalCtx.drawImage(IMG.enemy_bomber, -d.w * 0.48, -d.w * 0.44, d.w * 0.96, d.w * 0.88);
    } else {
      drawActorSprite(decalCtx, d.kind, d.phase, d.angle, d.w, 0);
    }
    decalCtx.restore();
  }

  function spawnCasing(x, y, angle) {
    const ejectA = angle + Math.PI * 0.52 + (Math.random() - 0.5) * 0.45;
    const spd = 70 + Math.random() * 65;
    G.casings.push({
      x,
      y,
      vx: Math.cos(ejectA) * spd,
      vy: Math.sin(ejectA) * spd,
      z: 16,
      vz: 65 + Math.random() * 45,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 24,
      bounces: 0
    });
    AudioFX.casing();
  }

  function spawnLootDrops(e) {
    const comboBonus = 1 + Math.min(7, G.combo) * 0.14;
    const xpVal = Math.max(8, Math.round(e.xp * G.mods.xpMult * G.build.lootMult));
    const crVal = Math.max(3, Math.round(e.cr * G.mods.creditMult * G.build.lootMult * comboBonus));
    const pop = (kind, amount, count = 1) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 65 + Math.random() * 80;
        G.drops.push({
          kind,
          val: Math.max(1, Math.round(amount / count)),
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 24
        });
      }
    };
    pop('xp', xpVal, e.kind === 'boss' ? 6 : e.elite ? 3 : 1);
    pop('credit', crVal, e.kind === 'boss' ? 5 : e.elite ? 2 : 1);
    if (e.elite) pop('crystal', 1, 1);
    if (e.kind === 'boss') pop('crystal', 3, 3);
  }

  function addXP(amount) {
    const p = G.player;
    p.xp += amount;
    if (p.xp >= p.xpNext && !G.dead && !G.victory) {
      p.xp -= p.xpNext;
      p.level++;
      p.xpNext = Math.round(p.xpNext * 1.32 + 30);
      Meta.recordContractProgress('levels', 1);
      openLevelUpModal();
    }
  }

  function openLevelUpModal() {
    if (!G || G.dead || G.victory) return;
    paused = true;
    mouse.down = false;
    touchFireDown = false;
    rerollsLeft = 1;
    AudioFX.levelUp();
    renderLevelUpChoices();
    document.getElementById('lvlUpTitle').textContent = `УРОВЕНЬ ${G.player.level} — ВЫБЕРИ МОДУЛЬ`;
    document.getElementById('levelUpOverlay').hidden = false;
    document.getElementById('hud').classList.add('modal-dim');
    syncHUD();
  }

  function renderLevelUpChoices() {
    const luck = (Meta.get().upgrades.loot || 0) * 0.14;
    pendingChoices = Perks.rollChoices(G.build, 3, luck);
    const grid = document.getElementById('perkChoices');
    grid.innerHTML = pendingChoices
      .map((pk, idx) => {
        const rar = Perks.RARITY[pk.rarity];
        const cur = G.build.ranks[pk.id] || 0;
        return `<button class="perk-card ${pk.rarity}" data-perk="${pk.id}">
          <div class="perk-top">
            <span class="perk-rar" style="color:${rar.color}">${rar.label}</span>
            <kbd title="Клавиша ${idx + 1}">[${idx + 1}]</kbd>
          </div>
          <div class="perk-ico-wrap"><img src="${pk.icon}" alt=""></div>
          <div class="perk-name">${pk.name}</div>
          <div class="perk-desc">${pk.desc}</div>
          <div class="perk-foot"><span>Ранг ${cur + 1} / ${pk.maxRank}</span></div>
        </button>`;
      })
      .join('');
    grid.querySelectorAll('.perk-card').forEach((btn) => {
      btn.addEventListener('click', () => choosePerk(btn.dataset.perk));
    });
    const rb = document.getElementById('btnReroll');
    rb.disabled = rerollsLeft <= 0;
    const v2a = globalThis.V2Assets || {};
    const rIco = v2a.ico_reload ? `<img src="${v2a.ico_reload.url}" alt="" />` : '';
    rb.innerHTML = rerollsLeft > 0 ? `${rIco}<span>ОБНОВИТЬ (${rerollsLeft})</span>` : 'ОБНОВЛЕНИЙ НЕТ';
  }

  function choosePerk(perkId) {
    if (!G || !paused) return;
    const spec = Perks.applyPerk(perkId, G.build, G.player);
    if (spec) {
      AudioFX.pickup();
      addFloat(G.player.x, G.player.y - 24, '+ ' + spec.name.toUpperCase(), '#7ef7eb', 15);
    }
    document.getElementById('levelUpOverlay').hidden = true;
    document.getElementById('hud').classList.remove('modal-dim');
    paused = false;
    lastT = performance.now();
    syncHUD();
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
        if (e.kind === 'boss' && G.mode !== 'survival' && !G.zoneTriggers.vault && !SectorMap.hasLOS(G.map, x, y, e.x, e.y)) {
          continue;
        }
        e.alerted = true;
      }
    }
  }

  function spawnFirePool(x, y, r = 74, dur = 4.8) {
    G.firePools.push({ x, y, r, life: dur, max: dur, tick: 0 });
  }

  function triggerExplosion(x, y, radius, dmg, color = '255, 138, 52', fromPlayer = true) {
    const finalDmg = fromPlayer ? dmg * G.mods.blastMult : dmg;
    AudioFX.explosion(radius > 140 ? 1.2 : 0.92);
    G.shake = Math.min(18, Math.max(G.shake, radius > 140 ? 14 : 9));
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
    addSparks(x, y, '#ffcc66', 24, 250);
    if (fromPlayer && G.build.napalmLvl > 0 && radius >= 110) {
      spawnFirePool(x, y, 76 + G.build.napalmLvl * 16, 4.8 + G.build.napalmLvl);
    }

    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist < radius + e.r) {
        const falloff = 1 - (dist / (radius + e.r)) * 0.55;
        const a = Math.atan2(e.y - y, e.x - x);
        damageEnemy(e, finalDmg * falloff, a, 270 * falloff, true, false);
      }
    }

    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      if (Math.hypot(b.x - x, b.y - y) < radius * 0.95) {
        b.hp = 0;
        SectorMap.rebuildOccluderSegments(G.map);
        Meta.recordContractProgress('barrels', 1);
        setTimeout(() => {
          if (G && !G.dead) triggerExplosion(b.x, b.y, 155, 155);
        }, 90);
      }
    }

    for (const cr of G.map.crates) {
      if (cr.hp <= 0) continue;
      if (Math.hypot(cr.x - x, cr.y - y) < radius) damageCrate(cr, 999);
    }

    const pd = Math.hypot(G.player.x - x, G.player.y - y);
    if (pd < radius * 0.72) {
      damagePlayer(Math.round((fromPlayer ? 24 : 32) * (1 - pd / (radius * 0.72))));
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
      const label = cr.drop === 'hp' ? '+35 КОРПУС' : cr.drop === 'grenade' ? '+1 ГРАНАТА' : '+ПАТРОНЫ';
      G.map.pickups.push({
        id: 'drop_' + cr.id + '_' + Math.random().toString(36).slice(2, 5),
        kind: cr.drop,
        label,
        x: cr.x,
        y: cr.y
      });
    }
  }

  function damageEnemy(e, dmg, knockAngle, knockForce, isExplosion = false, isCrit = false) {
    if (e.hp <= 0) return;
    const applied = Math.max(1, Math.round(dmg));
    e.hp -= applied;
    e.alerted = true;
    e.flashT = 0.08;
    e.hitAt = G.time;

    // Accumulate rapid-fire hits on the SAME enemy into one crisp popup ABOVE the riveted HP bar (zero overlap!)
    const prevF = G.floats.find((f) => f.eid === e.id && f.life > f.max - 0.35);
    if (isCrit) {
      AudioFX.crit();
      if (prevF) {
        prevF.dmgSum = (prevF.dmgSum || 0) + applied;
        prevF.text = `КРИТ ${prevF.dmgSum}!`;
        prevF.color = '#ffd966';
        prevF.size = 15;
        prevF.life = prevF.max;
      } else {
        G.floats.push({
          eid: e.id,
          dmgSum: applied,
          x: e.x + (e.kind === 'boss' ? -66 : 0),
          y: e.y - e.r - (e.kind === 'boss' ? 40 : 54),
          text: `КРИТ ${applied}!`,
          color: '#ffd966',
          size: 15,
          life: 0.85,
          max: 0.85
        });
      }
      if (G.build.cryoLvl > 0) e.freezeT = Math.max(e.freezeT, 2.2 + G.build.cryoLvl * 0.8);
      if (G.build.explosiveCrit > 0 && !isExplosion) {
        triggerExplosion(e.x, e.y, 76 + G.build.explosiveCrit * 18, applied * 0.75, '255, 168, 56', true);
      }
    } else if (!isExplosion && Math.random() < 0.65) {
      if (prevF) {
        prevF.dmgSum = (prevF.dmgSum || 0) + applied;
        if (!prevF.text.startsWith('КРИТ')) prevF.text = `${prevF.dmgSum}`;
        prevF.life = prevF.max;
      } else {
        G.floats.push({
          eid: e.id,
          dmgSum: applied,
          x: e.x + (e.kind === 'boss' ? 42 : 0),
          y: e.y - e.r - (e.kind === 'boss' ? 74 : 54),
          text: `${applied}`,
          color: '#fff4dc',
          size: 13,
          life: 0.78,
          max: 0.78
        });
      }
    }

    const kbMult = e.kind === 'boss' ? 0.14 : e.elite ? 0.45 : 1.0;
    e.vx += Math.cos(knockAngle) * knockForce * kbMult;
    e.vy += Math.sin(knockAngle) * knockForce * kbMult;

    bakeSplatter(e.x, e.y, e.kind === 'echo' ? 'echo' : e.mech ? 'mech' : 'blood', false);
    addSparks(e.x, e.y, isCrit ? '#ffe066' : e.mech ? '#ffcf70' : e.kind === 'echo' ? '#d884ff' : '#d9382c', isCrit ? 9 : 5, 155, knockAngle, 1.3);
    if (!isExplosion) AudioFX.hit(e.mech);

    if (e.hp <= 0) {
      G.kills++;
      G.combo = Math.min(8, G.combo + 1);
      G.comboT = 4.2;
      if (G.combo > G.bestCombo) {
        G.bestCombo = G.combo;
        Meta.recordContractProgress('combo', G.bestCombo, true);
      }
      Meta.recordContractProgress('kills', 1);
      if (e.elite) {
        G.elitesKilled++;
        Meta.recordContractProgress('elites', 1);
      }

      // Vampirism perk heal every 5 kills!
      if (G.build.vampLvl > 0) {
        G.player.vampCount++;
        if (G.player.vampCount >= 5) {
          G.player.vampCount = 0;
          G.player.hp = Math.min(G.player.maxHp, G.player.hp + 5 * G.build.vampLvl);
          G.player.armor = Math.min(G.player.maxArmor, G.player.armor + 6 * G.build.vampLvl);
          addFloat(G.player.x, G.player.y - 22, '+БИО', '#74f7b8', 13);
        }
      }

      hitstopT = e.kind === 'boss' ? 0.045 : e.elite || isCrit ? 0.018 : 0;
      AudioFX.kill(e.kind === 'boss');
      bakeSplatter(e.x, e.y, e.kind === 'echo' ? 'echo' : e.mech ? 'mech' : 'blood', true);
      spawnLootDrops(e);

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

      if (e.bomber) {
        triggerExplosion(e.x, e.y, 155, 145, '255, 118, 36', true);
      }
      if (e.kind === 'boss') {
        G.bossesKilled++;
        Meta.recordContractProgress('boss', 1);
        triggerExplosion(e.x, e.y, 185, 95, '255, 115, 45', true);
        if (G.mode !== 'survival') {
          G.bossDead = true;
          showRadio('Джаггернаут уничтожен! Подойди к Пси\u2011Ядру [E] и заверши зачистку.', 6.0);
          updateMissionText();
        } else {
          showRadio('Босс волны уничтожен! +3 Пси\u2011кристалла и сброс десанта!', 4.5);
          spawnSurvivalDropPod();
        }
      } else if (Math.random() < 0.16) {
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
      const absorb = Math.min(p.armor, Math.ceil(rem * 0.58));
      p.armor -= absorb;
      rem -= absorb;
    }
    p.hp = Math.max(0, p.hp - rem);
    p.invT = 0.25;
    p.lastHitT = G.time;
    G.hurtFlash = 0.45;
    G.shake = Math.min(14, Math.max(G.shake, 7));
    AudioFX.hurt();
    bakeSplatter(p.x, p.y, 'blood', false);
    if (p.hp <= 0) {
      G.dead = true;
      finishRun(false);
    }
  }

  function getWeaponEffectiveMag(wid) {
    const w = WEAPONS[wid];
    return Math.max(w.mag, Math.round(w.mag * G.mods.magMult));
  }

  function startReload() {
    const p = G.player;
    const w = WEAPONS[p.weapon];
    const maxMag = getWeaponEffectiveMag(w.id);
    if (p.reloadT > 0 || p.mag[w.id] >= maxMag) return;
    if (!w.inf && p.reserve[w.id] <= 0) return;
    const rSpeed = G.mods.fireRateMult * G.build.reloadMult;
    p.reloadT = w.reload / Math.max(0.5, rSpeed);
    p.reloadMax = p.reloadT;
    AudioFX.reload();
  }

  function getBerserkBoost() {
    if (!G.build.berserkLvl) return 1.0;
    const missing = 1 - G.player.hp / Math.max(1, G.player.maxHp);
    return 1 + missing * 0.65 * G.build.berserkLvl;
  }

  function fireWeapon() {
    const p = G.player;
    const w = WEAPONS[p.weapon];
    if (p.fireCD > 0 || p.reloadT > 0 || G.dead || G.victory || paused) return;
    if (p.mag[w.id] <= 0) {
      startReload();
      return;
    }

    const comboRate = 1 + Math.min(7, G.combo) * 0.03;
    const berserk = getBerserkBoost();
    const wLvl = G.mods.weaponLvl[w.id] || 0;
    const dmgScale = G.mods.dmgMult * G.build.dmgMult * berserk * (1 + wLvl * 0.12);
    const rateScale = G.mods.fireRateMult * G.build.fireRateMult * comboRate * berserk * (1 + wLvl * 0.05);

    p.mag[w.id]--;
    p.fireCD = w.cd / Math.max(0.5, rateScale);
    p.kick = 1.0;
    p.shootAnimT = 0.20;
    G.shake = Math.min(14, Math.max(G.shake, w.shake));
    AudioFX.shoot(w.id);

    const mz = getMuzzlePos();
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

    // Special volumetric Flamethrower stream!
    if (w.flame) {
      const puffs = w.pellets + G.build.extraPellets;
      for (let i = 0; i < puffs; i++) {
        G.shotsFired++;
        const a = p.angle + (Math.random() - 0.5) * w.spread * 2;
        const spd = 340 + Math.random() * 140;
        G.flames.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: 12,
          dmg: w.dmg * dmgScale,
          life: 0.42 + Math.random() * 0.14,
          max: 0.56,
          hitIds: new Set()
        });
      }
      if (Math.random() < 0.24) {
        const hit = SectorMap.raycast(G.map, origin.x, origin.y, Math.cos(p.angle), Math.sin(p.angle), 165);
        spawnFirePool(hit.x, hit.y, 52, 3.2);
      }
      if (p.mag[w.id] <= 0) startReload();
      return;
    }

    const totalPellets = w.pellets + G.build.extraPellets;
    const maxRange = w.range || 520;
    for (let i = 0; i < totalPellets; i++) {
      G.shotsFired++;
      const extraSpread = totalPellets > w.pellets ? 0.055 : 0;
      const a = p.angle + (Math.random() - 0.5) * (w.spread + extraSpread) * 2;
      fireBulletRay(origin.x, origin.y, a, maxRange, w, dmgScale, G.build.pierce, G.build.ricochet);
    }

    if (p.mag[w.id] <= 0) startReload();
  }

  function rayHitBox(ox, oy, dx, dy, x0, y0, x1, y1) {
    const invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e9;
    const invY = Math.abs(dy) > 1e-6 ? 1 / dy : 1e9;
    const tx1 = (x0 - ox) * invX,
      tx2 = (x1 - ox) * invX;
    const ty1 = (y0 - oy) * invY,
      ty2 = (y1 - oy) * invY;
    const tmin = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2));
    const tmax = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2));
    if (tmax < 0 || tmin > tmax) return null;
    return tmin >= 0 ? tmin : 0;
  }

  function fireBulletRay(ox, oy, angle, maxRange, w, dmgScale, pierceLeft, ricochetLeft, excludeSet = null) {
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    const wallHit = SectorMap.raycast(G.map, ox, oy, dx, dy, maxRange);
    let endDist = wallHit.dist;
    let hitType = wallHit.hit ? 'wall' : 'none';
    let hitProp = null;

    // Barrels & Crates (exact visual contour AABB slab intersection!)
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      const tHit = rayHitBox(ox, oy, dx, dy, b.x - 19, b.y - 24, b.x + 19, b.y + 18);
      if (tHit !== null && tHit > 0 && tHit < endDist) {
        endDist = tHit;
        hitProp = b;
        hitType = 'barrel';
      }
    }
    for (const cr of G.map.crates) {
      if (cr.hp <= 0) continue;
      const tHit = rayHitBox(ox, oy, dx, dy, cr.x - 22, cr.y - 22, cr.x + 22, cr.y + 18);
      if (tHit !== null && tHit > 0 && tHit < endDist) {
        endDist = tHit;
        hitProp = cr;
        hitType = 'crate';
      }
    }

    // Collect all enemies intersected along ray up to endDist (supports Piercing!)
    const hitEnemies = [];
    for (const e of G.enemies) {
      if (e.hp <= 0 || (excludeSet && excludeSet.has(e.id))) continue;
      const vx = e.x - ox,
        vy = e.y - oy;
      const along = vx * dx + vy * dy;
      const perp = Math.abs(vx * dy - vy * dx);
      if (along > 0 && along < endDist && perp < e.r + 5) {
        hitEnemies.push({ e, along });
      }
    }
    hitEnemies.sort((u, v) => u.along - v.along);

    const maxTargets = 1 + pierceLeft;
    let finalDist = endDist;
    let lastEnemy = null;
    if (hitEnemies.length > 0) {
      const taken = hitEnemies.slice(0, maxTargets);
      if (hitEnemies.length >= maxTargets) {
        finalDist = taken[taken.length - 1].along;
        hitType = 'enemy';
        hitProp = null;
      }
      for (const item of taken) {
        const isCrit = Math.random() < G.build.critChance;
        const dmg = w.dmg * dmgScale * (isCrit ? G.build.critMult : 1.0);
        G.shotsHit++;
        damageEnemy(item.e, dmg, angle, w.kb, false, isCrit);
        lastEnemy = item.e;
        if (w.chain) {
          const near = G.enemies
            .filter(
              (o) =>
                o !== item.e &&
                o.hp > 0 &&
                Math.hypot(o.x - item.e.x, o.y - item.e.y) < 200 &&
                SectorMap.hasLOS(G.map, item.e.x, item.e.y, o.x, o.y)
            )
            .slice(0, w.chain + G.build.chainStormLvl);
          for (const o of near) {
            G.arcs.push({ x1: item.e.x, y1: item.e.y, x2: o.x, y2: o.y, life: 0.18, max: 0.18, color: '#67f5ff' });
            damageEnemy(o, dmg * 0.65, Math.atan2(o.y - item.e.y, o.x - item.e.x), 80, false, false);
          }
        }
        if (w.splash) {
          triggerExplosion(item.e.x, item.e.y, w.splash, 48 * dmgScale, '215, 92, 255', true);
        }
      }
    }

    const ex = ox + dx * finalDist;
    const ey = oy + dy * finalDist;

    G.tracers.push({
      x1: ox,
      y1: oy,
      x2: ex,
      y2: ey,
      color: w.tracer,
      width: w.id === 'plasma' ? 5.2 : w.id === 'arc' ? 3.8 : w.id === 'shotgun' ? 2.6 : 2.8,
      life: w.id === 'plasma' ? 0.16 : 0.095,
      max: w.id === 'plasma' ? 0.16 : 0.095,
      electric: w.id === 'arc',
      shotgun: w.id === 'shotgun'
    });

    if (hitType === 'barrel' && hitProp) {
      G.shotsHit++;
      hitProp.hp -= w.dmg * dmgScale;
      addSparks(ex, ey, '#ffae42', 8, 160, angle + Math.PI, 1.4);
      if (hitProp.hp <= 0) {
        Meta.recordContractProgress('barrels', 1);
        triggerExplosion(hitProp.x, hitProp.y, 165, 165);
      }
    } else if (hitType === 'crate' && hitProp) {
      G.shotsHit++;
      damageCrate(hitProp, w.dmg * dmgScale);
    } else if (hitType === 'wall') {
      addSparks(ex, ey, w.id === 'arc' ? '#67f5ff' : w.id === 'plasma' ? '#e879f9' : '#ffd28a', 5, 140, angle + Math.PI, 1.3);
      if (w.splash) triggerExplosion(ex, ey, w.splash * 0.85, 40 * dmgScale, '215, 92, 255', true);
    }

    // Ricochet Perk: bounce off wall or last enemy directly toward nearest visible enemy!
    if (ricochetLeft > 0 && (hitType === 'wall' || lastEnemy)) {
      const seen = new Set(excludeSet || []);
      if (lastEnemy) seen.add(lastEnemy.id);
      let nextTarget = null,
        bestD = 310;
      for (const o of G.enemies) {
        if (o.hp <= 0 || seen.has(o.id)) continue;
        const d = Math.hypot(o.x - ex, o.y - ey);
        if (d < bestD && SectorMap.hasLOS(G.map, ex, ey, o.x, o.y)) {
          bestD = d;
          nextTarget = o;
        }
      }
      if (nextTarget) {
        const ra = Math.atan2(nextTarget.y - ey, nextTarget.x - ex);
        fireBulletRay(ex, ey, ra, 340, w, dmgScale * 0.78, 0, ricochetLeft - 1, seen);
      }
    }
  }

  function castPsiShock() {
    const p = G.player;
    if (!p.hasPsi || p.psiCD > 0 || p.psi < 30 || G.dead || G.victory || paused) return;
    p.psi = Math.max(0, p.psi - 30);
    p.psiCD = 4.2 * G.mods.psiCdMult * G.build.psiCdMult;
    p.psiAnimT = 0.45;
    Meta.recordContractProgress('psi', 1);
    AudioFX.psiShock();
    G.shake = 10;
    G.muzzleFlash = { life: 0.18, max: 0.18, x: p.x, y: p.y, radius: 420, rgb: '120, 225, 255' };

    const rad = 240 + G.build.chainStormLvl * 75;
    const psiDmgScale = (p.psiPow || 1) * (1 + G.build.chainStormLvl * 0.4);
    G.explosions.push({ x: p.x, y: p.y, r: 145 + G.build.chainStormLvl * 24, life: 0.34, max: 0.34, rot: 0, psi: true, rgb: '100, 235, 255' });
    const mz = getMuzzlePos();
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < rad && SectorMap.hasLOS(G.map, p.x, p.y, e.x, e.y)) {
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        G.arcs.push({ x1: mz.x, y1: mz.y, x2: e.x, y2: e.y, life: 0.24, max: 0.24, color: '#7af5ff' });
        if (G.build.cryoLvl > 0) e.freezeT = Math.max(e.freezeT, 2.8 + G.build.cryoLvl);
        damageEnemy(e, (e.mech ? 95 : 68) * psiDmgScale, a, 320, false, false);
      }
    }
  }

  function throwGrenade() {
    const p = G.player;
    if (p.grenades <= 0 || G.dead || G.victory || paused) return;
    p.grenades--;
    const dist = Math.min(340, Math.max(110, Math.hypot(mouse.worldX - p.x, mouse.worldY - p.y)));
    G.grenades.push({
      x: p.x,
      y: p.y,
      vx: Math.cos(p.angle) * (dist * 1.45),
      vy: Math.sin(p.angle) * (dist * 1.45),
      z: 18,
      vz: 145,
      fuse: 1.0,
      cluster: G.build.clusterLvl > 0
    });
  }

  function deployTurret() {
    const p = G.player;
    if (!p.hasTurret || p.turretCD > 0 || G.dead || G.victory || paused) return;
    p.turretCD = 16;
    AudioFX.turretDeploy();
    const tx = p.x + Math.cos(p.angle) * 78;
    const ty = p.y + Math.sin(p.angle) * 78;
    const pos = SectorMap.resolveCircle(G.map, tx, ty, 18);
    const dmg = 17 * G.mods.turretDmgMult * (1 + G.build.turretLvl * 0.42);
    const cd = Math.max(0.11, 0.24 / (1 + G.build.turretLvl * 0.35));
    G.turrets.push({
      x: pos.x,
      y: pos.y,
      angle: p.angle,
      life: 24 + G.build.turretLvl * 4,
      max: 24 + G.build.turretLvl * 4,
      fireCD: 0.2,
      cd,
      dmg
    });
    // Keep at most 2 turrets active at once
    if (G.turrets.length > 2) G.turrets.shift();
    addSparks(pos.x, pos.y, '#67f5ff', 14, 130);
  }

  function triggerDash() {
    const p = G.player;
    if (p.dashCD > 0 || G.dead || G.victory || paused) return;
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
    p.dashCD = 1.65 * G.mods.dashCdMult * G.build.dashCdMult;
    p.invT = Math.max(p.invT, 0.26);
    G.ghosts.push({ x: p.x, y: p.y, angle: p.angle, phase: p.phase, life: 0.28, max: 0.28 });
    addSparks(p.x, p.y, '#7df9ff', 12, 130);

    // Phase-Dash Perk: instant magazine refill + electric zap behind hero!
    if (G.build.phaseDashLvl > 0) {
      const w = WEAPONS[p.weapon];
      const maxMag = getWeaponEffectiveMag(w.id);
      if (w.inf) p.mag[w.id] = maxMag;
      else {
        const need = maxMag - p.mag[w.id];
        const take = Math.min(need, p.reserve[w.id]);
        p.mag[w.id] += take;
        p.reserve[w.id] -= take;
      }
      p.reloadT = 0;
      for (const e of G.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 155) {
          G.arcs.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, life: 0.2, max: 0.2, color: '#67f5ff' });
          damageEnemy(e, 42 * G.build.phaseDashLvl, Math.atan2(e.y - p.y, e.x - p.x), 180);
        }
      }
    }
  }

  function getNearbyTerminal() {
    const p = G.player;
    for (const tm of G.map.terminals) {
      if (tm.activated) continue;
      if (Math.hypot(p.x - tm.x, p.y - tm.y) < 92) return tm;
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
      finishRun(true);
    }
  }

  function wakeBreach(id, count) {
    const br = G.map.breaches.find((b) => b.id === id);
    if (!br) return;
    br.active = true;
    br.spawnLeft += count;
    br.timer = 0.2;
  }

  function startSurvivalWave(waveNum) {
    G.wave = waveNum;
    Meta.recordContractProgress('wave', waveNum, true);
    const total = Math.round((8 + waveNum * 4) * G.mods.diff.spawnRate);
    G.waveSpawnLeft = total;
    G.waveTimer = 0.35;
    AudioFX.alarm();

    // Respawn some explosive barrels every 2 waves + Orbital Supply Drop Pod!
    if (waveNum >= 2 && waveNum % 2 === 0) {
      for (const b of G.map.barrels) if (b.hp <= 0 && Math.random() < 0.6) b.hp = b.max;
      spawnSurvivalDropPod();
    }

    if (waveNum % 5 === 0) {
      // Spawn Wave Boss!
      const br = G.map.breaches[waveNum % G.map.breaches.length];
      const hpSc = G.mods.diff.enemyHp * (1 + (waveNum - 1) * 0.14);
      const dmgSc = G.mods.diff.enemyDmg * (1 + (waveNum - 1) * 0.06);
      G.enemies.push(makeEnemy('boss', br.x, br.y, G.nextEid++, true, false, hpSc, dmgSc));
      showRadio(`ВОЛНА ${waveNum} — ВХОД БОССА! Уничтожь Мех\u2011Джаггернаута!`, 5.0);
    } else {
      showRadio(`ВОЛНА ${waveNum} — орда идёт из всех проломов!`, 3.6);
    }
    updateMissionText();
  }

  function spawnSurvivalDropPod() {
    if (!G.map.dropPad) return;
    const x = G.map.dropPad.x + (Math.random() - 0.5) * 90;
    const y = G.map.dropPad.y + (Math.random() - 0.5) * 90;
    // Choose next unowned weapon (or supply bundle if all owned)
    const unowned = WEAPON_ORDER.filter((id) => !G.player.owned[id]);
    const rewardWeapon = unowned.length ? unowned[0] : null;
    G.dropPods.push({
      x,
      y,
      z: 360,
      landed: false,
      opened: false,
      weapon: rewardWeapon
    });
  }

  function checkZoneTriggers() {
    if (G.mode === 'survival') return;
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
      showRadio('Восточный коридор! Рядом тяжёлый арсенал и пси\u2011модуль.', 5.0);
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
    if (!el || !G) return;
    const mp = document.getElementById('missionPill');
    if (G.mode === 'survival') {
      const alive = G.enemies.filter((e) => e.hp > 0).length + G.waveSpawnLeft;
      const ico = document.getElementById('missionIco');
      if (ico) {
        const v2a = globalThis.V2Assets || {};
        ico.src = v2a.ico_threat ? v2a.ico_threat.url : 'vendor/console/foe-pin.png';
        ico.classList.add('foe-mode');
      }
      if (mp) mp.hidden = alive <= 0;
      el.textContent = `ВРАГИ: ${alive}`;
      return;
    }
    const ico = document.getElementById('missionIco');
    if (ico) {
      const v2a = globalThis.V2Assets || {};
      ico.src = v2a.ico_compass ? v2a.ico_compass.url : 'vendor/overhead/objective-arrow.webp';
      ico.classList.remove('foe-mode');
    }
    if (mp) mp.hidden = false;
    if (!G.powerOn) el.textContent = 'Северный генератор';
    else if (!G.bossDead) el.textContent = 'Уничтожь босса';
    else el.textContent = 'Активируй Пси-Ядро [E]';
  }

  function getActiveObjectivePos() {
    if (G.mode === 'survival') {
      const pod = G.dropPods.find((d) => d.landed && !d.opened);
      if (pod) return pod;
      return G.enemies.find((e) => e.kind === 'boss' && e.hp > 0) || null;
    }
    if (!G.powerOn) return G.map.terminals[0];
    const boss = G.enemies.find((e) => e.kind === 'boss' && e.hp > 0);
    if (boss) return boss;
    return G.map.terminals[1];
  }

  function update(dt) {
    if (paused) return;
    if (hitstopT > 0) {
      hitstopT -= dt;
      return;
    }
    G.time += dt;
    const p = G.player;

    // Psi & Armor regeneration
    const psiReg = G.mods.psiRegen * G.build.psiRegenMult;
    if (p.psi < p.maxPsi) p.psi = Math.min(p.maxPsi, p.psi + dt * psiReg);
    const armReg = G.mods.armorRegen + G.build.armorRegen;
    if (armReg > 0 && G.time - p.lastHitT > 3.5 && p.armor < p.maxArmor) {
      p.armor = Math.min(p.maxArmor, p.armor + dt * armReg);
    }

    if (G.comboT > 0) {
      G.comboT -= dt;
      if (G.comboT <= 0) G.combo = 0;
    }
    if (G.radioTimer > 0) {
      G.radioTimer -= dt;
      if (G.radioTimer <= 0) {
        document.getElementById('radioLine').hidden = true;
        const mp = document.getElementById('missionPill');
        if (mp) mp.classList.remove('hide-mobile');
      }
    }

    // Slide unlocked blast doors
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
      updateDust(dt);
      return;
    }

    // Timers
    p.fireCD = Math.max(0, p.fireCD - dt);
    p.psiCD = Math.max(0, p.psiCD - dt);
    p.dashCD = Math.max(0, p.dashCD - dt);
    p.turretCD = Math.max(0, p.turretCD - dt);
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
        const maxMag = getWeaponEffectiveMag(w.id);
        if (w.inf) {
          p.mag[w.id] = maxMag;
        } else {
          const need = maxMag - p.mag[w.id];
          const take = Math.min(need, p.reserve[w.id]);
          p.mag[w.id] += take;
          p.reserve[w.id] -= take;
        }
      }
    }

    // Player movement
    let mx = 0,
      my = 0;
    if (p.dashT > 0) {
      p.dashT -= dt;
      mx = p.dashDx * 560;
      my = p.dashDy * 560;
      if (Math.random() < 0.45) G.ghosts.push({ x: p.x, y: p.y, angle: p.angle, phase: p.phase, life: 0.22, max: 0.22 });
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
        const spd = G.mods.moveSpeed;
        mx = (mx / mlen) * spd * Math.min(1, mlen);
        my = (my / mlen) * spd * Math.min(1, mlen);
        p.phase = (p.phase + (Math.hypot(mx, my) * dt) / 62) % 1;
        AudioFX.step();
      }
    }

    const moved = SectorMap.resolveCircle(G.map, p.x + mx * dt, p.y + my * dt, p.r);
    p.x = moved.x;
    p.y = moved.y;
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

    // World aim (mobile touch always auto-locks nearest visible LOS foe instead of stale desktop cursor!)
    const curZ = G.camZoom || 1;
    mouse.worldX = mouse.x / curZ + G.camX;
    mouse.worldY = mouse.y / curZ + G.camY;
    const isCoarseTouch = touchMove.active || touchFireDown || matchMedia('(pointer: coarse)').matches;
    if (isCoarseTouch) {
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

    if (mouse.down || touchFireDown) fireWeapon();

    // Orbital Psi-Blades slicing nearby foes!
    if (G.build.orbitalCount > 0) {
      p.orbitalAngle += dt * 4.4;
      const rad = 58;
      for (let i = 0; i < G.build.orbitalCount; i++) {
        const a = p.orbitalAngle + (i / G.build.orbitalCount) * Math.PI * 2;
        const bx = p.x + Math.cos(a) * rad;
        const by = p.y + Math.sin(a) * rad;
        for (const e of G.enemies) {
          if (e.hp > 0 && G.time - (e.orbHitAt || -1) > 0.32 && Math.hypot(e.x - bx, e.y - by) < e.r + 16) {
            e.orbHitAt = G.time;
            damageEnemy(e, 28 * G.mods.dmgMult * G.build.dmgMult, Math.atan2(e.y - p.y, e.x - p.x), 150);
          }
        }
      }
    }

    // Mark explored radar tiles
    const pc = Math.floor(p.x / G.map.TILE),
      pr = Math.floor(p.y / G.map.TILE);
    for (let r = Math.max(0, pr - 5); r <= Math.min(G.map.ROWS - 1, pr + 5); r++) {
      for (let c = Math.max(0, pc - 5); c <= Math.min(G.map.COLS - 1, pc + 5); c++) {
        if ((c - pc) * (c - pc) + (r - pr) * (r - pr) <= 28) G.explored[r][c] = 1;
      }
    }

    // Magnetic XP Shards, Credits & Psi-Crystals collection!
    const magR = G.mods.magnetR * G.build.magnetMult;
    for (let i = G.drops.length - 1; i >= 0; i--) {
      const dr = G.drops[i];
      dr.life -= dt;
      if (dr.life <= 0) {
        G.drops.splice(i, 1);
        continue;
      }
      dr.vx *= Math.exp(-7 * dt);
      dr.vy *= Math.exp(-7 * dt);
      const dx = p.x - dr.x,
        dy = p.y - dr.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < magR) {
        const pull = 520 * (1 - d / magR + 0.35);
        dr.vx += (dx / d) * pull * dt * 8;
        dr.vy += (dy / d) * pull * dt * 8;
      }
      dr.x += dr.vx * dt;
      dr.y += dr.vy * dt;
      if (d < 26) {
        AudioFX.gem();
        if (dr.kind === 'xp') addXP(dr.val);
        else if (dr.kind === 'credit') G.creditsEarned += dr.val;
        else if (dr.kind === 'crystal') {
          G.crystalsEarned += dr.val;
          addFloat(p.x, p.y - 22, `+${dr.val} КРИСТАЛЛ`, '#e5a8ff', 14);
        }
        G.drops.splice(i, 1);
      }
    }

    // Orbital Supply Drop Pods (Survival Mode!)
    for (const pod of G.dropPods) {
      if (!pod.landed) {
        pod.z -= 680 * dt;
        if (pod.z <= 0) {
          pod.z = 0;
          pod.landed = true;
          AudioFX.explosion(0.8);
          G.shake = Math.max(G.shake, 9);
          bakeScorch(pod.x, pod.y, 44);
          addSparks(pod.x, pod.y, '#67f5e4', 20, 210);
        }
      } else if (!pod.opened && Math.hypot(p.x - pod.x, p.y - pod.y) < 54) {
        pod.opened = true;
        AudioFX.pickup();
        p.hp = Math.min(p.maxHp, p.hp + 45);
        p.armor = Math.min(p.maxArmor, p.armor + 35);
        p.grenades += 2;
        for (const wid of WEAPON_ORDER) {
          const w = WEAPONS[wid];
          if (!w.inf) p.reserve[wid] += getWeaponEffectiveMag(wid) * 2;
        }
        if (pod.weapon) {
          p.owned[pod.weapon] = true;
          p.weapon = pod.weapon;
          p.mag[pod.weapon] = getWeaponEffectiveMag(pod.weapon);
          buildWeaponRack();
          showRadio(`ДЕСАНТ ВСКРЫТ: ${WEAPONS[pod.weapon].name} + броня и боезапас!`, 4.5);
          addFloat(pod.x, pod.y - 18, WEAPONS[pod.weapon].name, '#7ef7eb', 15);
        } else {
          addFloat(pod.x, pod.y - 18, '+СНАБЖЕНИЕ И БРОНЯ', '#7ef7eb', 15);
        }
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
          const maxMag = getWeaponEffectiveMag(w.id);
          p.mag[w.id] = maxMag;
          p.reserve[w.id] = Math.max(p.reserve[w.id], maxMag * 4);
          buildWeaponRack();
          showRadio('ПОЛУЧЕНО ОРУЖИЕ: ' + w.name, 3.2);
        } else if (pk.kind === 'psi') {
          p.maxPsi += 40;
          p.psi = p.maxPsi;
          p.psiPow *= 1.35;
          showRadio('Пси\u2011модуль «Резонанс» установлен — импульс усилен!', 4.5);
        } else if (pk.kind === 'hp') {
          if (p.hp >= p.maxHp) taken = false;
          else p.hp = Math.min(p.maxHp, p.hp + 45);
        } else if (pk.kind === 'armor') {
          if (p.armor >= p.maxArmor) taken = false;
          else p.armor = Math.min(p.maxArmor, p.armor + 30);
        } else if (pk.kind === 'grenade') {
          p.grenades += 2;
        } else if (pk.kind === 'ammo') {
          for (const wid of WEAPON_ORDER) if (!WEAPONS[wid].inf) p.reserve[wid] += getWeaponEffectiveMag(wid) * 2;
        }
        if (taken) {
          AudioFX.pickup();
          addFloat(pk.x, pk.y - 16, pk.label, '#7ef7eb', 14);
          G.map.pickups.splice(i, 1);
        }
      }
    }

    checkZoneTriggers();

    // Survival Wave Spawner!
    if (G.mode === 'survival') {
      const aliveCount = G.enemies.filter((e) => e.hp > 0).length;
      if (G.waveIntermission > 0) {
        G.waveIntermission -= dt;
        if (G.waveIntermission <= 0) startSurvivalWave(G.wave === 1 && G.kills === 0 ? 1 : G.wave + 1);
      } else if (G.waveSpawnLeft > 0) {
        G.waveTimer -= dt;
        if (G.waveTimer <= 0 && aliveCount < 24) {
          G.waveSpawnLeft--;
          G.waveTimer = Math.max(0.32, 0.95 - G.wave * 0.05);
          const br = G.map.breaches[Math.floor(Math.random() * G.map.breaches.length)];
          const r = Math.random();
          const kind =
            G.wave >= 3 && r < 0.16
              ? 'bomber'
              : r < 0.42
                ? 'warg'
                : r < 0.68
                  ? 'stalker'
                  : r < 0.82
                    ? 'guard'
                    : r < 0.92
                      ? 'drone'
                      : 'echo';
          const isElite = G.wave >= 2 && kind !== 'bomber' && Math.random() < G.mods.diff.eliteChance + G.wave * 0.015;
          const hpSc = G.mods.diff.enemyHp * (1 + (G.wave - 1) * 0.12);
          const dmgSc = G.mods.diff.enemyDmg * (1 + (G.wave - 1) * 0.05);
          const ang = Math.random() * Math.PI * 2;
          G.enemies.push(makeEnemy(kind, br.x + Math.cos(ang) * 18, br.y + Math.sin(ang) * 18, G.nextEid++, true, isElite, hpSc, dmgSc));
          addSparks(br.x, br.y, '#cc3328', 6, 95);
        }
      } else if (aliveCount === 0) {
        G.creditsEarned += Math.round((35 + G.wave * 18) * G.mods.creditMult);
        G.waveIntermission = 2.6;
        showRadio(`Волна ${G.wave} зачищена! Готовься к следующей волне...`, 2.4);
      }
      updateMissionText();
    } else {
      // Campaign Breach Spawners
      for (const br of G.map.breaches) {
        if (!br.active || br.spawnLeft <= 0) continue;
        br.timer -= dt;
        if (br.timer <= 0) {
          br.timer = 0.85 + Math.random() * 0.55;
          br.spawnLeft--;
          const r = Math.random();
          const kind = r < 0.14 ? 'bomber' : r < 0.50 ? 'warg' : r < 0.84 ? 'stalker' : 'echo';
          const isElite = kind !== 'bomber' && Math.random() < G.mods.diff.eliteChance;
          const ang = Math.random() * Math.PI * 2;
          G.enemies.push(
            makeEnemy(kind, br.x + Math.cos(ang) * 18, br.y + Math.sin(ang) * 18, G.nextEid++, true, isElite, G.mods.diff.enemyHp, G.mods.diff.enemyDmg)
          );
          addSparks(br.x, br.y, '#cc3328', 6, 95);
        }
      }
    }

    // Update Auto-Turrets [V]
    for (let i = G.turrets.length - 1; i >= 0; i--) {
      const t = G.turrets[i];
      t.life -= dt;
      t.fireCD = Math.max(0, t.fireCD - dt);
      if (t.life <= 0) {
        addSparks(t.x, t.y, '#94a3b8', 12, 110);
        G.turrets.splice(i, 1);
        continue;
      }
      let best = null,
        bd = 380;
      for (const e of G.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - t.x, e.y - t.y);
        if (d < bd && SectorMap.hasLOS(G.map, t.x, t.y, e.x, e.y)) {
          bd = d;
          best = e;
        }
      }
      if (best) {
        const want = Math.atan2(best.y - t.y, best.x - t.x);
        const diff = Math.atan2(Math.sin(want - t.angle), Math.cos(want - t.angle));
        t.angle += Math.sign(diff) * Math.min(Math.abs(diff), dt * 11);
        if (Math.abs(diff) < 0.28 && t.fireCD <= 0) {
          t.fireCD = t.cd;
          AudioFX.turretFire();
          const mx = t.x + Math.cos(t.angle) * 20,
            my = t.y + Math.sin(t.angle) * 20;
          G.tracers.push({ x1: mx, y1: my, x2: best.x, y2: best.y, color: '#7ef7eb', width: 2.4, life: 0.08, max: 0.08 });
          damageEnemy(best, t.dmg, t.angle, 65, false, false);
        }
      }
    }

    // Update Flamethrower streams
    for (let i = G.flames.length - 1; i >= 0; i--) {
      const fl = G.flames[i];
      fl.life -= dt;
      fl.x += fl.vx * dt;
      fl.y += fl.vy * dt;
      fl.r += 34 * dt;
      const c = Math.floor(fl.x / G.map.TILE),
        r = Math.floor(fl.y / G.map.TILE);
      if (fl.life <= 0 || SectorMap.isSolidAtTile(G.map, c, r)) {
        G.flames.splice(i, 1);
        continue;
      }
      for (const e of G.enemies) {
        if (e.hp > 0 && !fl.hitIds.has(e.id) && Math.hypot(e.x - fl.x, e.y - fl.y) < e.r + fl.r * 0.75) {
          fl.hitIds.add(e.id);
          e.burnT = Math.max(e.burnT, 3.0);
          damageEnemy(e, fl.dmg, Math.atan2(fl.vy, fl.vx), 35, false, false);
        }
      }
      for (const b of G.map.barrels) {
        if (b.hp > 0 && Math.hypot(b.x - fl.x, b.y - fl.y) < fl.r + 16) {
          b.hp -= fl.dmg * 0.5;
          if (b.hp <= 0) {
            Meta.recordContractProgress('barrels', 1);
            triggerExplosion(b.x, b.y, 165, 165);
          }
        }
      }
    }

    // Update Burning Napalm Floor Pools
    for (let i = G.firePools.length - 1; i >= 0; i--) {
      const fp = G.firePools[i];
      fp.life -= dt;
      fp.tick -= dt;
      if (fp.life <= 0) {
        G.firePools.splice(i, 1);
        continue;
      }
      if (fp.tick <= 0) {
        fp.tick = 0.34;
        for (const e of G.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - fp.x, e.y - fp.y) < fp.r + e.r) {
            e.burnT = Math.max(e.burnT, 2.5);
            damageEnemy(e, 14 * G.mods.dmgMult * G.build.dmgMult, 0, 0, true, false);
          }
        }
      }
    }

    // Update Boss Mortar Telegraphs (Phase 2!)
    for (let i = G.mortars.length - 1; i >= 0; i--) {
      const m = G.mortars[i];
      m.t -= dt;
      if (m.t <= 0) {
        triggerExplosion(m.x, m.y, m.r, 34, '255, 84, 42', false);
        G.mortars.splice(i, 1);
      }
    }

    // Update Enemies (burn DoT, cryo freeze, chasing, separation, boss phase 2 mortars!)
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      e.flashT = Math.max(0, e.flashT - dt);
      e.attackCD = Math.max(0, e.attackCD - dt);
      e.freezeT = Math.max(0, e.freezeT - dt);
      if (e.burnT > 0) {
        e.burnT -= dt;
        e.burnTick -= dt;
        if (e.burnTick <= 0) {
          e.burnTick = 0.45;
          damageEnemy(e, 10 * G.mods.dmgMult, 0, 0, true, false);
          if (e.hp <= 0) continue;
        }
      }
      e.vx *= Math.exp(-9 * dt);
      e.vy *= Math.exp(-9 * dt);

      const dx = p.x - e.x,
        dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const canSee = dist < 560 && SectorMap.hasLOS(G.map, e.x, e.y, p.x, p.y);
      if (canSee || (dist < 170 && e.kind !== 'boss')) e.alerted = true;

      const slow = e.freezeT > 0 ? 0.40 : 1.0;
      if (e.alerted) {
        const desiredAngle = Math.atan2(dy, dx);
        const diff = Math.atan2(Math.sin(desiredAngle - e.angle), Math.cos(desiredAngle - e.angle));
        e.angle += Math.sign(diff) * Math.min(Math.abs(diff), dt * (e.kind === 'boss' ? 3.5 : 10) * slow);

        let moveX = 0,
          moveY = 0;
        if (!e.ranged) {
          const boost = (e.kind === 'warg' || e.bomber) && dist < 220 && canSee ? 1.28 : 1.0;
          moveX = (dx / dist) * e.spd * boost * slow;
          moveY = (dy / dist) * e.spd * boost * slow;
          if (e.bomber && dist < e.range + p.r + 8) {
            e.hp = 0;
            triggerExplosion(e.x, e.y, 145, 36, '255, 118, 36', false);
            continue;
          }
          if (dist < e.range + p.r + 12 && e.attackCD <= 0) {
            e.attackCD = e.kind === 'warg' ? 0.72 : 0.92;
            damagePlayer(e.dmg);
          }
        } else {
          const ideal = e.kind === 'boss' ? 230 : 210;
          if (!canSee || dist > ideal + 45) {
            moveX = (dx / dist) * e.spd * slow;
            moveY = (dy / dist) * e.spd * slow;
          } else if (dist < ideal - 60) {
            moveX = -(dx / dist) * e.spd * 0.6 * slow;
            moveY = -(dy / dist) * e.spd * 0.6 * slow;
          } else {
            moveX = (-dy / dist) * e.spd * 0.55 * e.strafeDir * slow;
            moveY = (dx / dist) * e.spd * 0.55 * e.strafeDir * slow;
          }
          if (canSee && dist < e.range && e.attackCD <= 0) fireEnemyWeapon(e, desiredAngle);
          // Boss Phase 2 (<55% HP) mortar barrage with crisp crimson ground telegraph!
          if (e.kind === 'boss' && e.hp < e.maxHp * 0.55 && canSee) {
            e.mortarCD -= dt;
            if (e.mortarCD <= 0) {
              e.mortarCD = 4.6;
              AudioFX.alarm();
              for (let k = 0; k < 3; k++) {
                const ma = Math.random() * Math.PI * 2;
                const mr = k === 0 ? 18 : 65 + Math.random() * 70;
                const mp = SectorMap.resolveCircle(G.map, p.x + Math.cos(ma) * mr, p.y + Math.sin(ma) * mr, 52);
                G.mortars.push({ x: mp.x, y: mp.y, r: 74, t: 1.15, max: 1.15 });
              }
            }
          }
        }

        // Clean separation from player & allies so sprites never stack/clip onto hero!
        const minPlayerSep = p.r + e.r + 14;
        if (dist > 0.1 && dist < minPlayerSep) {
          const pushP = ((minPlayerSep - dist) / minPlayerSep) * 280;
          moveX -= (dx / dist) * pushP;
          moveY -= (dy / dist) * pushP;
        }
        for (const o of G.enemies) {
          if (o === e || o.hp <= 0) continue;
          const sx = e.x - o.x,
            sy = e.y - o.y;
          const sd = Math.hypot(sx, sy);
          const minSep = e.r + o.r + (e.elite || o.elite ? 22 : 12);
          if (sd > 0.1 && sd < minSep) {
            const push = ((minSep - sd) / minSep) * 195;
            moveX += (sx / sd) * push;
            moveY += (sy / sd) * push;
          }
        }

        const res = SectorMap.resolveCircle(G.map, e.x + (moveX + e.vx) * dt, e.y + (moveY + e.vy) * dt, e.r);
        e.x = res.x;
        e.y = res.y;
        const pdx = e.x - p.x,
          pdy = e.y - p.y;
        const pd = Math.hypot(pdx, pdy);
        if (pd > 0.01 && pd < minPlayerSep) {
          const pushed = SectorMap.resolveCircle(G.map, p.x + (pdx / pd) * minPlayerSep, p.y + (pdy / pd) * minPlayerSep, e.r);
          e.x = pushed.x;
          e.y = pushed.y;
        }

        const movedLen = Math.hypot(moveX, moveY) * dt;
        if (e.kind === 'drone') e.phase = (e.phase + dt * 2.1) % 1;
        else if (movedLen > 0.2) e.phase = (e.phase + movedLen / 50) % 1;
      } else if (e.kind === 'drone') {
        e.phase = (e.phase + dt * 1.8) % 1;
        e.angle += dt * 0.75;
      }
    }

    // Hard positional enemy-vs-enemy separation pass so drones & ground bugs NEVER stack/overlap!
    for (let i = 0; i < G.enemies.length; i++) {
      const a = G.enemies[i];
      if (a.hp <= 0) continue;
      for (let j = i + 1; j < G.enemies.length; j++) {
        const b = G.enemies[j];
        if (b.hp <= 0) continue;
        const sx = a.x - b.x,
          sy = a.y - b.y;
        const sd = Math.hypot(sx, sy);
        const minSep = a.r + b.r + 24;
        if (sd > 0.01 && sd < minSep) {
          const half = (minSep - sd) * 0.52;
          const nx = sx / sd,
            ny = sy / sd;
          const ra = SectorMap.resolveCircle(G.map, a.x + nx * half, a.y + ny * half, a.r);
          const rb = SectorMap.resolveCircle(G.map, b.x - nx * half, b.y - ny * half, b.r);
          a.x = ra.x;
          a.y = ra.y;
          b.x = rb.x;
          b.y = rb.y;
        }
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

    // Update thrown grenades (with Cluster Sub-Munitions!)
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
        triggerExplosion(gr.x, gr.y, gr.mini ? 105 : 175, gr.mini ? 95 : 175);
        if (gr.cluster) {
          for (let k = 0; k < 3; k++) {
            const ca = (k / 3) * Math.PI * 2 + Math.random() * 0.6;
            G.grenades.push({
              x: gr.x,
              y: gr.y,
              vx: Math.cos(ca) * 145,
              vy: Math.sin(ca) * 145,
              z: 14,
              vz: 135,
              fuse: 0.55,
              mini: true,
              cluster: false
            });
          }
        }
        G.grenades.splice(i, 1);
      }
    }

    // Casings, dying bodies, ghosts & VFX lifetimes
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
    for (let i = G.ghosts.length - 1; i >= 0; i--) {
      G.ghosts[i].life -= dt;
      if (G.ghosts[i].life <= 0) G.ghosts.splice(i, 1);
    }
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
      G.floats[i].y -= 30 * dt;
      if (G.floats[i].life <= 0) G.floats.splice(i, 1);
    }

    updateDust(dt);

    // Tactical look-ahead camera + dynamic PC zoom (1.24x combat, 1.46x Boss Vault so hero & boss feel HUGE & epic!)
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    const inVault = G.mode !== 'survival' && (G.zoneTriggers.vault || (p.x > 28.5 * G.map.TILE && p.y > 18.5 * G.map.TILE));
    const wantZoom = vw < 1000 ? 1.0 : inVault ? 1.72 : 1.24;
    G.camZoom = (G.camZoom || wantZoom) + (wantZoom - (G.camZoom || wantZoom)) * Math.min(1, dt * 6);
    const z = G.camZoom || 1;
    const viewW = vw / z;
    const viewH = vh / z;
    const lookX = ((mouse.x - vw * 0.5) / z) * 0.22;
    const lookY = ((mouse.y - vh * 0.5) / z) * 0.22;
    const maxCamX = inVault ? G.map.WORLD_W - viewW + 220 : Math.max(0, G.map.WORLD_W - viewW);
    const focusX = inVault ? Math.max(p.x + lookX * 0.5, 33.4 * G.map.TILE) : p.x + lookX;
    const focusY = inVault ? 24.4 * G.map.TILE : p.y + lookY;
    const targetCamX = Math.max(0, Math.min(maxCamX, focusX - viewW * 0.5));
    const targetCamY = Math.max(0, Math.min(Math.max(0, G.map.WORLD_H - viewH), focusY - viewH * 0.5));
    const camLerp = Math.min(1, dt * 8.5);
    G.camX += (targetCamX - G.camX) * camLerp;
    G.camY += (targetCamY - G.camY) * camLerp;

    syncHUD();
  }

  function fireEnemyWeapon(e, angle) {
    AudioFX.enemyShoot();
    if (e.kind === 'boss') {
      const phase2 = e.hp < e.maxHp * 0.55;
      e.attackCD = phase2 ? 0.92 : 1.32;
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

  function drawActorSprite(c, clipName, phase, angle, targetW, kick = 0, flash = false, frozen = false) {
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
    if (frozen) c.filter = 'hue-rotate(170deg) saturate(1.7) brightness(1.18)';
    c.drawImage(actorSheet, fx, fy, fw, fh, -cx * scale, -cy * scale, fw * scale, fh * scale);
    if (flash) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.22;
      c.drawImage(actorSheet, fx, fy, fw, fh, -cx * scale, -cy * scale, fw * scale, fh * scale);
    }
    c.restore();
  }

  function drawGroundedProp(im, x, y, drawW, shadowAlpha = 0.46) {
    if (!im) return;
    const drawH = (im.height / Math.max(1, im.width)) * drawW;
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
    ctx.translate(x + 2, y + drawH * 0.24);
    ctx.scale(1, 0.48);
    const sr = drawW * 0.5;
    const sg = ctx.createRadialGradient(0, 0, sr * 0.16, 0, 0, sr);
    sg.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(depotSheet, rx, ry, rw, rh, x - drawW * 0.5, y - drawH * 0.55, drawW, drawH);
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
    const z = started ? G.camZoom || 1 : 1;
    const viewW = vw / z;
    const viewH = vh / z;
    const camX = Math.round(G.camX + sx);
    const camY = Math.round(G.camY + sy);

    ctx.fillStyle = '#06090c';
    ctx.fillRect(0, 0, vw, vh);

    const T = G.map.TILE;
    const WH = G.map.WALL_H;
    const c0 = Math.max(0, Math.floor(camX / T) - 1);
    const c1 = Math.min(G.map.COLS - 1, Math.ceil((camX + viewW) / T) + 1);
    const r0 = Math.max(0, Math.floor(camY / T) - 1);
    const r1 = Math.min(G.map.ROWS - 1, Math.ceil((camY + viewH) / T) + 2);

    ctx.save();
    ctx.scale(z, z);
    ctx.translate(-camX, -camY);

    // 1. Pre-baked floor + permanent blood/casings/scorch/corpses layer (safe bounds for zoomed/centered Vault!)
    const fsx = Math.max(0, camX);
    const fsy = Math.max(0, camY);
    const fsw = Math.min(G.map.WORLD_W, camX + viewW) - fsx;
    const fsh = Math.min(G.map.WORLD_H, camY + viewH) - fsy;
    if (fsw > 0 && fsh > 0) {
      ctx.drawImage(floorCanvas, fsx, fsy, fsw, fsh, fsx, fsy, fsw, fsh);
      ctx.drawImage(decalCanvas, fsx, fsy, fsw, fsh, fsx, fsy, fsw, fsh);
    }

    // 1b. Burning Napalm Fire Pools on the floor
    for (const fp of G.firePools) {
      const a = Math.min(1, fp.life / 1.2) * (0.78 + 0.22 * Math.sin(G.time * 16 + fp.x));
      const g = ctx.createRadialGradient(fp.x, fp.y, 6, fp.x, fp.y, fp.r);
      g.addColorStop(0, `rgba(255, 224, 110, ${(a * 0.72).toFixed(2)})`);
      g.addColorStop(0.5, `rgba(255, 108, 28, ${(a * 0.58).toFixed(2)})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1c. Boss Mortar Target Telegraphs (painted tactical reticle sprite clipped strictly to walkable floor tiles!)
    if (G.mortars.length) {
      ctx.save();
      ctx.beginPath();
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (G.map.grid[r][c] !== 1) ctx.rect(c * T, r * T, T, T);
        }
      }
      ctx.clip();
      for (const m of G.mortars) {
        const prog = Math.max(0.05, Math.min(1, 1 - m.t / m.max));
        ctx.save();
        ctx.translate(m.x, m.y);
        // Fiery scorched-concrete thermal bloom + glowing ground fissures (NO flat vector dashed rings!)
        const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, m.r * 1.18);
        bg.addColorStop(0, `rgba(255, 198, 92, ${(0.28 + prog * 0.42).toFixed(2)})`);
        bg.addColorStop(0.45, `rgba(214, 58, 22, ${(0.26 + prog * 0.28).toFixed(2)})`);
        bg.addColorStop(0.82, `rgba(120, 18, 10, ${(0.18 + prog * 0.14).toFixed(2)})`);
        bg.addColorStop(1, 'rgba(10, 4, 4, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, m.r * 1.18, 0, Math.PI * 2);
        ctx.fill();
        // Hand-painted outer target lock + converging inner painted strike reticle showing exact detonation countdown!
        if (IMG.mortar_target) {
          const outerSz = m.r * 2.24;
          ctx.save();
          ctx.rotate(G.time * 0.45 + m.x * 0.01);
          ctx.globalAlpha = 0.92;
          ctx.drawImage(IMG.mortar_target, -outerSz * 0.5, -outerSz * 0.5, outerSz, outerSz);
          ctx.restore();
          // Converging bright ember lock-on reticle shrinking smoothly as impact nears!
          const innerSz = outerSz * (0.34 + 0.62 * (1 - prog));
          ctx.save();
          ctx.rotate(-G.time * 1.15 - m.y * 0.01);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.55 + prog * 0.42;
          ctx.drawImage(IMG.mortar_target, -innerSz * 0.5, -innerSz * 0.5, innerSz, innerSz);
          ctx.restore();
        }
        // Subtle heat-ember sparks orbiting inside the blast zone
        ctx.fillStyle = '#ffe294';
        for (let k = 0; k < 6; k++) {
          const ea = G.time * 2.4 + k * 1.047 + m.x * 0.02;
          const er = m.r * (0.35 + 0.48 * ((k * 0.37 + prog) % 1));
          ctx.globalAlpha = 0.45 + 0.45 * Math.sin(G.time * 9 + k);
          ctx.beginPath();
          ctx.arc(Math.cos(ea) * er, Math.sin(ea) * er, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. Soft floor contact shadows directly beneath south-facing 2.5D walls & pillars (textured vertical facades draw in Pass 12 so Lighting2D never crushes them to flat black!)
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (G.map.grid[r][c] !== 1) continue;
        if (r + 1 < G.map.ROWS && G.map.grid[r + 1][c] === 1) continue;
        const x = c * T,
          y = (r + 1) * T;
        const sg = ctx.createLinearGradient(0, y - 2, 0, y + 18);
        sg.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(x - 2, y - 2, T + 4, 20);
      }
    }

    // 3. Sliding Armored Steel Blast Doors
    for (const d of G.map.doors) {
      const slideY = -d.openFrac * (d.h * 0.88);
      ctx.save();
      ctx.translate(d.x, d.y + slideY);
      ctx.rotate(Math.PI * 0.5);
      if (IMG.blast_door) ctx.drawImage(IMG.blast_door, -d.h * 0.5, -d.w * 0.42, d.h, d.w * 0.84);
      ctx.restore();
    }

    // 4. Static strictly 90-degree top-down cover barricades, terminals, crates, barrels & Orbital Drop Pods
    for (const pr of G.map.props) {
      const propImg = IMG.cover_hd || IMG[pr.kind];
      drawGroundedProp(propImg, pr.x, pr.y, Math.max(78, pr.w + 8), 0.54);
    }
    for (const tm of G.map.terminals) {
      if (tm.kind === 'generator') {
        drawGroundedProp(IMG.generator, tm.x, tm.y, 92, 0.52);
      } else {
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
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.46;
          const rsz = 128 * pulse;
          ctx.drawImage(IMG.energy_ring, -rsz * 0.5, -rsz * 0.5, rsz, rsz);
          ctx.restore();
        }
        drawDepotRegion('coil', tm.x, tm.y, 108);
      }
    }
    for (const pod of G.dropPods) {
      if (pod.opened) continue;
      if (IMG.drop_pod) drawGroundedProp(IMG.drop_pod, pod.x, pod.y - pod.z, 68, pod.landed ? 0.54 : 0.25);
    }
    for (const cr of G.map.crates) if (cr.hp > 0) drawGroundedProp(IMG.wood_crate, cr.x, cr.y, 50, 0.48);
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      const wob = b.hp < b.max ? Math.sin(G.time * 42) * 2.5 : 0;
      drawGroundedProp(IMG[b.kind], b.x + wob, b.y, 40, 0.5);
    }

    // 4b. Deployable Painted 2.5D Auto-Turrets [V] (soft grounded glow + tiny metallic timer bar — zero hard rings!)
    for (const t of G.turrets) {
      const lifeRatio = Math.max(0, t.life / t.max);
      ctx.save();
      ctx.translate(t.x, t.y);
      const tg = ctx.createRadialGradient(0, 4, 4, 0, 4, 34);
      tg.addColorStop(0, 'rgba(94, 234, 212, 0.34)');
      tg.addColorStop(0.55, 'rgba(20, 120, 130, 0.14)');
      tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(0, 4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.ellipse(3, 10, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(t.angle);
      if (IMG.turret) ctx.drawImage(IMG.turret, -27, -27, 54, 54);
      ctx.restore();
      // Riveted metallic mini-duration bar matching enemy riveted bars (zero naked rectangle!)
      const bw = 34,
        bh = 5,
        bx = -17,
        by = 22;
      ctx.fillStyle = '#0a1014';
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.strokeStyle = '#9c8352';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
      ctx.fillStyle = '#d4b472';
      ctx.fillRect(bx - 2, by - 2, 2, 2);
      ctx.fillRect(bx + bw, by - 2, 2, 2);
      ctx.fillRect(bx - 2, by + bh, 2, 2);
      ctx.fillRect(bx + bw, by + bh, 2, 2);
      const fw = Math.round(bw * lifeRatio);
      if (fw > 0) {
        const bg = ctx.createLinearGradient(0, by, 0, by + bh);
        bg.addColorStop(0, '#a8fff4');
        bg.addColorStop(0.55, '#2dd4bf');
        bg.addColorStop(1, '#115e59');
        ctx.fillStyle = bg;
        ctx.fillRect(bx, by, fw, bh);
        ctx.fillStyle = 'rgba(8, 12, 16, 0.65)';
        for (let sx = bx + 6; sx < bx + fw; sx += 7) ctx.fillRect(sx, by, 1.5, bh);
      }
      ctx.restore();
    }

    // 5. Ground Pickups & Magnetic XP/Credit/Crystal Shards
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
      if (pk.kind === 'weapon') drawDepotRegion('case', pk.x, pk.y + bob, 46);
      else {
        const key = pk.kind === 'hp' ? 'pickup_hp' : pk.kind === 'psi' ? 'pickup_calm' : pk.kind === 'armor' ? 'pickup_overdrive' : 'pickup_ammo';
        drawGroundedProp(IMG[key], pk.x, pk.y + bob, 36, 0.38);
      }
    }
    for (const dr of G.drops) {
      const bob = Math.sin(G.time * 5 + dr.x) * 2;
      ctx.save();
      ctx.translate(dr.x, dr.y + bob);
      const glowCol =
        dr.kind === 'crystal'
          ? 'rgba(216, 132, 255, 0.56)'
          : dr.kind === 'credit'
            ? 'rgba(255, 206, 86, 0.52)'
            : 'rgba(94, 234, 212, 0.54)';
      const dg = ctx.createRadialGradient(0, 0, 3, 0, 0, 20);
      dg.addColorStop(0, glowCol);
      dg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      if (dr.kind === 'credit' && IMG.drop_credit) {
        ctx.drawImage(IMG.drop_credit, -10, -10, 20, 20);
      } else if (dr.kind === 'crystal' && IMG.drop_crystal) {
        ctx.drawImage(IMG.drop_crystal, -10, -10, 20, 20);
      } else if (IMG.xp_core) {
        ctx.drawImage(IMG.xp_core, -11, -11, 22, 22);
      } else {
        ctx.fillStyle = '#5eead4';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Sliding dying bodies & Dash ghosts & Floor Psi-Vortex
    for (const d of G.dying) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.globalAlpha = 0.9;
      if (d.kind === 'bomber' && IMG.enemy_bomber) {
        ctx.rotate(d.angle);
        ctx.drawImage(IMG.enemy_bomber, -d.w * 0.48, -d.w * 0.44, d.w * 0.96, d.w * 0.88);
      } else drawActorSprite(ctx, d.kind, d.phase, d.angle, d.w, 0);
      ctx.restore();
    }
    for (const gh of G.ghosts) {
      ctx.save();
      ctx.translate(gh.x, gh.y);
      ctx.globalAlpha = (gh.life / gh.max) * 0.42;
      ctx.filter = 'hue-rotate(165deg) brightness(1.4)';
      drawActorSprite(ctx, 'cyborg', gh.phase, gh.angle, 74, 0);
      ctx.restore();
    }
    for (const ex of G.explosions) {
      if (!ex.psi) continue;
      const p = 1 - ex.life / ex.max;
      const sz = ex.r * (0.68 + p * 0.34);
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.rotate(ex.rot + p * 0.9);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - p) * 0.28;
      if (IMG.vfx_vortex) ctx.drawImage(IMG.vfx_vortex, -sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }

    const isEnemyVisible = (e) => {
      if (G.mode === 'survival') return true;
      const dist = Math.hypot(e.x - G.player.x, e.y - G.player.y);
      if (dist < 185) return true;
      const ec = Math.floor(e.x / T),
        er = Math.floor(e.y / T);
      const explored = er >= 0 && er < G.map.ROWS && ec >= 0 && ec < G.map.COLS && G.explored[er][ec];
      if (explored && dist < 640) return true;
      return dist < 560 && SectorMap.hasLOS(G.map, G.player.x, G.player.y, e.x, e.y);
    };

    // 7. Y-sorted live actors with crisp shadows, Elite golden aura, bomber glow & peripheral rim light
    const actors = [];
    for (const e of G.enemies) if (e.hp > 0 && isEnemyVisible(e)) actors.push({ type: 'enemy', y: e.y, ref: e });
    if (!G.dead) actors.push({ type: 'player', y: G.player.y, ref: G.player });
    actors.sort((a, b) => a.y - b.y);

    for (const a of actors) {
      if (a.type === 'player') {
        const p = a.ref;
        ctx.fillStyle = 'rgba(0,0,0,0.62)';
        ctx.beginPath();
        ctx.ellipse(p.x + 5, p.y + 9, 24, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(p.x, p.y);
        const clip = p.psiAnimT > 0 ? 'psi' : p.shootAnimT > 0 ? 'shoot' : 'cyborg';
        const phase = clip === 'shoot' ? (0.20 - p.shootAnimT) / 0.20 : p.phase;
        drawActorSprite(ctx, clip, phase, p.angle, 74, p.kick);
        ctx.restore();
      } else {
        const e = a.ref;
        const hover = e.kind === 'drone' ? 14 : e.kind === 'echo' ? 8 : 0;
        const distP = Math.hypot(e.x - G.player.x, e.y - G.player.y);
        if (distP < 680) {
          const rimR = e.r * (e.elite ? 3.2 : 2.35);
          const rg = ctx.createRadialGradient(e.x, e.y, e.r * 0.22, e.x, e.y, rimR);
          rg.addColorStop(
            0,
            e.elite
              ? 'rgba(255, 212, 74, 0.56)'
              : e.bomber
                ? 'rgba(255, 118, 32, 0.52)'
                : e.kind === 'echo'
                  ? 'rgba(215, 130, 255, 0.44)'
                  : e.kind === 'boss'
                    ? 'rgba(255, 156, 72, 0.42)'
                    : 'rgba(255, 194, 136, 0.44)'
          );
          rg.addColorStop(0.55, e.elite ? 'rgba(245, 166, 36, 0.22)' : 'rgba(0, 0, 0, 0)');
          rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(e.x, e.y, rimR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = e.kind === 'boss' ? 'rgba(0,0,0,0.84)' : e.kind === 'drone' ? 'rgba(0,0,0,0.74)' : 'rgba(0,0,0,0.62)';
        ctx.beginPath();
        ctx.ellipse(
          e.x + 6 + hover * 0.45,
          e.y + 11 + hover * 0.95,
          e.r * (e.kind === 'boss' ? 1.56 : e.kind === 'drone' ? 1.38 : 1.24),
          e.r * (e.kind === 'boss' ? 1.26 : e.kind === 'drone' ? 0.95 : 0.90),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.save();
        ctx.translate(e.x, e.y - hover * 0.4);
        if (e.kind === 'boss' && IMG.boss_hd) {
          const pulse = 1 + Math.sin(G.time * 6) * 0.015;
          ctx.rotate(e.angle);
          if (e.flashT > 0) ctx.filter = 'brightness(1.85) contrast(1.1)';
          else if (e.freezeT > 0) ctx.filter = 'hue-rotate(170deg) saturate(1.7)';
          const bw = 176 * pulse;
          const bh = bw * (IMG.boss_hd.height / IMG.boss_hd.width);
          ctx.drawImage(IMG.boss_hd, -bw * 0.5, -bh * 0.5, bw, bh);
        } else if (e.kind === 'drone' && IMG.drone_hd) {
          const bob = Math.sin(G.time * 9 + e.id) * 2.2;
          ctx.translate(0, bob);
          ctx.rotate(e.angle);
          if (e.flashT > 0) ctx.filter = 'brightness(1.9)';
          else if (e.freezeT > 0) ctx.filter = 'hue-rotate(170deg) saturate(1.7)';
          const dw = 66;
          const dh = dw * (IMG.drone_hd.height / IMG.drone_hd.width);
          ctx.drawImage(IMG.drone_hd, -dw * 0.5, -dh * 0.5, dw, dh);
        } else if (e.bomber && IMG.enemy_bomber) {
          const pulse = 1 + Math.sin(G.time * 14 + e.id) * 0.08;
          ctx.rotate(e.angle);
          if (e.freezeT > 0) ctx.filter = 'hue-rotate(170deg) saturate(1.7)';
          ctx.drawImage(IMG.enemy_bomber, -e.w * 0.5 * pulse, -e.w * 0.46 * pulse, e.w * pulse, e.w * 0.92 * pulse);
        } else {
          drawActorSprite(ctx, e.kind, e.phase, e.angle, e.w, 0, e.flashT > 0, e.freezeT > 0);
        }
        ctx.restore();
      }
    }

    // 8. Casings, grenades & dust
    for (const c of G.casings) {
      ctx.save();
      ctx.translate(c.x, c.y - c.z * 0.7);
      ctx.rotate(c.rot);
      ctx.fillStyle = '#f8df8c';
      ctx.fillRect(-3.4, -1.3, 6.8, 2.6);
      ctx.restore();
    }
    for (const gr of G.grenades) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(gr.x, gr.y + 4, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = gr.mini ? '#7a3428' : '#39463e';
      ctx.beginPath();
      ctx.arc(gr.x, gr.y - gr.z * 0.75, gr.mini ? 4.2 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(G.time * 28) > 0) {
        ctx.fillStyle = '#ff3838';
        ctx.beginPath();
        ctx.arc(gr.x, gr.y - gr.z * 0.75, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(225, 215, 190, 0.34)';
    for (const d of G.dust) {
      if (d.x < camX || d.x > camX + vw || d.y < camY || d.y > camY + vh) continue;
      ctx.fillRect(d.x, d.y, d.sz, d.sz);
    }

    ctx.restore(); // end world transform before Lighting2D pass

    // 11. REAL-TIME RAYCAST SHADOWS & DYNAMIC LIGHTMAP PASS
    const dynamicLights = [];
    for (const l of G.map.lamps) {
      const mult = G.dailyMut && G.dailyMut.blackout ? 0.35 : 1.0;
      const boost = (G.powerOn && l.powerBoost ? l.powerBoost : l.intensity) * mult;
      dynamicLights.push({ ...l, intensity: boost });
    }
    for (const ex of G.explosions) {
      const p = ex.life / ex.max;
      dynamicLights.push({ x: ex.x, y: ex.y, r: ex.r * 2.1, rgb: ex.rgb, intensity: 1.0 * p });
    }
    for (const fp of G.firePools) {
      dynamicLights.push({ x: fp.x, y: fp.y, r: fp.r * 2.1, rgb: '255, 128, 42', intensity: 0.78 * Math.min(1, fp.life) });
    }
    for (const pod of G.dropPods) {
      if (!pod.opened) dynamicLights.push({ x: pod.x, y: pod.y, r: 150, rgb: '84, 244, 214', intensity: 0.85, pulse: 3.0 });
    }
    for (const e of G.enemies) {
      if (e.hp <= 0 || !isEnemyVisible(e)) continue;
      if (e.kind === 'drone') {
        dynamicLights.push({ x: e.x, y: e.y, r: 125, rgb: '255, 168, 72', intensity: 0.85 });
        dynamicLights.push({ x: e.x + Math.cos(e.angle) * 58, y: e.y + Math.sin(e.angle) * 58, r: 120, rgb: '255, 68, 56', intensity: 0.68 });
      } else if (e.bomber) {
        dynamicLights.push({ x: e.x, y: e.y, r: 95, rgb: '255, 124, 38', intensity: 0.68, pulse: 8.0 });
      } else if (e.elite) {
        dynamicLights.push({ x: e.x, y: e.y, r: 120, rgb: '255, 206, 72', intensity: 0.68 });
      } else {
        // Subtle eerie warm/crimson peripheral visibility pool so dark corridor & edge enemies stay cleanly legible!
        dynamicLights.push({ x: e.x, y: e.y, r: 122, rgb: e.kind === 'echo' ? '208, 122, 255' : '248, 192, 148', intensity: 0.80 });
      }
    }
    for (const b of G.map.barrels) {
      if (b.hp <= 0) continue;
      dynamicLights.push({ x: b.x, y: b.y, r: 58, rgb: '248, 152, 94', intensity: 0.44 });
    }
    for (const cr of G.map.crates) {
      if (cr.hp <= 0) continue;
      dynamicLights.push({ x: cr.x, y: cr.y, r: 58, rgb: '232, 196, 138', intensity: 0.42 });
    }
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

    ctx.save();
    ctx.scale(z, z);
    Lighting2D.render(ctx, viewW, viewH, camX, camY, {
      playerX: G.player.x,
      playerY: G.player.y,
      aimAngle: G.player.angle,
      flashlightOn: G.player.torch,
      powerOn: G.powerOn,
      segments: G.map.segments,
      lights: dynamicLights,
      muzzleFlash: G.muzzleFlash,
      time: G.time,
      ambientBoost: !started ? 1.5 : G.dailyMut && G.dailyMut.blackout ? 0.65 : G.mode === 'survival' ? 1.18 : 1.08
    });
    ctx.restore();

    // 12. POST-LIGHTING PASS: Laser -> Tracers/Flames/Explosions -> 2.5D Wall Roofs -> Enemy HP Bars!
    ctx.save();
    ctx.scale(z, z);
    ctx.translate(-camX, -camY);

    // Tactical Laser Sight: stops cleanly at FIRST ENEMY OR WALL (hidden during Pause/Level-Up modal!)
    if (started && !paused && !G.dead && !G.victory) {
      const mz = getMuzzlePos();
      const maxAimDist = touchMove.active || touchFireDown ? 380 : Math.min(520, Math.max(40, Math.hypot(mouse.worldX - mz.x, mouse.worldY - mz.y)));
      const dx = Math.cos(G.player.angle),
        dy = Math.sin(G.player.angle);
      const hit = SectorMap.raycast(G.map, mz.x, mz.y, dx, dy, maxAimDist);
      let lDist = hit.dist;
      let hitAny = hit.hit;
      for (const e of G.enemies) {
        if (e.hp <= 0) continue;
        const vx = e.x - mz.x,
          vy = e.y - mz.y;
        const along = vx * dx + vy * dy;
        const perp = Math.abs(vx * dy - vy * dx);
        if (along > 0 && along < lDist && perp < e.r + 7) {
          lDist = along;
          hitAny = true;
        }
      }
      // Stop tactical laser at EXACT visual contour edge of intact explosive barrels & crates!
      for (const b of G.map.barrels) {
        if (b.hp <= 0) continue;
        const tHit = rayHitBox(mz.x, mz.y, dx, dy, b.x - 19, b.y - 24, b.x + 19, b.y + 18);
        if (tHit !== null && tHit > 0 && tHit < lDist) {
          lDist = tHit;
          hitAny = true;
        }
      }
      for (const cr of G.map.crates) {
        if (cr.hp <= 0) continue;
        const tHit = rayHitBox(mz.x, mz.y, dx, dy, cr.x - 22, cr.y - 22, cr.x + 22, cr.y + 18);
        if (tHit !== null && tHit > 0 && tHit < lDist) {
          lDist = tHit;
          hitAny = true;
        }
      }
      const lx = mz.x + dx * lDist,
        ly = mz.y + dy * lDist;
      const wId = WEAPONS[G.player.weapon].id;
      const wCol = wId === 'arc' ? 'rgba(103,245,255,0.44)' : wId === 'plasma' ? 'rgba(232,121,249,0.44)' : 'rgba(255,82,66,0.42)';
      ctx.strokeStyle = wCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(mz.x, mz.y);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      if (hitAny) {
        ctx.fillStyle = wCol.replace('0.42', '0.94').replace('0.44', '0.94');
        ctx.beginPath();
        ctx.arc(lx, ly, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Emissive Tracers, Flamethrower Flames, Orbital Blades & Branching Plasma Arcs
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const fl of G.flames) {
      const p = fl.life / fl.max;
      const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, fl.r);
      g.addColorStop(0, `rgba(255, 244, 160, ${(p * 0.85).toFixed(2)})`);
      g.addColorStop(0.45, `rgba(255, 118, 28, ${(p * 0.65).toFixed(2)})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
      ctx.fill();
    }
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
        const streakLen = Math.min(len, tr.shotgun ? 125 : 210);
        const ex = tr.x1 + (dx / len) * streakLen;
        const ey = tr.y1 + (dy / len) * streakLen;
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

    // Painterly fire explosions (below 2.5D wall roofs!)
    let heroCoveredByBlast = false;
    for (const ex of G.explosions) {
      if (ex.psi) continue;
      const p = 1 - ex.life / ex.max;
      const sz = ex.r * (0.82 + p * 0.45);
      if (!G.dead && Math.hypot(ex.x - G.player.x, ex.y - G.player.y) < sz + 26) heroCoveredByBlast = true;
      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.rotate(ex.rot);
      ctx.globalAlpha = (1 - p) * 0.84;
      const tex = ex.alt ? IMG.vfx_explosion2 || IMG.vfx_explosion : IMG.vfx_explosion;
      if (tex) ctx.drawImage(tex, -sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }
    // Always preserve Hero silhouette visibility above explosion smoke & dense VFX!
    if (heroCoveredByBlast && !G.dead) {
      const p = G.player;
      ctx.save();
      ctx.strokeStyle = 'rgba(118, 245, 228, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, p.r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.translate(p.x, p.y);
      const clip = p.psiAnimT > 0 ? 'psi' : p.shootAnimT > 0 ? 'shoot' : 'cyborg';
      const phase = clip === 'shoot' ? (0.20 - p.shootAnimT) / 0.20 : p.phase;
      drawActorSprite(ctx, clip, phase, p.angle, 74, p.kick);
      ctx.restore();
    }

    // Soft atmospheric rim-glow & predator eyes for shadow-zone enemies (no hard circular token outline!)
    for (const e of G.enemies) {
      if (e.hp <= 0 || e.kind === 'boss' || !isEnemyVisible(e)) continue;
      const dx = e.x - G.player.x,
        dy = e.y - G.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 180 || dist > 680) continue;
      const angToE = Math.atan2(dy, dx);
      const angDiff = Math.abs(Math.atan2(Math.sin(angToE - G.player.angle), Math.cos(angToE - G.player.angle)));
      if (G.player.torch && angDiff < 0.56) continue;
      ctx.save();
      const sg = ctx.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.r + 22);
      sg.addColorStop(0, e.kind === 'echo' ? 'rgba(216, 138, 255, 0.44)' : 'rgba(255, 168, 114, 0.42)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 22, 0, Math.PI * 2);
      ctx.fill();
      const ex = e.x + Math.cos(e.angle) * (e.r * 0.45);
      const ey = e.y + Math.sin(e.angle) * (e.r * 0.45);
      const px = -Math.sin(e.angle) * 3.6,
        py = Math.cos(e.angle) * 3.6;
      ctx.fillStyle = e.kind === 'echo' ? '#e2a6ff' : '#ff6b4a';
      ctx.beginPath();
      ctx.arc(ex + px, ey + py, 2.0, 0, Math.PI * 2);
      ctx.arc(ex - px, ey - py, 2.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2.5D Textured South-Facing Vertical Concrete & Steel Wall/Pillar Facades (drawn post-lightmap with distance shading so vertical faces NEVER crush into flat black rectangles!)
    const wf = IMG.wall_front;
    const isWallAt = (rr, cc) => (rr < 0 || rr >= G.map.ROWS || cc < 0 || cc >= G.map.COLS ? true : G.map.grid[rr][cc] === 1);
    const c1Ext = Math.ceil((camX + viewW) / T) + 1;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1Ext; c++) {
        if (!isWallAt(r, c) || isWallAt(r + 1, c)) continue;
        const x = c * T,
          y = (r + 1) * T - WH;
        if (wf) {
          ctx.drawImage(wf, (c % 2) * 128, 108, 128, 148, x, y, T, WH);
        } else {
          ctx.fillStyle = '#3f474e';
          ctx.fillRect(x, y, T, WH);
        }
        // Subtle moody distance vignette & crisp architectural shadow lip under roof cap (keeps full painted concrete & hazard stripe detail visible!)
        const distP = Math.hypot(x + T * 0.5 - G.player.x, y + WH * 0.5 - G.player.y);
        const shadeA = Math.min(0.56, 0.20 + (distP / 780) * 0.34);
        ctx.fillStyle = `rgba(8, 13, 18, ${shadeA.toFixed(2)})`;
        ctx.fillRect(x, y, T, WH);
        const lip = ctx.createLinearGradient(0, y, 0, y + 7);
        lip.addColorStop(0, 'rgba(0, 0, 0, 0.64)');
        lip.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lip;
        ctx.fillRect(x, y, T, 7);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.fillRect(x, y + WH - 2, T, 2);
      }
    }

    // 2.5D Continuous Seamless Bunker Bulkhead Wall Mass + Detailed Standalone Pillar Caps (ZERO square wall grid!)
    const pillarPool = [IMG.pillar_cap_a, IMG.pillar_cap_b, IMG.wall_roof_panel].filter(Boolean);
    const bulkPat = IMG.roof_bulkhead ? ctx.createPattern(IMG.roof_bulkhead, 'repeat') : null;
    const inVaultNow = G.mode !== 'survival' && (G.zoneTriggers.vault || (G.player.x > 28.5 * T && G.player.y > 18.5 * T));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1Ext; c++) {
        if (!isWallAt(r, c)) continue;
        const x = c * T,
          y = r * T - WH;
        const nUp = isWallAt(r - 1, c);
        const nDn = isWallAt(r + 1, c);
        const nLt = isWallAt(r, c - 1);
        const nRt = isWallAt(r, c + 1);
        const isPillar = !nUp && !nDn && !nLt && !nRt;
        const h = ((c * 374761393) ^ (r * 668265263) ^ ((c + r) * 2147483647)) >>> 0;

        if (isPillar && pillarPool.length) {
          const capTex = pillarPool[(c * 3 + r * 5) % pillarPool.length];
          ctx.save();
          ctx.translate(x + T * 0.5, y + T * 0.5);
          ctx.rotate(((h >>> 2) & 3) * (Math.PI * 0.5));
          ctx.drawImage(capTex, -T * 0.5 - 0.3, -T * 0.5 - 0.3, T + 0.6, T + 0.6);
          ctx.restore();
        } else if (bulkPat) {
          ctx.fillStyle = bulkPat;
          ctx.fillRect(x - 0.3, y - 0.3, T + 0.6, T + 0.6);
          // Deepen inactive outer perimeter walls around the Boss Vault so the arena pops like a dramatic stage!
          if (inVaultNow && (c < 29 || c > 37 || r < 20 || r > 27)) {
            ctx.fillStyle = 'rgba(5, 8, 12, 0.44)';
            ctx.fillRect(x - 0.3, y - 0.3, T + 0.6, T + 0.6);
          }
        } else {
          ctx.fillStyle = '#18222a';
          ctx.fillRect(x, y, T + 0.6, T + 0.6);
        }
        if (!nUp) {
          const g = ctx.createLinearGradient(0, y, 0, y + 8);
          g.addColorStop(0, 'rgba(186, 206, 220, 0.28)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, T, 8);
        }
        if (!nDn) {
          const g = ctx.createLinearGradient(0, y + T - 9, 0, y + T);
          g.addColorStop(0, 'rgba(0, 0, 0, 0)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0.80)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y + T - 9, T, 9);
        }
        if (!nLt) {
          const g = ctx.createLinearGradient(x, 0, x + 7, 0);
          g.addColorStop(0, 'rgba(182, 202, 218, 0.24)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, 7, T);
        }
        if (!nRt) {
          const g = ctx.createLinearGradient(x + T - 8, 0, x + T, 0);
          g.addColorStop(0, 'rgba(0, 0, 0, 0)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0.76)');
          ctx.fillStyle = g;
          ctx.fillRect(x + T - 8, y, 8, T);
        }
      }
    }

    // When fighting inside Boss Vault, gently dim the inactive left hall so visual focus locks 100% on the Boss Arena!
    if (inVaultNow && camX < 28 * T) {
      ctx.fillStyle = 'rgba(4, 7, 10, 0.72)';
      ctx.fillRect(camX, camY, Math.max(0, 28 * T - camX), viewH);
    }

    // Painted riveted steel nameplate + bronze objective compass over Vault Psi-Core reactor (zero redundant "ЦЕЛЬ:")
    if (inVaultNow && started && !paused && !G.victory) {
      const core = G.map.terminals.find((tm) => tm.id === 'psicore');
      if (core) {
        const tag = G.bossDead ? 'ПСИ-ЯДРО [E]' : 'ПСИ-ЯДРО';
        const tx = Math.round(core.x + 18);
        const ty = Math.round(core.y + 62);
        ctx.save();
        ctx.font = '800 10.5px Consolas, monospace';
        const textW = Math.ceil(ctx.measureText(tag).width);
        const icoSz = IMG.ico_compass ? 15 : 0;
        const tw = textW + (icoSz ? icoSz + 6 : 0) + 22;
        const th = 22;
        if (IMG.nameplate) {
          ctx.drawImage(IMG.nameplate, tx - tw * 0.5, ty - th * 0.5, tw, th);
        } else {
          ctx.fillStyle = 'rgba(6, 12, 16, 0.90)';
          ctx.fillRect(tx - tw * 0.5, ty - th * 0.5, tw, th);
        }
        const contentW = textW + (icoSz ? icoSz + 5 : 0);
        const startX = tx - contentW * 0.5;
        if (IMG.ico_compass) {
          ctx.drawImage(IMG.ico_compass, startX, ty - icoSz * 0.5, icoSz, icoSz);
        }
        ctx.fillStyle = G.bossDead ? '#88fff0' : '#e4f6ff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.fillText(tag, startX + (icoSz ? icoSz + 5 : 0), ty + 0.5);
        ctx.restore();
      }
    }

    // Orbital Psi-Blades rendered cleanly ABOVE wall edges so blades never suffer hard cut-off clipping!
    if (G.build.orbitalCount > 0 && !G.dead) {
      for (let i = 0; i < G.build.orbitalCount; i++) {
        const a = G.player.orbitalAngle + (i / G.build.orbitalCount) * Math.PI * 2;
        const bx = G.player.x + Math.cos(a) * 56;
        const by = G.player.y + Math.sin(a) * 56;
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.translate(bx, by);
        ctx.rotate(a + Math.PI * 0.5);
        if (IMG.psi_blade) {
          ctx.drawImage(IMG.psi_blade, -17, -17, 34, 34);
        } else {
          const og = ctx.createRadialGradient(0, 0, 2, 0, 0, 15);
          og.addColorStop(0, '#ffffff');
          og.addColorStop(0.4, '#67f5ff');
          og.addColorStop(1, 'rgba(170, 76, 255, 0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Riveted Metallic Segmented Enemy HP Bars (on ALL visible enemies in frame so none hide in dark corridors!)
    for (const e of G.enemies) {
      if (e.hp <= 0 || e.kind === 'boss' || !isEnemyVisible(e)) continue;
      const bw = e.elite ? 54 : 46,
        bh = 8;
      const bx = Math.round(e.x - bw * 0.5);
      const by = Math.round(e.y - e.r - 28);
      ctx.fillStyle = '#0c1115';
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.strokeStyle = e.elite ? '#ffd166' : '#9c8352';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
      ctx.fillStyle = '#d4b472';
      ctx.fillRect(bx - 2, by - 2, 2, 2);
      ctx.fillRect(bx + bw, by - 2, 2, 2);
      ctx.fillRect(bx - 2, by + bh, 2, 2);
      ctx.fillRect(bx + bw, by + bh, 2, 2);
      const ratio = Math.max(0, e.hp / e.maxHp);
      const fillW = Math.round(bw * ratio);
      if (fillW > 0) {
        const bg = ctx.createLinearGradient(0, by, 0, by + bh);
        bg.addColorStop(0, e.elite ? '#ffe078' : '#ff8a78');
        bg.addColorStop(0.5, e.elite ? '#e6981c' : '#dc2c22');
        bg.addColorStop(1, e.elite ? '#8f5208' : '#85130d');
        ctx.fillStyle = bg;
        ctx.fillRect(bx, by, fillW, bh);
        ctx.fillStyle = 'rgba(8, 12, 16, 0.72)';
        for (let sx = bx + 6; sx < bx + fillW; sx += 7) ctx.fillRect(sx, by, 1.5, bh);
      }
    }

    // Floating Damage, Crits & Loot Callouts (clamped cleanly below top HUD so numbers never drift under buttons!)
    ctx.textAlign = 'center';
    for (const f of G.floats) {
      const fy = Math.max(camY + 86, f.y);
      ctx.save();
      ctx.font = `800 ${f.size || 13}px Consolas, monospace`;
      ctx.globalAlpha = Math.min(1, (f.life / f.max) * 1.4);
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = 'rgba(4, 6, 9, 0.96)';
      ctx.lineWidth = 5.5;
      ctx.strokeText(f.text, f.x, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    }

    // Pulsing hand-painted bronze objective compass beacon over terminals / unopened Drop Pods!
    const obj = getActiveObjectivePos();
    const beaconImg = IMG.ico_compass || IMG.objective_arrow;
    if (obj && obj.kind !== 'boss' && started && !paused && !G.victory && beaconImg) {
      const ox = obj.x - camX,
        oy = obj.y - camY;
      if (ox > 32 && ox < viewW - 32 && oy > 32 && oy < viewH - 32) {
        const pulse = Math.sin(G.time * 4.5) * 4;
        ctx.save();
        const bg = ctx.createRadialGradient(obj.x, obj.y - 54 + pulse, 2, obj.x, obj.y - 54 + pulse, 24);
        bg.addColorStop(0, 'rgba(255, 208, 86, 0.45)');
        bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(obj.x, obj.y - 54 + pulse, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(beaconImg, obj.x - 16, obj.y - 70 + pulse, 32, 32);
        ctx.restore();
      } else {
        // Crisp directional screen-edge bronze compass pointing toward off-screen objective (e.g. Северный генератор)!
        const ang = Math.atan2(obj.y - (camY + viewH * 0.5), obj.x - (camX + viewW * 0.5));
        const marginX = viewW * 0.42;
        const marginY = viewH * 0.36;
        const cosA = Math.cos(ang),
          sinA = Math.sin(ang);
        const tEdge = Math.min(
          Math.abs(cosA) > 0.001 ? marginX / Math.abs(cosA) : 1e6,
          Math.abs(sinA) > 0.001 ? marginY / Math.abs(sinA) : 1e6
        );
        const ex = camX + viewW * 0.5 + cosA * tEdge;
        const ey = camY + viewH * 0.5 + sinA * tEdge;
        const pulse = 1 + Math.sin(G.time * 5.0) * 0.07;
        ctx.save();
        ctx.translate(ex, ey);
        const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
        bg.addColorStop(0, 'rgba(255, 198, 72, 0.46)');
        bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(beaconImg, -15 * pulse, -15 * pulse, 30 * pulse, 30 * pulse);
        ctx.rotate(ang);
        ctx.fillStyle = '#ffd978';
        ctx.strokeStyle = '#1b1409';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(14, -6);
        ctx.lineTo(16, 0);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();

    // 13. Screen-space FX & Painted Riveted Bronze/Crimson Optical Crosshair Reticle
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

    if (started && !paused && !G.dead && !G.victory && !matchMedia('(pointer: coarse)').matches) {
      const cx = mouse.x,
        cy = mouse.y;
      const rad = 14 + G.player.kick * 6 + WEAPONS[G.player.weapon].spread * 22;
      ctx.save();
      const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad + 12);
      rg.addColorStop(0, 'rgba(255, 118, 52, 0.34)');
      rg.addColorStop(0.55, 'rgba(218, 165, 72, 0.14)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 12, 0, Math.PI * 2);
      ctx.fill();
      if (IMG.ico_fire) {
        const bgHalo = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad + 9);
        bgHalo.addColorStop(0, 'rgba(4, 8, 12, 0.84)');
        bgHalo.addColorStop(0.62, 'rgba(4, 8, 12, 0.45)');
        bgHalo.addColorStop(1, 'rgba(4, 8, 12, 0)');
        ctx.fillStyle = bgHalo;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 248, 236, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.98;
        const rsz = (rad + 3) * 1.82;
        ctx.drawImage(IMG.ico_fire, cx - rsz * 0.5, cy - rsz * 0.5, rsz, rsz);
        ctx.globalAlpha = 1.0;
      } else {
        ctx.strokeStyle = '#d9b56c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (G.player.reloadT > 0) {
        const prog = 1 - G.player.reloadT / Math.max(0.01, G.player.reloadMax);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 9, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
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
    c.save();
    tracePath();
    c.strokeStyle = 'rgba(84, 216, 255, 0.28)';
    c.lineWidth = lw * 3.4;
    c.stroke();
    tracePath();
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.stroke();
    tracePath();
    c.strokeStyle = '#ffffff';
    c.lineWidth = lw * 0.42;
    c.stroke();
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
    rctx.clearRect(0, 0, rw, rh);
    const rgBg = rctx.createRadialGradient(rw * 0.5, rh * 0.5, 8, rw * 0.5, rh * 0.5, rw * 0.68);
    rgBg.addColorStop(0, 'rgba(12, 42, 32, 0.72)');
    rgBg.addColorStop(0.75, 'rgba(6, 22, 16, 0.80)');
    rgBg.addColorStop(1, 'rgba(3, 10, 8, 0.92)');
    rctx.fillStyle = rgBg;
    rctx.fillRect(0, 0, rw, rh);

    rctx.strokeStyle = 'rgba(84, 228, 174, 0.12)';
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
    // Concentric tactical CRT scope range rings + scanline sheen
    for (const rad of [22, 44]) {
      rctx.strokeStyle = 'rgba(92, 238, 186, 0.16)';
      rctx.beginPath();
      rctx.arc(rw * 0.5, rh * 0.5, rad, 0, Math.PI * 2);
      rctx.stroke();
    }

    for (let r = 0; r < G.map.ROWS; r++) {
      for (let c = 0; c < G.map.COLS; c++) {
        if (!G.explored[r][c]) continue;
        rctx.fillStyle = G.map.grid[r][c] === 1 ? 'rgba(92, 182, 152, 0.52)' : 'rgba(26, 62, 52, 0.58)';
        rctx.fillRect(c * sx, r * sy, Math.ceil(sx), Math.ceil(sy));
      }
    }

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

    for (const d of G.map.doors) {
      rctx.fillStyle = d.locked ? '#ff4a3d' : '#45f5a4';
      rctx.fillRect((d.x / G.map.TILE) * sx - 2, (d.y / G.map.TILE) * sy - 4, 4, 8);
    }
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
    for (const e of G.enemies) {
      if (e.hp <= 0) continue;
      if (G.mode !== 'survival' && Math.hypot(e.x - G.player.x, e.y - G.player.y) > 660 && e.kind !== 'boss') continue;
      const ex = (e.x / G.map.WORLD_W) * rw,
        ey = (e.y / G.map.WORLD_H) * rh;
      rctx.fillStyle = e.kind === 'boss' ? '#ff9442' : e.elite ? '#ffd166' : '#ff5247';
      rctx.beginPath();
      rctx.arc(ex, ey, e.kind === 'boss' ? 3.2 : e.elite ? 2.5 : 1.9, 0, Math.PI * 2);
      rctx.fill();
    }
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
        <kbd>${w.slot}</kbd><img src="${weaponIconUrl(w)}" alt="">
      </button>`;
    }).join('');
    rack.querySelectorAll('.w-slot').forEach((btn) => {
      btn.addEventListener('click', () => selectWeapon(btn.dataset.weapon));
    });
    syncMobileSwapPips();
  }

  function syncMobileSwapPips() {
    const badgeEl = document.getElementById('tSwapBadge');
    if (!badgeEl || !G) return;
    const w = WEAPONS[G.player.weapon];
    badgeEl.textContent = String(w ? w.slot : 1);
  }

  function selectWeapon(wid) {
    if (!G || !G.player.owned[wid] || G.player.weapon === wid) return;
    G.player.weapon = wid;
    G.player.reloadT = 0;
    buildWeaponRack();
    syncHUD();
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
    document.getElementById('lvlBadge').textContent = 'Ур.' + p.level;
    document.getElementById('xpFill').style.width = Math.min(100, (p.xp / Math.max(1, p.xpNext)) * 100) + '%';

    document.getElementById('killCount').textContent = String(G.kills);
    document.getElementById('runCredits').textContent = String(G.creditsEarned);
    document.getElementById('weaponName').textContent = w.name;
    document.getElementById('magVal').textContent = p.mag[w.id];
    document.getElementById('resVal').textContent = w.inf ? '∞' : p.reserve[w.id];
    document.getElementById('reloadTag').hidden = p.reloadT <= 0;
    document.getElementById('grenVal').textContent = p.grenades;
    document.getElementById('chipGrenade').classList.toggle('cd', p.grenades <= 0);

    const psiBlocked = p.psiCD > 0 || p.psi < 30;
    document.getElementById('chipPsi').classList.toggle('cd', psiBlocked);
    const psiTxt = p.psiCD > 0 ? Math.ceil(p.psiCD) + 'с' : '';
    document.getElementById('psiVal').textContent = psiTxt;

    const dashChip = document.getElementById('chipDash');
    if (dashChip) dashChip.classList.toggle('cd', p.dashCD > 0);
    document.getElementById('dashVal').textContent = p.dashCD > 0 ? Math.ceil(p.dashCD) + 'с' : '';

    const turretChip = document.getElementById('chipTurret');
    const tTurretBtn = document.getElementById('tTurret');
    if (turretChip) {
      turretChip.hidden = !p.hasTurret;
      turretChip.classList.toggle('cd', p.turretCD > 0);
      document.getElementById('turretVal').textContent = p.turretCD > 0 ? Math.ceil(p.turretCD) + 'с' : '';
    }
    if (tTurretBtn) {
      tTurretBtn.hidden = !p.hasTurret;
      tTurretBtn.classList.toggle('cd', p.turretCD > 0);
      const tv = document.getElementById('tTurretVal');
      if (tv) {
        tv.textContent = p.turretCD > 0 ? Math.ceil(p.turretCD) + 'с' : '';
        tv.hidden = p.turretCD <= 0;
      }
    }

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
    const iconUrl = weaponIconUrl(w);
    if (tSwapIco && tSwapIco.dataset.wid !== w.id) {
      tSwapIco.src = iconUrl;
      tSwapIco.dataset.wid = w.id;
    }

    // Boss bar OR Combo/Wave Banner
    const boss = G.enemies.find(
      (e) =>
        e.kind === 'boss' &&
        e.hp > 0 &&
        (G.mode === 'survival' || G.zoneTriggers.vault || (e.alerted && SectorMap.hasLOS(G.map, p.x, p.y, e.x, e.y)))
    );
    const bossEl = document.getElementById('bossBar');
    const comboEl = document.getElementById('comboBanner');
    const missionEl = document.getElementById('missionPill');
    if (boss) {
      bossEl.hidden = false;
      comboEl.hidden = true;
      if (missionEl) missionEl.hidden = true;
      document.getElementById('radioLine').hidden = true;
      const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      document.getElementById('bossFill').style.width = pct + '%';
    } else {
      bossEl.hidden = true;
      if (missionEl && G.mode !== 'survival') missionEl.hidden = false;
      const showWave = G.mode === 'survival';
      const showCombo = G.combo >= 2;
      comboEl.hidden = !(showWave || showCombo);
      const wb = document.getElementById('waveBadge');
      const cp = document.getElementById('comboPill');
      wb.hidden = !showWave;
      wb.textContent = `ВОЛНА ${G.wave}`;
      cp.hidden = !showCombo;
      cp.textContent = showWave ? `КОМБО ×${G.combo}` : `СЕРИЯ ×${G.combo}`;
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

  function finishRun(victory) {
    const bonusCr = victory ? Math.round(140 * G.mods.creditMult) : 0;
    const bonusCry = victory ? (G.mode === 'daily' && G.dailyMut ? G.dailyMut.bonusCrystals : 3) : 0;
    G.creditsEarned += bonusCr;
    G.crystalsEarned += bonusCry;

    Meta.commitRunResults({
      mode: G.mode,
      victory,
      kills: G.kills,
      bossesKilled: G.bossesKilled,
      wave: G.wave,
      bestCombo: G.bestCombo,
      creditsEarned: G.creditsEarned,
      crystalsEarned: G.crystalsEarned
    });

    const ov = document.getElementById('endOverlay');
    document.getElementById('endKicker').textContent = victory ? 'ЗАЧИСТКА ВЫПОЛНЕНА' : G.mode === 'survival' ? `ВЫЖИВАНИЕ · ВОЛНА ${G.wave}` : 'НОСИТЕЛЬ ПОТЕРЯН';
    document.getElementById('endTitle').textContent = victory ? 'ПСИ-ЯДРО СТАБИЛИЗИРОВАНО' : 'КИБОРГ УНИЧТОЖЕН';
    document.getElementById('endDesc').textContent = victory
      ? 'Добытые кредиты и кристаллы доставлены в Оружейную — усиль импланты и попробуй более высокую угрозу.'
      : 'Все собранные кредиты, кристаллы и прогресс контрактов сохранены. Прокачайся в Оружейной и вернись в бой!';

    const acc = G.shotsFired ? Math.round((G.shotsHit / G.shotsFired) * 100) : 0;
    document.getElementById('endStats').innerHTML = `
      <div class="stat-cell"><span>УНИЧТОЖЕНО</span><b>${G.kills}</b></div>
      <div class="stat-cell"><span>ТОЧНОСТЬ</span><b>${acc}%</b></div>
      <div class="stat-cell"><span>МАКС. КОМБО</span><b>×${Math.max(1, G.bestCombo)}</b></div>
      <div class="stat-cell"><span>УРОВЕНЬ</span><b>${G.player.level}</b></div>
      <div class="stat-cell"><span>КРЕДИТЫ</span><b>+${G.creditsEarned}</b></div>
      <div class="stat-cell"><span>КРИСТАЛЛЫ</span><b>+${G.crystalsEarned}</b></div>
    `;
    ov.hidden = false;
  }

  /* ================================================================
     COMMAND HUB UI (DEPLOY · ARMORY · CONTRACTS)
     ================================================================ */
  function renderHub() {
    const d = Meta.get();
    const v2a = globalThis.V2Assets || {};
    const crIco = `<img class="inline-ico" src="vendor/ui/items/scrap.png" alt="">`;
    const cryIco = `<img class="inline-ico" src="vendor/ui/items/shard.png" alt="">`;
    const lockIco = `<img class="inline-ico lock-ico" src="vendor/console/lock.png" alt="">`;
    const threatIco = v2a.ico_threat ? `<img class="threat-ico" src="${v2a.ico_threat.url}" alt="">` : '';

    document.getElementById('hubCredits').textContent = String(d.credits);
    document.getElementById('hubCrystals').textContent = String(d.crystals);
    document.getElementById('contractDot').hidden = !Meta.hasClaimableContract();

    document.querySelectorAll('.hub-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === activeHubTab);
    });
    const titleOv = document.getElementById('titleOverlay');
    if (titleOv) titleOv.classList.toggle('armory-bg', activeHubTab === 'armory');
    document.getElementById('tabDeploy').hidden = activeHubTab !== 'deploy';
    document.getElementById('tabArmory').hidden = activeHubTab !== 'armory';
    document.getElementById('tabContracts').hidden = activeHubTab !== 'contracts';

    // 1. Deploy Tab (Painterly Mode Banners + Classes with compact mobile stats + Unified Cyan Threat Selection)
    const daily = Meta.getDailyConfig();
    const modeGrid = document.getElementById('modeGrid');
    modeGrid.innerHTML = ['campaign', 'survival', 'daily']
      .map((mid) => {
        const m = Meta.MODES[mid];
        const bannerUrl = v2a[m.bannerKey] ? v2a[m.bannerKey].url : '';
        const tag =
          mid === 'survival'
            ? d.stats.bestWave > 0
              ? `РЕКОРД: В-${d.stats.bestWave}`
              : '4 ПРОЛОМА'
            : mid === 'daily'
              ? `×${daily.mutator.rewardMult.toFixed(1)}<img class="inline-ico tag-cr-ico" src="vendor/ui/items/scrap.png" alt=""> · +${daily.mutator.bonusCrystals} ${cryIco}`
              : '6 ОТСЕКОВ';
        const sub = mid === 'daily' ? daily.mutator.name : m.sub;
        const desc = mid === 'daily' ? daily.mutator.desc : m.desc;
        const shortRule = mid === 'daily' ? `<span class="mode-short-rule">${daily.mutator.short}</span>` : '';
        return `<button class="mode-card ${d.selectedMode === mid ? 'active' : ''}" data-mode="${mid}">
          <div class="mode-banner" style="background-image:url('${bannerUrl}')"></div>
          <div class="mode-body">
            <div class="mode-head"><strong>${m.name}</strong><span class="mode-tag">${tag}</span></div>
            <span class="mode-sub">${sub}</span>
            ${shortRule}
            <span class="mode-desc">${desc}</span>
          </div>
        </button>`;
      })
      .join('');
    modeGrid.querySelectorAll('.mode-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        d.selectedMode = btn.dataset.mode;
        Meta.save();
        AudioFX.pickup();
        G = newGameState();
        renderHub();
      });
    });

    const classGrid = document.getElementById('classGrid');
    classGrid.innerHTML = Object.values(Meta.CLASSES)
      .map(
        (c) => `<button class="class-card ${d.selectedClass === c.id ? 'active' : ''}" data-cls="${c.id}">
          <div class="class-head"><span class="ico-sock sm"><img src="${c.icon}" alt=""></span><b>${c.name}</b></div>
          <span class="cls-desc">${c.desc}</span>
          <span class="cls-short">${c.short}</span>
        </button>`
      )
      .join('');
    classGrid.querySelectorAll('.class-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        d.selectedClass = btn.dataset.cls;
        Meta.save();
        AudioFX.pickup();
        renderHub();
      });
    });

    const diffGrid = document.getElementById('diffGrid');
    diffGrid.innerHTML = Meta.DIFFICULTIES.map((df) => {
      const icoUrl = df.assetKey && v2a[df.assetKey] ? v2a[df.assetKey].url : df.icon || '';
      const dfIco = icoUrl ? `<img class="threat-ico" src="${icoUrl}" alt="">` : '';
      const multHtml = `<span class="diff-mult">${df.badge} ${crIco}</span>`;
      return `<button class="diff-btn ${d.selectedDifficulty === df.id ? 'active' : ''}" data-diff="${df.id}">
        <div class="diff-top">${dfIco}<b>${df.name}</b></div>
        ${multHtml}
      </button>`;
    }).join('');
    diffGrid.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        d.selectedDifficulty = Number(btn.dataset.diff);
        Meta.save();
        AudioFX.pickup();
        renderHub();
      });
    });

    // 2. Armory Tab (Recessed LED pips, unmistakable Disabled state, Owned badge, Balanced 8th Arsenal summary!)
    document.querySelectorAll('.subtab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sub === activeArmorySub);
    });
    document.getElementById('labGrid').hidden = activeArmorySub !== 'lab';
    document.getElementById('weaponLabGrid').hidden = activeArmorySub !== 'weapons';

    const upArrUrl = v2a.ico_upgrade ? v2a.ico_upgrade.url : 'vendor/overhead/objective-arrow.webp';
    const upArr = `<img class="up-arr" src="${upArrUrl}" alt="">`;
    document.getElementById('labGrid').innerHTML = Meta.LAB_UPGRADES.map((u) => {
      const lvl = d.upgrades[u.id] || 0;
      const cost = Meta.getUpgradeCost(u.id);
      const pips = Array.from({ length: u.max }, (_, i) => `<i class="up-pip ${i < lvl ? 'on' : ''}"></i>`).join('');
      const canBuy = cost && d.credits >= cost.credits && d.crystals >= cost.crystals;
      const costStr = cost ? `${cost.credits} ${crIco}${cost.crystals ? ` + ${cost.crystals} ${cryIco}` : ''}` : '';
      const label = !cost ? 'МАКСИМУМ' : `${upArr} ${costStr}`;
      return `<div class="up-card">
        <div class="up-head"><span class="ico-sock"><img src="${u.icon}" alt=""></span><b>${u.name}</b><span class="up-lvl">${lvl}/${u.max}</span></div>
        <div class="up-desc">${u.desc}</div>
        <div class="up-pips">${pips}</div>
        <button class="buy-btn ${!cost ? 'maxed' : canBuy ? 'ready' : 'locked'}" data-up="${u.id}" ${!canBuy ? 'disabled' : ''}>${label}</button>
      </div>`;
    }).join('');
    document.querySelectorAll('[data-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Meta.buyUpgrade(btn.dataset.up)) {
          AudioFX.buy();
          renderHub();
        }
      });
    });

    const unlockedCount = Object.values(d.unlockedWeapons).filter(Boolean).length;
    const totalWpnLvls = Object.values(d.weaponLvl).reduce((a, b) => a + b, 0);
    const fireUrl = v2a.ico_fire ? v2a.ico_fire.url : 'vendor/ui/items/ammo-kinetic.png';
    const dmgIco = `<img class="wpn-stat-ico" src="${fireUrl}" alt="Урон" />`;
    const secIcons = {
      mag: `<img class="wpn-stat-ico" src="vendor/console/cartridge.png" alt="Обойма" />`,
      chain: `<img class="wpn-stat-ico" src="vendor/ui/items/shock.png" alt="Цепь молний" />`,
      blast: `<img class="wpn-stat-ico" src="vendor/ui/items/nova.png" alt="Радиус взрыва" />`
    };
    const weaponCardsHtml = Meta.ARSENAL.map((a) => {
      const c = Meta.getWeaponActionCost(a.id);
      const wObj = WEAPONS[a.id];
      const owned = !!d.unlockedWeapons[a.id];
      const pips = Array.from({ length: 5 }, (_, i) => `<i class="up-pip ${i < c.lvl ? 'on' : ''}"></i>`).join('');
      const canBuy = c.action !== 'max' && d.credits >= c.credits && d.crystals >= c.crystals;
      const costStr = `${c.credits} ${crIco}${c.crystals ? ` + ${c.crystals} ${cryIco}` : ''}`;
      const label =
        c.action === 'max'
          ? 'МАСТЕР V'
          : c.action === 'unlock'
            ? `${lockIco} ${costStr}`
            : `${upArr} ${costStr}`;
      const secIco = secIcons[a.secKind] || secIcons.mag;
      return `<div class="up-card ${owned ? 'owned-card' : 'locked-card'}" title="${a.role}">
        <div class="up-head">
          <span class="ico-sock wide"><img src="${weaponIconUrl(wObj)}" alt=""></span>
          <b>${a.name}</b>${owned ? `<span class="up-lvl">${c.lvl}/5</span>` : ''}
        </div>
        <div class="wpn-stat-pill">${dmgIco}<span>${a.dmg}</span><i class="wpn-sep">·</i>${secIco}<span>${a.mag}</span></div>
        <div class="wpn-role-box">${a.role}</div>
        ${owned ? `<div class="up-pips">${pips}</div>` : ''}
        <button class="buy-btn ${c.action === 'max' ? 'maxed' : canBuy ? 'ready' : 'locked'}" data-wup="${a.id}" ${!canBuy ? 'disabled' : ''}>${label}</button>
      </div>`;
    }).join('');
    const masterySum = unlockedCount + totalWpnLvls;
    const litMasteryPips = Math.max(1, Math.min(7, Math.ceil((masterySum / 42) * 7)));
    const masteryPipsHtml = Array.from({ length: 7 }, (_, i) => `<i class="up-pip ${i < litMasteryPips ? 'gold' : ''}"></i>`).join('');
    const arsenalSummaryHtml = `<div class="up-card summary-card">
      <div class="up-head">
        <span class="ico-sock">${threatIco}</span>
        <b>МАСТЕРСТВО</b>
        <span class="summary-head-val">${masterySum}/42</span>
      </div>
      <div class="up-pips">${masteryPipsHtml}</div>
      <div class="summary-rows">
        <div><span>Стволы</span><b>${unlockedCount} / 7</b></div>
        <div><span>Улучшения</span><b>${totalWpnLvls} / 35</b></div>
        <div><span>Бонус урона</span><b>${totalWpnLvls > 0 ? `+${totalWpnLvls * 12}%` : '+12% / ранг'}</b></div>
      </div>
    </div>`;
    document.getElementById('weaponLabGrid').innerHTML = weaponCardsHtml + arsenalSummaryHtml;
    document.querySelectorAll('[data-wup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Meta.buyWeaponAction(btn.dataset.wup)) {
          AudioFX.buy();
          renderHub();
        }
      });
    });

    // 3. Contracts & Career Tab
    document.getElementById('contractsList').innerHTML = d.contracts
      .map((c) => {
        const pct = Math.min(100, Math.round((c.progress / Math.max(1, c.target)) * 100));
        const ready = c.progress >= c.target && !c.claimed;
        return `<div class="contract-row">
          <div class="contract-info">
            <b>${c.title} (${c.progress} / ${c.target})</b>
            <div class="contract-bar"><i style="width:${pct}%"></i></div>
          </div>
          <span class="contract-reward">+${c.credits} ${crIco} · +${c.crystals} ${cryIco}</span>
          <button class="claim-btn" data-claim="${c.uid}" ${ready ? '' : 'disabled'}>${ready ? 'ЗАБРАТЬ' : 'В РАБОТЕ'}</button>
        </div>`;
      })
      .join('');
    document.querySelectorAll('[data-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Meta.claimContract(btn.dataset.claim)) {
          AudioFX.levelUp();
          renderHub();
        }
      });
    });

    const st = d.stats;
    document.getElementById('careerStats').innerHTML = `
      <div class="career-cell"><span>УБИЙСТВ</span><b>${st.totalKills}</b></div>
      <div class="career-cell"><span>БОССОВ</span><b>${st.bossesSlain}</b></div>
      <div class="career-cell"><span>ЛУЧШ. ВОЛНА</span><b>${st.bestWave}</b></div>
      <div class="career-cell"><span>МАКС. КОМБО</span><b>×${Math.max(1, st.bestCombo)}</b></div>
      <div class="career-cell"><span>СЕРИЯ ДНЕЙ</span><b>${st.dailyStreak}</b></div>
    `;
  }

  function openHub(tab = 'deploy') {
    activeHubTab = tab;
    started = false;
    paused = false;
    mouse.down = false;
    touchFireDown = false;
    document.getElementById('hud').hidden = true;
    document.getElementById('endOverlay').hidden = true;
    document.getElementById('levelUpOverlay').hidden = true;
    document.getElementById('titleOverlay').hidden = false;
    G = newGameState();
    renderHub();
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
      if (paused && !document.getElementById('levelUpOverlay').hidden) {
        if (e.code === 'Digit1' && pendingChoices[0]) choosePerk(pendingChoices[0].id);
        if (e.code === 'Digit2' && pendingChoices[1]) choosePerk(pendingChoices[1].id);
        if (e.code === 'Digit3' && pendingChoices[2]) choosePerk(pendingChoices[2].id);
        return;
      }
      if (!started) {
        if (e.code === 'Enter' && activeHubTab === 'deploy') startMission();
        return;
      }
      if (e.code === 'Escape') {
        openHub('deploy');
        return;
      }
      if (e.code === 'Digit1') selectWeapon('pistol');
      if (e.code === 'Digit2') selectWeapon('shotgun');
      if (e.code === 'Digit3') selectWeapon('rifle');
      if (e.code === 'Digit4') selectWeapon('arc');
      if (e.code === 'Digit5') selectWeapon('plasma');
      if (e.code === 'Digit6') selectWeapon('minigun');
      if (e.code === 'Digit7') selectWeapon('flame');
      if (e.code === 'KeyR') startReload();
      if (e.code === 'KeyQ') castPsiShock();
      if (e.code === 'KeyG') throwGrenade();
      if (e.code === 'KeyV') deployTurret();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
      if (e.code === 'KeyE') tryInteract();
      if (e.code === 'KeyF') {
        G.player.torch = !G.player.torch;
        document.getElementById('btnTorch').classList.toggle('on', G.player.torch);
      }
      if (e.code === 'KeyM') toggleSoundAll();
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (G && started && !paused && !G.dead && !G.victory && !touchMove.active && !touchFireDown) {
        const z = G.camZoom || 1;
        mouse.worldX = mouse.x / z + G.camX;
        mouse.worldY = mouse.y / z + G.camY;
        G.player.angle = Math.atan2(mouse.worldY - G.player.y, mouse.worldX - G.player.x);
      }
    });
    canvas.addEventListener('mousedown', (e) => {
      AudioFX.ensure();
      if (!started || paused) return;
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
        if (!started || paused) return;
        const owned = WEAPON_ORDER.filter((id) => G.player.owned[id]);
        if (owned.length < 2) return;
        const idx = owned.indexOf(G.player.weapon);
        selectWeapon(owned[(idx + (e.deltaY > 0 ? 1 : -1) + owned.length) % owned.length]);
      },
      { passive: true }
    );

    // Hub tabs & subtabs
    document.querySelectorAll('.hub-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeHubTab = btn.dataset.tab;
        renderHub();
      });
    });
    document.querySelectorAll('.subtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeArmorySub = btn.dataset.sub;
        renderHub();
      });
    });

    document.getElementById('btnStart').addEventListener('click', startMission);
    const armLaunch = document.getElementById('btnArmoryLaunch');
    if (armLaunch) armLaunch.addEventListener('click', startMission);
    document.getElementById('btnRestart').addEventListener('click', restartMission);
    document.getElementById('btnToArmory').addEventListener('click', () => openHub('armory'));
    document.getElementById('btnMenu').addEventListener('click', () => openHub('deploy'));
    document.getElementById('btnReroll').addEventListener('click', () => {
      if (rerollsLeft <= 0) return;
      rerollsLeft--;
      AudioFX.reload();
      renderLevelUpChoices();
    });

    document.getElementById('btnTorch').addEventListener('click', () => {
      G.player.torch = !G.player.torch;
      document.getElementById('btnTorch').classList.toggle('on', G.player.torch);
    });

    const toggleSoundAll = () => {
      const m = AudioFX.toggleMute();
      document.getElementById('btnMute').classList.toggle('muted', m);
      const tbtn = document.getElementById('btnTitleMute');
      if (tbtn) tbtn.classList.toggle('muted', m);
    };
    document.getElementById('btnMute').addEventListener('click', toggleSoundAll);
    const titleMuteBtn = document.getElementById('btnTitleMute');
    if (titleMuteBtn) titleMuteBtn.addEventListener('click', toggleSoundAll);

    const helpBtn = document.getElementById('btnHelpToggle');
    const helpPop = document.getElementById('controlsPop');
    if (helpBtn && helpPop) {
      helpBtn.addEventListener('click', () => {
        helpPop.hidden = !helpPop.hidden;
      });
    }

    // Touch controls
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
    document.getElementById('tTurret').addEventListener('click', deployTurret);
    document.getElementById('tUse').addEventListener('click', tryInteract);
    document.getElementById('tSwap').addEventListener('click', () => {
      const owned = WEAPON_ORDER.filter((id) => G.player.owned[id]);
      if (owned.length < 2) return;
      selectWeapon(owned[(owned.indexOf(G.player.weapon) + 1) % owned.length]);
    });
    const tReload = document.getElementById('tReload');
    if (tReload) {
      tReload.addEventListener('click', () => {
        if (started && !paused && !G.dead) startReload();
      });
    }
    const ammoBox = document.querySelector('.ammo-box');
    if (ammoBox) {
      ammoBox.addEventListener('click', () => {
        if (started && !paused && !G.dead) startReload();
      });
    }
  }

  function startMission() {
    AudioFX.ensure();
    G = newGameState();
    started = true;
    paused = false;
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    G.camZoom = vw < 1000 ? 1.0 : 1.24;
    const viewW = vw / G.camZoom;
    const viewH = vh / G.camZoom;
    G.camX = Math.max(0, Math.min(Math.max(0, G.map.WORLD_W - viewW), G.player.x - viewW * 0.5));
    G.camY = Math.max(0, Math.min(Math.max(0, G.map.WORLD_H - viewH), G.player.y - viewH * 0.5));
    document.getElementById('titleOverlay').hidden = true;
    document.getElementById('endOverlay').hidden = true;
    document.getElementById('levelUpOverlay').hidden = true;
    document.getElementById('hud').hidden = false;
    document.getElementById('hud').classList.remove('modal-dim');
    buildWeaponRack();
    updateMissionText();
    syncHUD();
  }

  function restartMission() {
    startMission();
  }

  async function init() {
    Meta.load();
    await loadAllAssets();
    // Hydrate all bespoke hand-painted dieselpunk HUD icons (zero flat white vectors!)
    const v2a = globalThis.V2Assets || {};
    const setSrc = (id, key) => {
      const el = document.getElementById(id);
      if (el && v2a[key]) el.src = v2a[key].url;
    };
    setSrc('torchIco', 'ico_torch');
    setSrc('muteIco', 'ico_sound');
    setSrc('titleMuteIco', 'ico_sound');
    setSrc('menuIco', 'ico_menu');
    setSrc('tFireIco', 'ico_fire');
    setSrc('bossIco', 'ico_threat');
    setSrc('mobReloadIco', 'ico_reload');
    setSrc('missionIco', 'ico_compass');

    G = newGameState();
    bindEvents();
    renderHub();
    running = true;
    requestAnimationFrame(loop);

    window.V2Game = {
      getState: () => G,
      start: startMission,
      openHub,
      openLevelUp: openLevelUpModal,
      choosePerk,
      selectWeapon,
      fire: fireWeapon,
      castPsi: castPsiShock,
      grenade: throwGrenade,
      deployTurret,
      spawnDropPod: spawnSurvivalDropPod,
      spawnEnemy: (kind, x, y, elite = false) => {
        const e = makeEnemy(kind, x, y, G.nextEid++, true, elite, G.mods.diff.enemyHp, G.mods.diff.enemyDmg);
        G.enemies.push(e);
        return e;
      },
      rebuildRack: buildWeaponRack,
      interact: tryInteract,
      explode: triggerExplosion,
      snapCamera: (zoomOverride = null) => {
        const vw = canvas.clientWidth || window.innerWidth;
        const vh = canvas.clientHeight || window.innerHeight;
        const inVault = G.mode !== 'survival' && (G.zoneTriggers.vault || (G.player.x > 28.5 * G.map.TILE && G.player.y > 18.5 * G.map.TILE));
        G.camZoom = zoomOverride || (vw < 1000 ? 1.0 : inVault ? 1.72 : 1.24);
        const viewW = vw / G.camZoom;
        const viewH = vh / G.camZoom;
        const maxCamX = inVault ? G.map.WORLD_W - viewW + 220 : Math.max(0, G.map.WORLD_W - viewW);
        const focusX = inVault ? 33.4 * G.map.TILE : G.player.x;
        const focusY = inVault ? 24.4 * G.map.TILE : G.player.y;
        G.camX = Math.max(0, Math.min(maxCamX, focusX - viewW * 0.5));
        G.camY = Math.max(0, Math.min(Math.max(0, G.map.WORLD_H - viewH), focusY - viewH * 0.5));
      }
    };
  }

  init();
})();
