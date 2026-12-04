'use strict';
/* Psy-Zone v2: Persistent Meta-Progression, Cyber-Classes, Armory Lab, Modes, Daily Mutators & Contracts. */
const Meta = (() => {
  const SAVE_KEY = 'psi_zone_v3_save';

  const CLASSES = {
    assault: {
      id: 'assault',
      name: 'ШТУРМОВИК',
      short: '+25 брони · +12% урона',
      tag: 'Баланс и огневая мощь',
      icon: 'vendor/ui/items/rifle.png',
      desc: '+25 брони, +12%\u00A0урона и\u00A0граната.',
      bonuses: { hp: 10, armor: 25, grenades: 1, dmgMult: 1.12, psiMax: 0, psiCdMult: 1, turretStart: false, creditMult: 1 }
    },
    psionic: {
      id: 'psionic',
      name: 'ПСИОНИК',
      short: '+40 пси · быстрый удар',
      tag: 'Шторм и контроль толпы',
      icon: 'vendor/armory/psi.png',
      desc: '+40 пси\u2011заряда, быстрый пси\u2011удар.',
      bonuses: { hp: 0, armor: 0, grenades: 0, dmgMult: 1.0, psiMax: 40, psiCdMult: 0.75, psiPow: 1.28, turretStart: false, creditMult: 1 }
    },
    engineer: {
      id: 'engineer',
      name: 'ИНЖЕНЕР',
      short: 'Турель · +25% взрыва',
      tag: 'Автотурель и взрывчатка',
      icon: 'vendor/ui/items/anchor.png',
      desc: 'Автотурель и\u00A0взрывы\u00A0+25%.',
      bonuses: { hp: 0, armor: 10, grenades: 1, dmgMult: 1.0, psiMax: 0, psiCdMult: 1, turretStart: true, blastMult: 1.25, creditMult: 1.2 }
    }
  };

  const DIFFICULTIES = [
    { id: 0, name: 'СТАНДАРТ', icon: 'vendor/ui/items/ward.png', mult: 1.0, enemyHp: 1.0, enemyDmg: 1.0, spawnRate: 1.0, eliteChance: 0.08, badge: '×1' },
    { id: 1, name: 'ВЕТЕРАН', icon: 'vendor/console/optics.png', mult: 1.5, enemyHp: 1.32, enemyDmg: 1.22, spawnRate: 1.18, eliteChance: 0.14, badge: '×1.5' },
    { id: 2, name: 'ЭЛИТА', icon: 'vendor/console/foe-pin.png', mult: 2.2, enemyHp: 1.72, enemyDmg: 1.48, spawnRate: 1.35, eliteChance: 0.22, badge: '×2.2' },
    { id: 3, name: 'КОШМАР', assetKey: 'ico_threat', mult: 3.2, enemyHp: 2.25, enemyDmg: 1.85, spawnRate: 1.55, eliteChance: 0.32, badge: '×3.2' }
  ];

  const MODES = {
    campaign: {
      id: 'campaign',
      name: 'СЕКТОР-04',
      bannerKey: 'banner_campaign',
      sub: 'Запусти генератор и убей босса.',
      desc: ''
    },
    survival: {
      id: 'survival',
      name: 'ВЫЖИВАНИЕ',
      bannerKey: 'banner_survival',
      sub: 'Волны орды, десант и\u00A0боссы.',
      desc: ''
    },
    daily: {
      id: 'daily',
      name: 'КОНТРАКТ ДНЯ',
      bannerKey: 'banner_daily',
      sub: 'Ежедневный модификатор',
      desc: 'Особое задание дня с мутатором и наградой в кристаллах.'
    }
  };

  const DAILY_MUTATORS = [
    {
      id: 'inferno',
      name: 'ОГНЕННЫЙ ШТОРМ',
      short: 'Огнемёт · Орды +30%',
      desc: 'Старт с огнемётом «Инферно», орды +30%.',
      startWeapon: 'flame',
      spawnMult: 1.3,
      dmgMult: 1.0,
      enemyDmgMult: 1.0,
      psiRegenMult: 1.0,
      blackout: false,
      rewardMult: 2.0,
      bonusCrystals: 6
    },
    {
      id: 'glass_cannon',
      name: 'СТЕКЛЯННАЯ ПУШКА',
      short: 'Урон ×1.9 · По тебе ×1.6',
      desc: 'Урон героя ×1.9, урон врагов ×1.6.',
      startWeapon: 'rifle',
      spawnMult: 1.15,
      dmgMult: 1.9,
      enemyDmgMult: 1.6,
      psiRegenMult: 1.1,
      blackout: false,
      rewardMult: 2.2,
      bonusCrystals: 7
    },
    {
      id: 'lead_rain',
      name: 'СВИНЦОВЫЙ ЛИВЕНЬ',
      short: 'Миниган · Орды +40%',
      desc: 'Старт с миниганом «Вулкан», орды быстрее.',
      startWeapon: 'minigun',
      spawnMult: 1.4,
      dmgMult: 1.0,
      enemyDmgMult: 1.1,
      psiRegenMult: 1.0,
      blackout: false,
      rewardMult: 2.0,
      bonusCrystals: 6
    },
    {
      id: 'blackout',
      name: 'ЧЁРНАЯ СМЕНА',
      short: 'Тьма · Элиты ×2',
      desc: 'Обесточенный бункер и вдвое больше элит.',
      startWeapon: 'shotgun',
      spawnMult: 1.2,
      dmgMult: 1.15,
      enemyDmgMult: 1.2,
      psiRegenMult: 1.2,
      blackout: true,
      rewardMult: 2.4,
      bonusCrystals: 8
    },
    {
      id: 'psi_tempest',
      name: 'ПСИ-БУРЯ',
      short: 'Пси ×2.5 · Частый удар',
      desc: 'Заряд пси ×2.5 и частый пси-удар.',
      startWeapon: 'arc',
      spawnMult: 1.35,
      dmgMult: 1.05,
      enemyDmgMult: 1.15,
      psiRegenMult: 2.5,
      psiCdMult: 0.6,
      blackout: false,
      rewardMult: 2.1,
      bonusCrystals: 7
    },
    {
      id: 'chain_blast',
      name: 'ЦЕПНАЯ РЕАКЦИЯ',
      short: 'Бомбардиры · Взрывы +35%',
      desc: 'Больше бомбардиров, взрывы +35%.',
      startWeapon: 'plasma',
      spawnMult: 1.25,
      dmgMult: 1.1,
      enemyDmgMult: 1.15,
      psiRegenMult: 1.0,
      extraBombers: true,
      blackout: false,
      rewardMult: 2.2,
      bonusCrystals: 7
    }
  ];

  // 8 Permanent Cyber-Lab Upgrades (each 0..5) — crisp unified 1-line copy with generous right margin!
  const LAB_UPGRADES = [
    { id: 'hp', name: 'Экзоскелет', icon: 'vendor/armory/integrity.png', desc: '+18 к\u00A0макс. корпусу', max: 5, baseCost: 85, step: 65, crystalFrom: 4 },
    { id: 'armor', name: 'Керамика', icon: 'vendor/overhead/armor-gauge.webp', desc: '+15 брони и\u00A0реген', max: 5, baseCost: 90, step: 70, crystalFrom: 4 },
    { id: 'damage', name: 'Баллистика', icon: 'vendor/ui/items/ammo-kinetic.png', desc: '+10% урона оружия', max: 5, baseCost: 110, step: 85, crystalFrom: 4 },
    { id: 'reload', name: 'Доводчик', icon: 'vendor/console/cartridge.png', desc: '+12% темпа и\u00A0обоймы', max: 5, baseCost: 100, step: 80, crystalFrom: 4 },
    { id: 'speed', name: 'Сервоприводы', icon: 'vendor/console/boot.png', desc: '+7% бега и\u00A0рывка', max: 5, baseCost: 85, step: 65, crystalFrom: 4 },
    { id: 'psi', name: 'Пси-реактор', icon: 'vendor/console/psi-meter.png', desc: '+15 пси, +15% силы', max: 5, baseCost: 95, step: 75, crystalFrom: 4 },
    { id: 'tech', name: 'Инженерия', icon: 'vendor/ui/items/anchor.png', desc: '+1\u00A0граната, +25% турели', max: 5, baseCost: 120, step: 90, crystalFrom: 3 },
    { id: 'loot', name: 'Сбор трофеев', icon: 'vendor/ui/items/case.png', desc: '+15% наград и\u00A0магнит', max: 5, baseCost: 80, step: 65, crystalFrom: 4 }
  ];

  // Permanent Weapon Arsenal Mastery + Unlock-for-Start (semantic icons for every secondary stat!)
  const ARSENAL = [
    { id: 'pistol', name: 'ПМ-8 «Импульс»', icon: 'vendor/ui/items/pistol.png', unlockCredits: 0, unlockCrystals: 0, role: 'Бесконечный боезапас', dmg: '22', mag: '∞', secKind: 'mag' },
    { id: 'shotgun', name: 'Дробовик «Грань»', icon: 'vendor/ui/items/scatter.png', unlockCredits: 160, unlockCrystals: 0, role: 'Мощный залп дроби в\u00A0упор', dmg: '8×16', mag: '6', secKind: 'mag' },
    { id: 'rifle', name: 'Карабин «Вектор»', icon: 'vendor/ui/items/rifle.png', unlockCredits: 220, unlockCrystals: 0, role: 'Точные штурмовые очереди', dmg: '20', mag: '32', secKind: 'mag' },
    { id: 'arc', name: 'Дуговая «Искра»', icon: 'vendor/ui/items/plasma.png', unlockCredits: 280, unlockCrystals: 2, role: 'Цепная молния по\u00A0группе', dmg: '38', mag: '×3', secKind: 'chain' },
    { id: 'plasma', name: 'Плазмоган «Кварц»', icon: 'vendor/ui/items/quartz.png', unlockCredits: 340, unlockCrystals: 3, role: 'Тяжёлый взрывной сгусток', dmg: '76', mag: '3\u00A0м', secKind: 'blast' },
    { id: 'flame', name: 'Огнемёт «Инферно»', icon: 'vendor/ui/items/barrel.png', assetKey: 'icon_flame', unlockCredits: 420, unlockCrystals: 4, role: 'Поток напалма по\u00A0полу', dmg: '14×2', mag: '60', secKind: 'mag' },
    { id: 'minigun', name: 'Миниган «Вулкан»', icon: 'vendor/ui/items/smg.png', assetKey: 'icon_minigun', unlockCredits: 460, unlockCrystals: 5, role: 'Плотный шквал свинца', dmg: '16', mag: '90', secKind: 'mag' }
  ];

  const CONTRACT_POOL = [
    { type: 'kills', title: 'Уничтожь 35 противников', target: 35, credits: 130, crystals: 2 },
    { type: 'kills', title: 'Зачисти 80 мутантов и дронов', target: 80, credits: 240, crystals: 3 },
    { type: 'elites', title: 'Ликвидируй 3 элитных врага', target: 3, credits: 180, crystals: 4 },
    { type: 'barrels', title: 'Взорви 4 топливные бочки', target: 4, credits: 120, crystals: 2 },
    { type: 'combo', title: 'Достигни комбо ×5 в бою', target: 5, credits: 160, crystals: 3 },
    { type: 'wave', title: 'Дойди до 4 волны в Выживании', target: 4, credits: 200, crystals: 4 },
    { type: 'boss', title: 'Уничтожь босса (Джаггернаут / Колосс)', target: 1, credits: 280, crystals: 5 },
    { type: 'psi', title: 'Примени Пси-разряд 6 раз', target: 6, credits: 110, crystals: 2 },
    { type: 'levels', title: 'Получи 4 уровня модулей за вылазки', target: 4, credits: 150, crystals: 2 }
  ];

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function getDailyConfig() {
    const ds = todayStr();
    const h = hashStr('psizone_' + ds);
    const mut = DAILY_MUTATORS[h % DAILY_MUTATORS.length];
    return { date: ds, seed: h, mutator: mut };
  }

  function makeContract(idxSeed) {
    const tpl = CONTRACT_POOL[idxSeed % CONTRACT_POOL.length];
    return {
      uid: 'c_' + Date.now().toString(36) + '_' + idxSeed + '_' + Math.floor(Math.random() * 999),
      type: tpl.type,
      title: tpl.title,
      target: tpl.target,
      progress: 0,
      credits: tpl.credits,
      crystals: tpl.crystals,
      claimed: false
    };
  }

  function defaultSave() {
    return {
      v: 3,
      credits: 120, // Small starter stipend so players can immediately experiment in Armory if they want!
      crystals: 1,
      selectedMode: 'campaign',
      selectedDifficulty: 0,
      selectedClass: 'assault',
      upgrades: { hp: 0, armor: 0, speed: 0, damage: 0, reload: 0, psi: 0, tech: 0, loot: 0 },
      weaponLvl: { pistol: 0, shotgun: 0, rifle: 0, arc: 0, plasma: 0, minigun: 0, flame: 0 },
      unlockedWeapons: { pistol: true, shotgun: false, rifle: false, arc: false, plasma: false, minigun: false, flame: false },
      contracts: [makeContract(0), makeContract(3), makeContract(4)],
      contractSeed: 5,
      stats: {
        totalKills: 0,
        bossesSlain: 0,
        bestWave: 0,
        runsCompleted: 0,
        bestCombo: 0,
        dailyCompletedDate: '',
        dailyStreak: 0
      }
    };
  }

  let data = null;

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = defaultSave();
        data = {
          ...def,
          ...parsed,
          upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
          weaponLvl: { ...def.weaponLvl, ...(parsed.weaponLvl || {}) },
          unlockedWeapons: { ...def.unlockedWeapons, ...(parsed.unlockedWeapons || {}) },
          stats: { ...def.stats, ...(parsed.stats || {}) }
        };
        if (!Array.isArray(data.contracts) || data.contracts.length < 3) {
          data.contracts = def.contracts;
        }
        return data;
      }
    } catch (_) {}
    data = defaultSave();
    save();
    return data;
  }

  function save() {
    if (!data) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function get() {
    if (!data) load();
    return data;
  }

  function getUpgradeCost(id) {
    const spec = LAB_UPGRADES.find((u) => u.id === id);
    const lvl = get().upgrades[id] || 0;
    if (!spec || lvl >= spec.max) return null;
    const credits = spec.baseCost + lvl * spec.step;
    const crystals = lvl + 1 >= spec.crystalFrom ? lvl + 2 - spec.crystalFrom : 0;
    return { credits, crystals, lvl, max: spec.max };
  }

  function buyUpgrade(id) {
    const d = get();
    const cost = getUpgradeCost(id);
    if (!cost) return false;
    if (d.credits < cost.credits || d.crystals < cost.crystals) return false;
    d.credits -= cost.credits;
    d.crystals -= cost.crystals;
    d.upgrades[id] = cost.lvl + 1;
    save();
    return true;
  }

  function getWeaponActionCost(wid) {
    const d = get();
    const spec = ARSENAL.find((w) => w.id === wid);
    if (!spec) return null;
    const unlocked = !!d.unlockedWeapons[wid];
    if (!unlocked) {
      return { action: 'unlock', credits: spec.unlockCredits, crystals: spec.unlockCrystals, lvl: 0, max: 5 };
    }
    const lvl = d.weaponLvl[wid] || 0;
    if (lvl >= 5) return { action: 'max', credits: 0, crystals: 0, lvl: 5, max: 5 };
    return {
      action: 'upgrade',
      credits: 110 + lvl * 85,
      crystals: lvl >= 3 ? lvl - 1 : 0,
      lvl,
      max: 5
    };
  }

  function buyWeaponAction(wid) {
    const d = get();
    const c = getWeaponActionCost(wid);
    if (!c || c.action === 'max') return false;
    if (d.credits < c.credits || d.crystals < c.crystals) return false;
    d.credits -= c.credits;
    d.crystals -= c.crystals;
    if (c.action === 'unlock') d.unlockedWeapons[wid] = true;
    else d.weaponLvl[wid] = c.lvl + 1;
    save();
    return true;
  }

  function recordContractProgress(type, value, isMax = false) {
    const d = get();
    let changed = false;
    for (const c of d.contracts) {
      if (c.claimed || c.type !== type) continue;
      const next = isMax ? Math.max(c.progress, value) : c.progress + value;
      if (next !== c.progress) {
        c.progress = Math.min(c.target, next);
        changed = true;
      }
    }
    if (changed) save();
  }

  function claimContract(uid) {
    const d = get();
    const idx = d.contracts.findIndex((c) => c.uid === uid);
    if (idx < 0) return false;
    const c = d.contracts[idx];
    if (c.claimed || c.progress < c.target) return false;
    d.credits += c.credits;
    d.crystals += c.crystals;
    // Rotate in a fresh contract so there is always a reason to jump back in!
    d.contractSeed = (d.contractSeed || 5) + 1;
    d.contracts[idx] = makeContract(d.contractSeed);
    save();
    return true;
  }

  function hasClaimableContract() {
    return get().contracts.some((c) => !c.claimed && c.progress >= c.target);
  }

  function commitRunResults(res) {
    const d = get();
    d.credits += res.creditsEarned || 0;
    d.crystals += res.crystalsEarned || 0;
    d.stats.totalKills += res.kills || 0;
    d.stats.bossesSlain += res.bossesKilled || 0;
    if ((res.wave || 0) > d.stats.bestWave) d.stats.bestWave = res.wave;
    if ((res.bestCombo || 0) > d.stats.bestCombo) d.stats.bestCombo = res.bestCombo;
    if (res.victory) d.stats.runsCompleted++;

    if (res.mode === 'daily' && res.victory) {
      const today = todayStr();
      if (d.stats.dailyCompletedDate !== today) {
        d.stats.dailyCompletedDate = today;
        d.stats.dailyStreak = (d.stats.dailyStreak || 0) + 1;
      }
    }
    save();
  }

  function getComputedModifiers() {
    const d = get();
    const cls = CLASSES[d.selectedClass] || CLASSES.assault;
    const diff = DIFFICULTIES[d.selectedDifficulty] || DIFFICULTIES[0];
    const u = d.upgrades;
    const daily = d.selectedMode === 'daily' ? getDailyConfig().mutator : null;

    return {
      cls,
      diff,
      daily,
      maxHp: 100 + u.hp * 18 + (cls.bonuses.hp || 0),
      maxArmor: 50 + u.armor * 15 + (cls.bonuses.armor || 0),
      armorRegen: u.armor * 1.1,
      moveSpeed: 228 * (1 + u.speed * 0.07),
      dashCdMult: Math.max(0.5, 1 - u.speed * 0.1),
      dmgMult: (1 + u.damage * 0.1) * (cls.bonuses.dmgMult || 1) * (daily ? daily.dmgMult : 1),
      fireRateMult: 1 + u.reload * 0.12,
      magMult: 1 + u.reload * 0.12,
      maxPsi: 100 + u.psi * 15 + (cls.bonuses.psiMax || 0),
      psiPow: (1 + u.psi * 0.15) * (cls.bonuses.psiPow || 1),
      psiCdMult: (cls.bonuses.psiCdMult || 1) * (daily && daily.psiCdMult ? daily.psiCdMult : 1),
      psiRegen: 10 * (1 + u.psi * 0.12) * (daily ? daily.psiRegenMult : 1),
      startGrenades: 3 + Math.floor(u.tech / 2) + (cls.bonuses.grenades || 0),
      hasTurret: u.tech >= 1 || !!cls.bonuses.turretStart,
      turretDmgMult: (1 + Math.max(0, u.tech - 1) * 0.22) * (cls.bonuses.blastMult || 1),
      blastMult: (1 + u.tech * 0.12) * (cls.bonuses.blastMult || 1),
      creditMult: (1 + u.loot * 0.15) * (cls.bonuses.creditMult || 1) * diff.mult * (daily ? daily.rewardMult : 1),
      xpMult: 1 + u.loot * 0.14,
      magnetR: 115 * (1 + u.loot * 0.18),
      weaponLvl: d.weaponLvl,
      unlockedWeapons: d.unlockedWeapons
    };
  }

  return {
    CLASSES,
    DIFFICULTIES,
    MODES,
    LAB_UPGRADES,
    ARSENAL,
    load,
    save,
    get,
    getDailyConfig,
    getUpgradeCost,
    buyUpgrade,
    getWeaponActionCost,
    buyWeaponAction,
    recordContractProgress,
    claimContract,
    hasClaimableContract,
    commitRunResults,
    getComputedModifiers
  };
})();
