'use strict';
/* Psy-Zone v2: 20 Synergistic Roguelite In-Run Upgrade Modules (Level-Up Choice System). */
const Perks = (() => {
  const RARITY = {
    common: { id: 'common', label: 'ОБЫЧНЫЙ', color: '#cbd5d0', weight: 46 },
    rare: { id: 'rare', label: 'РЕДКИЙ', color: '#7dd3fc', weight: 30 },
    epic: { id: 'epic', label: 'ЭПИЧЕСКИЙ', color: '#d896ff', weight: 17 },
    legendary: { id: 'legendary', label: 'ЛЕГЕНДАРНЫЙ', color: '#ffd166', weight: 7 }
  };

  const LIST = [
    {
      id: 'hollow_point',
      name: 'Усиленный калибр',
      rarity: 'common',
      maxRank: 3,
      icon: 'vendor/ui/items/ammo-kinetic.png',
      desc: '+25% урона всего оружия.',
      apply: (b) => { b.dmgMult += 0.25; }
    },
    {
      id: 'overclock',
      name: 'Разгон ствола',
      rarity: 'common',
      maxRank: 3,
      icon: 'vendor/ui/items/smg.png',
      desc: '+22% темпа огня и\u00A0+20% зарядки.',
      apply: (b) => { b.fireRateMult += 0.22; b.reloadMult += 0.2; }
    },
    {
      id: 'crit_boost',
      name: 'Оптика снайпера',
      rarity: 'common',
      maxRank: 3,
      icon: 'vendor/ui/items/sniper.png',
      desc: 'Крит: +15% шанс и\u00A0+35% к\u00A0урону.',
      apply: (b) => { b.critChance += 0.15; b.critMult += 0.35; }
    },
    {
      id: 'titan_plate',
      name: 'Титановая обшивка',
      rarity: 'common',
      maxRank: 3,
      icon: 'vendor/ui/items/armor.png',
      desc: '+35 к\u00A0броне и\u00A0заряд +2/сек.',
      apply: (b, p) => { p.maxArmor += 35; p.armor = Math.min(p.maxArmor, p.armor + 35); b.armorRegen += 2.0; }
    },
    {
      id: 'exo_heal',
      name: 'Полевой медблок',
      rarity: 'common',
      maxRank: 3,
      icon: 'vendor/ui/items/med.png',
      desc: '+30 к\u00A0макс. корпусу и\u00A0лечит +55.',
      apply: (b, p) => { p.maxHp += 30; p.hp = Math.min(p.maxHp, p.hp + 55); }
    },
    {
      id: 'magnet',
      name: 'Сканер трофеев',
      rarity: 'common',
      maxRank: 2,
      icon: 'vendor/armory/scan.png',
      desc: '+90% к\u00A0радиусу сбора, +30% опыта.',
      apply: (b) => { b.magnetMult += 0.9; b.lootMult += 0.3; }
    },
    {
      id: 'pierce',
      name: 'Бронебойная прошивка',
      rarity: 'rare',
      maxRank: 2,
      icon: 'vendor/ui/items/ammo-arc.png',
      desc: 'Пробитие +1\u00A0цели насквозь.',
      apply: (b) => { b.pierce += 1; }
    },
    {
      id: 'cryo',
      name: 'Крио-импульс',
      rarity: 'rare',
      maxRank: 2,
      icon: 'vendor/ui/items/cold.png',
      desc: 'Критический и\u00A0пси\u2011удар замедляют врагов.',
      apply: (b) => { b.cryoLvl += 1; }
    },
    {
      id: 'napalm',
      name: 'Напалмовая смесь',
      rarity: 'rare',
      maxRank: 2,
      icon: 'vendor/armory/grenade.png',
      desc: 'Взрывы оставляют огонь на\u00A0полу (5\u00A0сек).',
      apply: (b, p) => { b.napalmLvl += 1; p.grenades += 1; }
    },
    {
      id: 'vampire',
      name: 'Био-вампиризм',
      rarity: 'rare',
      maxRank: 2,
      icon: 'vendor/armory/sanity.png',
      desc: '5\u00A0убийств лечат +5 корпуса и\u00A0+6 брони.',
      apply: (b) => { b.vampLvl += 1; }
    },
    {
      id: 'phase_dash',
      name: 'Фазовый разряд',
      rarity: 'rare',
      maxRank: 2,
      icon: 'vendor/ui/items/shift.png',
      desc: 'Рывок заряжает ствол и\u00A0бьёт током.',
      apply: (b) => { b.phaseDashLvl += 1; b.dashCdMult *= 0.84; }
    },
    {
      id: 'psi_overdrive',
      name: 'Пси-резонанс',
      rarity: 'rare',
      maxRank: 3,
      icon: 'vendor/ui/items/shard.png',
      desc: '+35 пси\u2011заряда и\u00A0+50% регена\u00A0пси.',
      apply: (b, p) => { p.maxPsi += 35; p.psi = p.maxPsi; b.psiRegenMult += 0.5; }
    },
    {
      id: 'ricochet',
      name: 'Рикошет',
      rarity: 'epic',
      maxRank: 2,
      icon: 'vendor/ui/items/grenade-pulse.png',
      desc: 'Снаряды отскакивают в\u00A0ближайшую цель.',
      apply: (b) => { b.ricochet += 1; }
    },
    {
      id: 'explosive_crit',
      name: 'Разрывные удары',
      rarity: 'epic',
      maxRank: 2,
      icon: 'vendor/ui/items/nova.png',
      desc: 'Критический удар взрывает врагов вокруг.',
      apply: (b) => { b.explosiveCrit += 1; b.critChance += 0.08; }
    },
    {
      id: 'cluster',
      name: 'Кассетный заряд',
      rarity: 'epic',
      maxRank: 2,
      icon: 'vendor/ui/items/grenade-arc.png',
      desc: 'Гранаты делятся на\u00A03, +2\u00A0гранаты сразу.',
      apply: (b, p) => { b.clusterLvl += 1; p.grenades += 2; }
    },
    {
      id: 'turret',
      name: 'Автотурель «Страж»',
      rarity: 'epic',
      maxRank: 3,
      icon: 'vendor/ui/items/anchor.png',
      desc: 'Открывает или усиливает турель (+45%).',
      apply: (b, p) => { p.hasTurret = true; p.turretCD = 0; b.turretLvl += 1; }
    },
    {
      id: 'chain_storm',
      name: 'Цепной шторм',
      rarity: 'epic',
      maxRank: 2,
      icon: 'vendor/ui/items/shock.png',
      desc: 'Пси\u2011удар дальше, −25% пауза, +40% урона.',
      apply: (b) => { b.chainStormLvl += 1; b.psiCdMult *= 0.75; }
    },
    {
      id: 'berserk',
      name: 'Протокол Берсерк',
      rarity: 'epic',
      maxRank: 2,
      icon: 'vendor/ui/items/ward.png',
      desc: 'Чем ниже корпус, тем выше урон (до\u00A0+70%).',
      apply: (b) => { b.berserkLvl += 1; }
    },
    {
      id: 'multishot',
      name: 'Сдвоенный залп',
      rarity: 'legendary',
      maxRank: 2,
      icon: 'vendor/ui/items/ammo-psi.png',
      desc: '+1\u00A0снаряд при\u00A0выстреле из\u00A0любого ствола.',
      apply: (b) => { b.extraPellets += 1; }
    },
    {
      id: 'orbital',
      name: 'Орбитальные клинки',
      rarity: 'legendary',
      maxRank: 2,
      icon: 'vendor/ui/items/choir.png',
      desc: 'Вокруг героя кружат 2\u00A0силовых клинка.',
      apply: (b) => { b.orbitalCount += 2; }
    }
  ];

  function createBuild() {
    return {
      ranks: {},
      dmgMult: 1.0,
      fireRateMult: 1.0,
      reloadMult: 1.0,
      critChance: 0.10,
      critMult: 1.85,
      armorRegen: 0,
      magnetMult: 1.0,
      lootMult: 1.0,
      pierce: 0,
      ricochet: 0,
      extraPellets: 0,
      cryoLvl: 0,
      napalmLvl: 0,
      vampLvl: 0,
      phaseDashLvl: 0,
      dashCdMult: 1.0,
      psiRegenMult: 1.0,
      psiCdMult: 1.0,
      explosiveCrit: 0,
      clusterLvl: 0,
      turretLvl: 0,
      chainStormLvl: 0,
      berserkLvl: 0,
      orbitalCount: 0
    };
  }

  function rollChoices(build, count = 3, luckBonus = 0) {
    const avail = LIST.filter((pk) => (build.ranks[pk.id] || 0) < pk.maxRank);
    const chosen = [];
    const pool = avail.slice();
    for (let i = 0; i < count && pool.length > 0; i++) {
      let totalW = 0;
      const weights = pool.map((pk) => {
        let w = RARITY[pk.rarity].weight;
        if (pk.rarity === 'epic' || pk.rarity === 'legendary') w *= 1 + luckBonus;
        // Slightly favor upgrading an existing synergy or grabbing signature abilities early
        if ((build.ranks[pk.id] || 0) > 0) w *= 1.15;
        totalW += w;
        return w;
      });
      let pick = Math.random() * totalW;
      let idx = 0;
      for (; idx < pool.length - 1; idx++) {
        pick -= weights[idx];
        if (pick <= 0) break;
      }
      chosen.push(pool.splice(idx, 1)[0]);
    }
    return chosen;
  }

  function applyPerk(perkId, build, player) {
    const spec = LIST.find((p) => p.id === perkId);
    if (!spec) return null;
    build.ranks[perkId] = (build.ranks[perkId] || 0) + 1;
    spec.apply(build, player);
    return spec;
  }

  return { RARITY, LIST, createBuild, rollChoices, applyPerk };
})();
