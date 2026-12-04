'use strict';
/* Sector-04: Underground Depot Complex — Hand-crafted 40x30 scrolling Alien Shooter map.
 * Legend:
 *   # = Reinforced 2.5D concrete bunker wall (occludes light & movement)
 *   . = Cracked wet concrete floor
 *   , = Rusted riveted industrial steel grating floor
 *   D = Heavy armored sliding blast door (initially locked; opens when Generator powered!)
 */
const SectorMap = (() => {
  const TILE = 64;
  const COLS = 40;
  const ROWS = 30;
  const WORLD_W = COLS * TILE; // 2560
  const WORLD_H = ROWS * TILE; // 1920
  const WALL_H = 26; // 2.5D vertical extrusion height

  // 40 columns x 30 rows — 6 interconnected zones with sightlines, pillars, chokepoints & alcoves
  const ASCII = [
    '########################################',
    '########################################',
    '##..........###,,,,,,,,,,,###.........##',
    '##..........###,,,,,,,,,,,###.........##',
    '##..#....#..###,,#,,,,,#,,###..#...#..##',
    '##..........###,,,,,,,,,,,###.........##',
    '##..........###,,,,,,,,,,,###.........##',
    '##..........###,,#,,,,,#,,###.........##',
    '##..........###,,,,,,,,,,,###.........##',
    '##..........######,,,,,######.........##',
    '#####....#########,,,,,#########....####',
    '#####....#########,,,,,#########....####',
    '##..........###,,,,,,,,,,,###.........##',
    '##..#....#..###,,,,,,,,,,,###.........##',
    '##.................,,,................##',
    '##.................,,,......D.........##',
    '##.................,,,......D.........##',
    '##..#....#..###,,,,#,#,,,,###.........##',
    '##..........###,,,,,,,,,,,###.........##',
    '#####....######,,,,,,,,,,,#######..#####',
    '#####....######,,,,,,,,,,,#######..#####',
    '##........#####,,,,#,#,,,,###,,,,,,,,,##',
    '##........#####,,,,,,,,,,,###,,,,,,,,,##',
    '##........#####,,,,,,,,,,,###,,#,,,#,,##',
    '##........#####,,,,,,,,,,,###,,,,,,,,,##',
    '##........#####,,,,,,,,,,,###,,,,,,,,,##',
    '##........#####,,,,,,,,,,,###,,#,,,#,,##',
    '##........#####,,,,,,,,,,,###,,,,,,,,,##',
    '########################################',
    '########################################'
  ];

  // 26 columns x 20 rows — Fortified Reactor Hall Survival Arena (endless horde + supply drop pad!)
  const SURVIVAL_ASCII = [
    '##########################',
    '##########################',
    '##......................##',
    '##....,,..........,,....##',
    '##...,,,..#,,,,#..,,,...##',
    '##....,,..,,,,,,..,,....##',
    '##........,,,,,,........##',
    '##....#...,,,,,,...#....##',
    '##........,,,,,,........##',
    '##...,,,,,......,,,,,...##',
    '##...,,,,,......,,,,,...##',
    '##........,,,,,,........##',
    '##....#...,,,,,,...#....##',
    '##........,,,,,,........##',
    '##....,,..,,,,,,..,,....##',
    '##...,,,..#,,,,#..,,,...##',
    '##....,,..........,,....##',
    '##......................##',
    '##########################',
    '##########################'
  ];

  function createSurvival(dailyMutator) {
    const sRows = SURVIVAL_ASCII.length;
    const sCols = SURVIVAL_ASCII[0].length;
    const grid = [];
    for (let r = 0; r < sRows; r++) {
      const row = [];
      const line = SURVIVAL_ASCII[r];
      for (let c = 0; c < sCols; c++) {
        const ch = line[c] || '#';
        row.push(ch === '#' ? 1 : ch === ',' ? 2 : 0);
      }
      grid.push(row);
    }

    const lamps = [
      { x: 13 * TILE, y: 10 * TILE, r: 390, rgb: '112, 232, 224', intensity: 0.92, pulse: 2.0, seed: 1.2 },
      { x: 5 * TILE, y: 5 * TILE, r: 290, rgb: '255, 165, 82', intensity: 0.80, flicker: true, seed: 2.5 },
      { x: 21 * TILE, y: 5 * TILE, r: 290, rgb: '255, 165, 82', intensity: 0.80, flicker: true, seed: 3.7 },
      { x: 5 * TILE, y: 15 * TILE, r: 290, rgb: '255, 128, 68', intensity: 0.78, pulse: 2.5, seed: 4.9 },
      { x: 21 * TILE, y: 15 * TILE, r: 290, rgb: '255, 128, 68', intensity: 0.78, pulse: 2.5, seed: 6.1 }
    ];

    // Asymmetric industrial cover & explosive drums (natural lived-in bunker feel!)
    const barrels = [
      { id: 1, kind: 'barrel_red', x: 8.2 * TILE, y: 6.4 * TILE, hp: 28, max: 28 },
      { id: 2, kind: 'barrel_orange', x: 17.8 * TILE, y: 5.8 * TILE, hp: 28, max: 28 },
      { id: 3, kind: 'barrel_olive', x: 8.8 * TILE, y: 14.1 * TILE, hp: 28, max: 28 },
      { id: 4, kind: 'barrel_red', x: 17.2 * TILE, y: 13.5 * TILE, hp: 28, max: 28 },
      { id: 5, kind: 'barrel_orange', x: 13.6 * TILE, y: 6.0 * TILE, hp: 28, max: 28 }
    ];

    const crates = [
      { id: 1, x: 4.2 * TILE, y: 9.6 * TILE, hp: 24, max: 24, drop: 'ammo' },
      { id: 2, x: 21.6 * TILE, y: 10.5 * TILE, hp: 24, max: 24, drop: 'hp' },
      { id: 3, x: 12.4 * TILE, y: 3.4 * TILE, hp: 24, max: 24, drop: 'grenade' },
      { id: 4, x: 13.5 * TILE, y: 16.5 * TILE, hp: 24, max: 24, drop: 'ammo' }
    ];

    const props = [
      { kind: 'cover_barricade', x: 9.0 * TILE, y: 10.2 * TILE, w: 72 },
      { kind: 'cover_pallet', x: 16.9 * TILE, y: 9.7 * TILE, w: 70 },
      { kind: 'cover_pallet', x: 4.5 * TILE, y: 3.5 * TILE, w: 66 },
      { kind: 'cover_barricade', x: 22.8 * TILE, y: 13.5 * TILE, w: 72 }
    ];

    const breaches = [
      { id: 's_nw', x: 4.6 * TILE, y: 4.8 * TILE, rot: 0.3, variant: 0, triggered: true, active: true, spawnLeft: 0, timer: 0 },
      { id: 's_ne', x: 21.2 * TILE, y: 4.4 * TILE, rot: 1.9, variant: 1, triggered: true, active: true, spawnLeft: 0, timer: 0 },
      { id: 's_sw', x: 5.0 * TILE, y: 15.6 * TILE, rot: 3.5, variant: 1, triggered: true, active: true, spawnLeft: 0, timer: 0 },
      { id: 's_se', x: 20.8 * TILE, y: 15.2 * TILE, rot: 5.1, variant: 0, triggered: true, active: true, spawnLeft: 0, timer: 0 }
    ];

    const state = {
      mode: 'survival',
      TILE,
      COLS: sCols,
      ROWS: sRows,
      WORLD_W: sCols * TILE,
      WORLD_H: sRows * TILE,
      WALL_H,
      grid,
      doors: [],
      terminals: [],
      lamps,
      barrels,
      crates,
      props,
      breaches,
      pickups: [
        { id: 's_shotgun', kind: 'weapon', weapon: 'shotgun', label: 'ДРОБОВИК «ГРАНЬ» [2]', x: 11.2 * TILE, y: 10.0 * TILE },
        { id: 's_ammo', kind: 'ammo', label: '+ПАТРОНЫ', x: 13.0 * TILE, y: 12.6 * TILE }
      ],
      initialSpawns: [],
      playerSpawn: { x: 13.0 * TILE, y: 10.0 * TILE },
      dropPad: { x: 13.0 * TILE, y: 10.0 * TILE },
      stencils: [
        { text: 'АРЕНА 04', x: 13.0 * TILE, y: 9.2 * TILE },
        { text: 'ДЕСАНТ', x: 13.0 * TILE, y: 11.3 * TILE }
      ],
      staticSegments: [],
      segments: []
    };
    state.staticSegments = buildWallSegments(grid);
    rebuildOccluderSegments(state);
    return state;
  }

  function create(mode = 'campaign', dailyMutator = null) {
    if (mode === 'survival') return createSurvival(dailyMutator);
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      const line = ASCII[r] || '#'.repeat(COLS);
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] || '#';
        row.push(ch === '#' ? 1 : ch === ',' ? 2 : 0);
      }
      grid.push(row);
    }

    // East Blast Door blocking tiles (28, 15) and (28, 16) until Generator is activated!
    const doors = [
      {
        id: 'east_vault',
        label: 'Гермошлюз Хранилища',
        tiles: [
          [28, 15],
          [28, 16]
        ],
        x: 28 * TILE + TILE * 0.5,
        y: 16 * TILE,
        w: TILE,
        h: TILE * 2,
        locked: true,
        openFrac: 0
      }
    ];

    // Interactive terminals / objectives
    const terminals = [
      {
        id: 'generator',
        kind: 'generator',
        label: 'Дизель-генератор',
        prompt: 'Запустить генератор',
        x: 21 * TILE,
        y: 4.5 * TILE,
        activated: false
      },
      {
        id: 'psicore',
        kind: 'coil',
        label: 'Пси-ядро Сектора-04',
        prompt: 'Стабилизировать ядро',
        x: 36.2 * TILE,
        y: 24.4 * TILE,
        activated: false,
        requiresBossDead: true
      }
    ];

    // Ambient industrial corridor lamps & pulsing emergency beacons
    const lamps = [
      // Entry Airlock (SW) + warm glow in nearby chambers for rich title backdrop
      { x: 6 * TILE, y: 24.5 * TILE, r: 310, rgb: '255, 198, 122', intensity: 1.0, flicker: true, seed: 1.1 },
      { x: 7.5 * TILE, y: 19.5 * TILE, r: 240, rgb: '255, 152, 78', intensity: 0.72, pulse: 2.2, seed: 2.4 },
      { x: 18.0 * TILE, y: 24.2 * TILE, r: 330, rgb: '255, 132, 66', intensity: 0.78, flicker: true, seed: 1.8 },
      // West Storage (W/NW)
      { x: 6.5 * TILE, y: 15.5 * TILE, r: 240, rgb: '255, 175, 95', intensity: 0.55, flicker: true, seed: 3.3, needPower: false },
      { x: 7 * TILE, y: 6 * TILE, r: 290, rgb: '125, 225, 215', intensity: 0.72, pulse: 1.6, seed: 4.2 },
      // Central Depot Hall
      { x: 20.5 * TILE, y: 15.5 * TILE, r: 340, rgb: '255, 180, 105', intensity: 0.45, powerBoost: 0.95, flicker: true, seed: 5.5 },
      { x: 20.5 * TILE, y: 23.5 * TILE, r: 310, rgb: '255, 128, 72', intensity: 0.65, powerBoost: 0.96, pulse: 2.8, seed: 6.1 },
      { x: 24.4 * TILE, y: 23.2 * TILE, r: 290, rgb: '255, 174, 102', intensity: 0.34, powerBoost: 0.92, flicker: true, seed: 6.8 },
      // Blast door lockdown beacon (switches Red -> Emerald when unlocked!)
      { id: 'door_beacon', x: 27.6 * TILE, y: 16 * TILE, r: 230, rgb: '255, 58, 48', intensity: 0.92, pulse: 4.2, seed: 7.7 },
      // North Generator Bay
      { x: 21 * TILE, y: 5.2 * TILE, r: 320, rgb: '255, 162, 62', intensity: 0.82, powerBoost: 1.0, pulse: 2.4, seed: 8.3 },
      // East Ambush Corridor
      { x: 33 * TILE, y: 7 * TILE, r: 270, rgb: '105, 228, 255', intensity: 0.65, pulse: 2.1, seed: 9.2 },
      { x: 33 * TILE, y: 15.5 * TILE, r: 250, rgb: '255, 140, 68', intensity: 0.58, flicker: true, seed: 10.4 },
      // Psi-Core Vault (SE) + crisp cyan-blue floor reflection right under the Psi-Core reactor!
      { x: 33.5 * TILE, y: 24.5 * TILE, r: 400, rgb: '198, 92, 255', intensity: 0.92, pulse: 2.6, seed: 11.8 },
      { x: 36.2 * TILE, y: 24.4 * TILE, r: 215, rgb: '84, 224, 255', intensity: 0.96, pulse: 2.1, seed: 12.4 }
    ];

    // Explosive industrial fuel/chemical/plasma drums placed at tactical ambush choke points
    const barrels = [
      { id: 1, kind: 'barrel_red', x: 8.8 * TILE, y: 16.7 * TILE, hp: 28, max: 28 },
      { id: 2, kind: 'barrel_olive', x: 5.5 * TILE, y: 8.4 * TILE, hp: 28, max: 28 },
      { id: 3, kind: 'barrel_red', x: 18.2 * TILE, y: 16.7 * TILE, hp: 28, max: 28 },
      { id: 4, kind: 'barrel_orange', x: 22.8 * TILE, y: 19.8 * TILE, hp: 28, max: 28 },
      { id: 5, kind: 'barrel_red', x: 18.5 * TILE, y: 7.2 * TILE, hp: 28, max: 28 },
      { id: 6, kind: 'barrel_orange', x: 31.8 * TILE, y: 12.6 * TILE, hp: 28, max: 28 },
      { id: 7, kind: 'barrel_red', x: 35.4 * TILE, y: 15.2 * TILE, hp: 28, max: 28 },
      { id: 8, kind: 'barrel_orange', x: 30.4 * TILE, y: 21.8 * TILE, hp: 28, max: 28 },
      { id: 9, kind: 'barrel_red', x: 36.8 * TILE, y: 22.4 * TILE, hp: 28, max: 28 }
    ];

    // Destructible wooden supply crates (drop ammo / medkits / grenades when shot!)
    const crates = [
      { id: 1, x: 8.6 * TILE, y: 22.4 * TILE, hp: 24, max: 24, drop: 'ammo' },
      { id: 2, x: 3.4 * TILE, y: 22.0 * TILE, hp: 24, max: 24, drop: 'hp' },
      { id: 3, x: 3.5 * TILE, y: 12.8 * TILE, hp: 24, max: 24, drop: 'ammo' },
      { id: 4, x: 10.6 * TILE, y: 3.6 * TILE, hp: 24, max: 24, drop: 'grenade' },
      { id: 5, x: 17.0 * TILE, y: 25.4 * TILE, hp: 24, max: 24, drop: 'hp' },
      { id: 6, x: 25.0 * TILE, y: 25.4 * TILE, hp: 24, max: 24, drop: 'ammo' },
      { id: 7, x: 24.8 * TILE, y: 3.5 * TILE, hp: 24, max: 24, drop: 'hp' },
      { id: 8, x: 36.2 * TILE, y: 3.6 * TILE, hp: 24, max: 24, drop: 'ammo' },
      { id: 9, x: 30.2 * TILE, y: 26.2 * TILE, hp: 24, max: 24, drop: 'hp' }
    ];

    // Static top-down decorative cover props (strictly orthographic 2.5D perspective matching walls!)
    const props = [
      { kind: 'cover_pallet', x: 3.4 * TILE, y: 26.2 * TILE, w: 68 },
      { kind: 'cover_pallet', x: 10.8 * TILE, y: 12.6 * TILE, w: 72 },
      { kind: 'cover_barricade', x: 16.5 * TILE, y: 14.2 * TILE, w: 76 },
      { kind: 'cover_barricade', x: 24.4 * TILE, y: 20.6 * TILE, w: 76 },
      { kind: 'cover_pallet', x: 16.8 * TILE, y: 3.4 * TILE, w: 68 },
      { kind: 'cover_pallet', x: 35.8 * TILE, y: 9.2 * TILE, w: 72 }
    ];

    // Dark jagged floor breach holes where mutant swarms emerge!
    const breaches = [
      { id: 'b_west', x: 3.8 * TILE, y: 6.2 * TILE, triggered: false, active: false, spawnLeft: 0, timer: 0 },
      { id: 'b_hall1', x: 17.5 * TILE, y: 22.8 * TILE, triggered: false, active: false, spawnLeft: 0, timer: 0 },
      { id: 'b_hall2', x: 24.2 * TILE, y: 22.8 * TILE, triggered: false, active: false, spawnLeft: 0, timer: 0 },
      { id: 'b_east', x: 35.5 * TILE, y: 12.5 * TILE, triggered: false, active: false, spawnLeft: 0, timer: 0 },
      { id: 'b_vault', x: 35.4 * TILE, y: 21.6 * TILE, triggered: false, active: false, spawnLeft: 0, timer: 0 }
    ];

    // Weapon & gear pickups placed across the bunker to reward exploration
    const pickups = [
      { id: 'pk_shotgun', kind: 'weapon', weapon: 'shotgun', label: 'ДРОБОВИК «ГРАНЬ» [2]', x: 7.0 * TILE, y: 5.5 * TILE },
      { id: 'pk_rifle', kind: 'weapon', weapon: 'rifle', label: 'КАРАБИН «ВЕКТОР» [3]', x: 21.0 * TILE, y: 24.6 * TILE },
      { id: 'pk_arc', kind: 'weapon', weapon: 'arc', label: 'ДУГОВАЯ «ИСКРА» [4]', x: 24.2 * TILE, y: 6.5 * TILE },
      { id: 'pk_psi', kind: 'psi', label: 'ПСИ-ИМПЛАНТ «РАЗРЯД» [ПКМ/Q]', x: 33.2 * TILE, y: 6.0 * TILE },
      { id: 'pk_plasma', kind: 'weapon', weapon: 'plasma', label: 'ПЛАЗМОГАН «КВАРЦ» [5]', x: 34.0 * TILE, y: 11.2 * TILE },
      { id: 'pk_med1', kind: 'hp', label: '+45 КОРПУС', x: 10.2 * TILE, y: 17.5 * TILE },
      { id: 'pk_ammo1', kind: 'ammo', label: '+ПАТРОНЫ', x: 21.0 * TILE, y: 13.4 * TILE },
      { id: 'pk_med2', kind: 'hp', label: '+45 КОРПУС', x: 30.8 * TILE, y: 15.8 * TILE }
    ];

    // Pre-placed enemy encounters + zone ambush triggers (Alien Shooter style hordes!)
    const initialSpawns = [
      // West corridor scouts
      { kind: 'stalker', x: 7.2 * TILE, y: 16.5 * TILE },
      { kind: 'stalker', x: 5.2 * TILE, y: 14.8 * TILE },
      { kind: 'warg', x: 9.4 * TILE, y: 14.0 * TILE },
      // West storage pack guarding shotgun
      { kind: 'warg', x: 5.5 * TILE, y: 7.0 * TILE },
      { kind: 'warg', x: 8.8 * TILE, y: 6.8 * TILE },
      { kind: 'stalker', x: 7.2 * TILE, y: 4.5 * TILE },
      { kind: 'stalker', x: 4.5 * TILE, y: 5.0 * TILE },
      { kind: 'echo', x: 9.8 * TILE, y: 4.8 * TILE },
      // Central Depot Hall defenders
      { kind: 'guard', x: 19.2 * TILE, y: 15.6 * TILE },
      { kind: 'guard', x: 23.0 * TILE, y: 15.6 * TILE },
      { kind: 'drone', x: 21.0 * TILE, y: 19.5 * TILE },
      { kind: 'warg', x: 18.2 * TILE, y: 21.8 * TILE },
      { kind: 'stalker', x: 24.0 * TILE, y: 21.8 * TILE },
      { kind: 'stalker', x: 21.0 * TILE, y: 23.2 * TILE },
      // North Generator Bay garrison
      { kind: 'guard', x: 18.2 * TILE, y: 6.5 * TILE },
      { kind: 'guard', x: 23.8 * TILE, y: 6.5 * TILE },
      { kind: 'drone', x: 19.5 * TILE, y: 4.0 * TILE },
      { kind: 'drone', x: 22.8 * TILE, y: 4.0 * TILE },
      { kind: 'echo', x: 21.0 * TILE, y: 7.2 * TILE },
      // East Gauntlet ambushers (plus volatile Bomber + Minigun cache!)
      { kind: 'stalker', x: 31.8 * TILE, y: 14.5 * TILE },
      { kind: 'bomber', x: 34.4 * TILE, y: 14.2 * TILE },
      { kind: 'warg', x: 34.0 * TILE, y: 13.2 * TILE },
      { kind: 'warg', x: 32.5 * TILE, y: 10.2 * TILE },
      { kind: 'echo', x: 33.8 * TILE, y: 7.2 * TILE },
      { kind: 'guard', x: 31.2 * TILE, y: 5.5 * TILE },
      { kind: 'drone', x: 35.5 * TILE, y: 6.5 * TILE },
      // Psi-Core Vault Boss + Escorts (well clear of 2.5D pillar roof overhangs & Psi-Core!)
      { kind: 'boss', x: 33.4 * TILE, y: 24.4 * TILE },
      { kind: 'drone', x: 34.8 * TILE, y: 21.8 * TILE },
      { kind: 'echo', x: 36.2 * TILE, y: 21.8 * TILE },
      { kind: 'warg', x: 34.8 * TILE, y: 25.8 * TILE },
      { kind: 'bomber', x: 35.6 * TILE, y: 26.8 * TILE }
    ];
    // Add an extra volatile bomber in Central Depot Hall + Minigun/Flamethrower secret caches!
    initialSpawns.push({ kind: 'bomber', x: 22.8 * TILE, y: 22.0 * TILE });
    pickups.push(
      { id: 'pk_flame', kind: 'weapon', weapon: 'flame', label: 'ОГНЕМЁТ «ИНФЕРНО» [7]', x: 18.0 * TILE, y: 4.4 * TILE },
      { id: 'pk_minigun', kind: 'weapon', weapon: 'minigun', label: 'МИНИГАН «ВУЛКАН» [6]', x: 30.8 * TILE, y: 4.5 * TILE }
    );
    if (dailyMutator && dailyMutator.extraBombers) {
      initialSpawns.push(
        { kind: 'bomber', x: 6.8 * TILE, y: 13.5 * TILE },
        { kind: 'bomber', x: 19.6 * TILE, y: 18.2 * TILE },
        { kind: 'bomber', x: 22.4 * TILE, y: 7.4 * TILE }
      );
    }

    const state = {
      mode,
      TILE,
      COLS,
      ROWS,
      WORLD_W,
      WORLD_H,
      WALL_H,
      grid,
      doors,
      terminals,
      lamps,
      barrels,
      crates,
      props,
      breaches,
      pickups,
      initialSpawns,
      playerSpawn: { x: 6.0 * TILE, y: 25.2 * TILE },
      stencils: [
        { text: 'ШЛЮЗ 04', x: 6 * TILE, y: 26.6 * TILE },
        { text: 'СКЛАД В', x: 7 * TILE, y: 8.8 * TILE },
        { text: 'ГЕНЕРАТОР', x: 21 * TILE, y: 7.6 * TILE }
      ],
      staticSegments: [],
      segments: []
    };

    state.staticSegments = buildWallSegments(grid);
    rebuildOccluderSegments(state);
    return state;
  }

  function isWallTile(grid, c, r) {
    const rows = grid.length;
    const cols = rows ? grid[0].length : 0;
    if (c < 0 || r < 0 || c >= cols || r >= rows) return true;
    return grid[r][c] === 1;
  }

  function isSolidAtTile(map, c, r) {
    if (isWallTile(map.grid, c, r)) return true;
    for (let i = 0; i < map.doors.length; i++) {
      const d = map.doors[i];
      if (d.openFrac > 0.72) continue;
      for (let k = 0; k < d.tiles.length; k++) {
        if (d.tiles[k][0] === c && d.tiles[k][1] === r) return true;
      }
    }
    return false;
  }

  // Merge collinear wall boundary edges into minimal clean raycast occluder segments
  function buildWallSegments(grid) {
    const segs = [];
    const rows = grid.length;
    const cols = rows ? grid[0].length : 0;
    // Horizontal edges
    for (let r = 0; r <= rows; r++) {
      let runStart = -1;
      for (let c = 0; c <= cols; c++) {
        const up = r > 0 ? isWallTile(grid, c, r - 1) : true;
        const dn = r < rows ? isWallTile(grid, c, r) : true;
        const edge = c < cols && up !== dn;
        if (edge && runStart < 0) runStart = c;
        else if (!edge && runStart >= 0) {
          segs.push({ x1: runStart * TILE, y1: r * TILE, x2: c * TILE, y2: r * TILE });
          runStart = -1;
        }
      }
    }
    // Vertical edges
    for (let c = 0; c <= cols; c++) {
      let runStart = -1;
      for (let r = 0; r <= rows; r++) {
        const lt = c > 0 ? isWallTile(grid, c - 1, r) : true;
        const rt = c < cols ? isWallTile(grid, c, r) : true;
        const edge = r < rows && lt !== rt;
        if (edge && runStart < 0) runStart = r;
        else if (!edge && runStart >= 0) {
          segs.push({ x1: c * TILE, y1: runStart * TILE, x2: c * TILE, y2: r * TILE });
          runStart = -1;
        }
      }
    }
    return segs;
  }

  function rebuildOccluderSegments(map) {
    const out = map.staticSegments.slice();
    for (let i = 0; i < map.doors.length; i++) {
      const d = map.doors[i];
      if (d.openFrac > 0.75) continue;
      const x0 = d.x - d.w * 0.45,
        x1 = d.x + d.w * 0.45;
      const y0 = d.y - d.h * 0.5,
        y1 = d.y + d.h * 0.5;
      out.push(
        { x1: x0, y1: y0, x2: x1, y2: y0 },
        { x1: x1, y1: y0, x2: x1, y2: y1 },
        { x1: x1, y1: y1, x2: x0, y2: y1 },
        { x1: x0, y1: y1, x2: x0, y2: y0 }
      );
    }
    // Alive wooden supply crates, intact fuel barrels & sandbag/pallet cover cast real-time flashlight shadows!
    for (let i = 0; i < map.crates.length; i++) {
      const cr = map.crates[i];
      if (cr.hp <= 0) continue;
      const hs = 18;
      out.push(
        { x1: cr.x - hs, y1: cr.y - hs, x2: cr.x + hs, y2: cr.y - hs },
        { x1: cr.x + hs, y1: cr.y - hs, x2: cr.x + hs, y2: cr.y + hs },
        { x1: cr.x + hs, y1: cr.y + hs, x2: cr.x - hs, y2: cr.y + hs },
        { x1: cr.x - hs, y1: cr.y + hs, x2: cr.x - hs, y2: cr.y - hs }
      );
    }
    for (let i = 0; i < map.barrels.length; i++) {
      const b = map.barrels[i];
      if (b.hp <= 0) continue;
      const hs = 13;
      out.push(
        { x1: b.x - hs, y1: b.y - hs, x2: b.x + hs, y2: b.y - hs },
        { x1: b.x + hs, y1: b.y - hs, x2: b.x + hs, y2: b.y + hs },
        { x1: b.x + hs, y1: b.y + hs, x2: b.x - hs, y2: b.y + hs },
        { x1: b.x - hs, y1: b.y + hs, x2: b.x - hs, y2: b.y - hs }
      );
    }
    for (let i = 0; i < map.props.length; i++) {
      const pr = map.props[i];
      const hw = pr.kind === 'cover_barricade' ? 22 : 18;
      const hh = 11;
      out.push(
        { x1: pr.x - hw, y1: pr.y - hh, x2: pr.x + hw, y2: pr.y - hh },
        { x1: pr.x + hw, y1: pr.y - hh, x2: pr.x + hw, y2: pr.y + hh },
        { x1: pr.x + hw, y1: pr.y + hh, x2: pr.x - hw, y2: pr.y + hh },
        { x1: pr.x - hw, y1: pr.y + hh, x2: pr.x - hw, y2: pr.y - hh }
      );
    }
    map.segments = out;
  }

  // Smooth circle-vs-tile collision sliding (never snags on bunker corners!)
  function resolveCircle(map, x, y, radius) {
    let nx = x,
      ny = y;
    const minC = Math.floor((nx - radius) / TILE) - 1;
    const maxC = Math.floor((nx + radius) / TILE) + 1;
    const minR = Math.floor((ny - radius) / TILE) - 1;
    const maxR = Math.floor((ny + radius) / TILE) + 1;

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (!isSolidAtTile(map, c, r)) continue;
        const rx0 = c * TILE,
          ry0 = r * TILE;
        const rx1 = rx0 + TILE,
          ry1 = ry0 + TILE;
        const cx = Math.max(rx0, Math.min(nx, rx1));
        const cy = Math.max(ry0, Math.min(ny, ry1));
        const dx = nx - cx,
          dy = ny - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2);
          if (d > 0.0001) {
            const push = radius - d;
            nx += (dx / d) * push;
            ny += (dy / d) * push;
          } else {
            // Inside tile center fallback: push out along nearest edge
            const dl = Math.abs(nx - rx0),
              dr = Math.abs(rx1 - nx);
            const dt = Math.abs(ny - ry0),
              db = Math.abs(ry1 - ny);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) nx = rx0 - radius;
            else if (m === dr) nx = rx1 + radius;
            else if (m === dt) ny = ry0 - radius;
            else ny = ry1 + radius;
          }
        }
      }
    }
    return { x: nx, y: ny };
  }

  // Fast DDA grid raycast for bullets & enemy LOS
  function raycast(map, x1, y1, dx, dy, maxDist) {
    const step = 10;
    const steps = Math.ceil(maxDist / step);
    let lastDist = 0;
    for (let i = 1; i <= steps; i++) {
      const d = Math.min(maxDist, i * step);
      const px = x1 + dx * d,
        py = y1 + dy * d;
      const c = Math.floor(px / TILE),
        r = Math.floor(py / TILE);
      if (isSolidAtTile(map, c, r)) {
        // Refine impact edge with 4 binary search steps for crisp wall sparks
        let lo = lastDist,
          hi = d;
        for (let b = 0; b < 4; b++) {
          const mid = (lo + hi) * 0.5;
          if (isSolidAtTile(map, Math.floor((x1 + dx * mid) / TILE), Math.floor((y1 + dy * mid) / TILE))) {
            hi = mid;
          } else {
            lo = mid;
          }
        }
        return { hit: true, dist: lo, x: x1 + dx * lo, y: y1 + dy * lo };
      }
      lastDist = d;
    }
    return { hit: false, dist: maxDist, x: x1 + dx * maxDist, y: y1 + dy * maxDist };
  }

  function hasLOS(map, x1, y1, x2, y2) {
    const dx = x2 - x1,
      dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return true;
    return !raycast(map, x1, y1, dx / dist, dy / dist, dist - 4).hit;
  }

  return {
    TILE,
    COLS,
    ROWS,
    WORLD_W,
    WORLD_H,
    WALL_H,
    create,
    isWallTile,
    isSolidAtTile,
    rebuildOccluderSegments,
    resolveCircle,
    raycast,
    hasLOS
  };
})();
