'use strict';
/* Layered Procedural Web Audio Foley & Industrial Soundscape for Psy-Zone v2 (Alien Shooter Engine). */
const AudioFX = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  let droneNodes = null;
  let lastCasingAt = 0;
  let lastStepAt = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.48;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    master.connect(comp);
    comp.connect(ctx.destination);

    // Pre-generate 2s white noise buffer for gunfire, explosions, hydraulics & flesh hits
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

    startAmbience();
    return ctx;
  }

  function startAmbience() {
    if (!ctx || droneNodes) return;
    const g = ctx.createGain();
    g.gain.value = 0.055;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 46;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 69.3;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.17;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 28;
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(master);
    osc1.start();
    osc2.start();
    lfo.start();
    droneNodes = { osc1, osc2, lfo, g };
  }

  function toggleMute() {
    muted = !muted;
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.48, ctx.currentTime, 0.03);
    return muted;
  }

  function noiseBurst(dur, freq, q, vol, type = 'bandpass', startOff = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + startOff;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(freq, t);
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(master);
    src.start(t, Math.random() * 0.8, dur + 0.02);
  }

  function tone(type, f0, f1, dur, vol, startOff = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + startOff;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function shoot(weaponId) {
    if (!ensure() || muted) return;
    const jitter = 0.94 + Math.random() * 0.12;
    if (weaponId === 'shotgun') {
      tone('sine', 165 * jitter, 34, 0.22, 0.72);
      noiseBurst(0.24, 920 * jitter, 0.7, 0.75, 'lowpass');
      noiseBurst(0.10, 2600 * jitter, 1.1, 0.35, 'bandpass');
    } else if (weaponId === 'rifle') {
      tone('triangle', 210 * jitter, 52, 0.085, 0.42);
      noiseBurst(0.095, 1650 * jitter, 0.9, 0.46, 'bandpass');
      noiseBurst(0.05, 4200 * jitter, 1.4, 0.22, 'highpass');
    } else if (weaponId === 'arc') {
      tone('sawtooth', 980 * jitter, 220, 0.14, 0.28);
      tone('square', 1740 * jitter, 420, 0.10, 0.18);
      noiseBurst(0.14, 3400 * jitter, 2.4, 0.30, 'bandpass');
    } else if (weaponId === 'plasma') {
      tone('sawtooth', 420 * jitter, 85, 0.20, 0.38);
      tone('sine', 860 * jitter, 180, 0.16, 0.24);
      noiseBurst(0.16, 1200, 1.2, 0.25, 'bandpass');
    } else if (weaponId === 'minigun') {
      tone('sawtooth', 195 * jitter, 58, 0.055, 0.34);
      noiseBurst(0.06, 2100 * jitter, 1.1, 0.36, 'bandpass');
      noiseBurst(0.04, 4600 * jitter, 1.6, 0.18, 'highpass');
    } else if (weaponId === 'flame') {
      noiseBurst(0.14, 520 * jitter, 0.65, 0.34, 'bandpass');
      noiseBurst(0.11, 1450 * jitter, 0.9, 0.20, 'lowpass');
    } else {
      // Pistol punchy crack
      tone('triangle', 260 * jitter, 64, 0.09, 0.38);
      noiseBurst(0.085, 1950 * jitter, 1.0, 0.38, 'bandpass');
    }
  }

  function enemyShoot() {
    if (!ensure() || muted) return;
    tone('sawtooth', 340, 110, 0.10, 0.18);
    noiseBurst(0.09, 1400, 1.2, 0.16, 'bandpass');
  }

  function casing() {
    if (!ctx || muted) return;
    const now = performance.now();
    if (now - lastCasingAt < 45) return;
    lastCasingAt = now;
    const f = 3800 + Math.random() * 1400;
    tone('sine', f, f * 0.92, 0.045, 0.06, 0.08 + Math.random() * 0.08);
  }

  function hit(isMech = false) {
    if (!ctx || muted) return;
    if (isMech) {
      tone('square', 1100 + Math.random() * 400, 460, 0.055, 0.12);
      noiseBurst(0.05, 3200, 1.8, 0.14, 'bandpass');
    } else {
      tone('sine', 150 + Math.random() * 40, 48, 0.07, 0.18);
      noiseBurst(0.06, 720, 0.8, 0.16, 'lowpass');
    }
  }

  function kill(isBoss = false) {
    if (!ctx || muted) return;
    if (isBoss) {
      explosion(1.35);
      return;
    }
    tone('sawtooth', 240, 58, 0.19, 0.20);
    noiseBurst(0.14, 580, 0.7, 0.24, 'lowpass');
  }

  function explosion(scale = 1) {
    if (!ensure() || muted) return;
    tone('sine', 120, 24, 0.55 * scale, 0.82);
    tone('triangle', 86, 22, 0.45 * scale, 0.50);
    noiseBurst(0.62 * scale, 420, 0.5, 0.82, 'lowpass');
    noiseBurst(0.28 * scale, 1800, 0.8, 0.36, 'bandpass');
  }

  function psiShock() {
    if (!ensure() || muted) return;
    tone('sine', 140, 620, 0.14, 0.34);
    tone('sawtooth', 680, 95, 0.38, 0.32, 0.06);
    noiseBurst(0.32, 2400, 1.8, 0.36, 'bandpass', 0.04);
  }

  function reload() {
    if (!ensure() || muted) return;
    tone('square', 920, 640, 0.04, 0.14, 0);
    tone('square', 1280, 980, 0.045, 0.16, 0.16);
  }

  function pickup() {
    if (!ensure() || muted) return;
    tone('triangle', 520, 780, 0.09, 0.22, 0);
    tone('triangle', 780, 1120, 0.12, 0.24, 0.07);
  }

  function door() {
    if (!ensure() || muted) return;
    tone('sawtooth', 92, 54, 0.55, 0.26);
    noiseBurst(0.50, 680, 1.4, 0.24, 'bandpass');
  }

  function generator() {
    if (!ensure() || muted) return;
    tone('sawtooth', 52, 165, 0.95, 0.34);
    tone('triangle', 104, 330, 0.90, 0.24, 0.1);
    noiseBurst(0.8, 900, 1.0, 0.22, 'bandpass');
  }

  function hurt() {
    if (!ensure() || muted) return;
    tone('sawtooth', 165, 52, 0.16, 0.36);
    noiseBurst(0.12, 520, 0.8, 0.28, 'lowpass');
  }

  function step() {
    if (!ctx || muted) return;
    const now = performance.now();
    if (now - lastStepAt < 255) return;
    lastStepAt = now;
    noiseBurst(0.04, 340 + Math.random() * 120, 0.9, 0.06, 'lowpass');
  }

  let lastGemAt = 0;
  function gem() {
    if (!ctx || muted) return;
    const now = performance.now();
    if (now - lastGemAt < 38) return;
    lastGemAt = now;
    const f = 880 + Math.random() * 440;
    tone('sine', f, f * 1.25, 0.065, 0.12);
  }

  function crit() {
    if (!ctx || muted) return;
    tone('triangle', 1240, 1860, 0.075, 0.16);
  }

  function levelUp() {
    if (!ensure() || muted) return;
    tone('triangle', 440, 554, 0.16, 0.26, 0);
    tone('triangle', 554, 659, 0.18, 0.26, 0.09);
    tone('triangle', 659, 880, 0.32, 0.30, 0.18);
  }

  function turretDeploy() {
    if (!ensure() || muted) return;
    tone('square', 320, 620, 0.12, 0.22, 0);
    noiseBurst(0.16, 1100, 1.2, 0.22, 'bandpass', 0.05);
    tone('triangle', 640, 960, 0.14, 0.20, 0.14);
  }

  function turretFire() {
    if (!ctx || muted) return;
    tone('square', 460 + Math.random() * 60, 140, 0.05, 0.14);
    noiseBurst(0.05, 2200, 1.4, 0.16, 'bandpass');
  }

  function buy() {
    if (!ensure() || muted) return;
    tone('triangle', 620, 940, 0.09, 0.22, 0);
    tone('sine', 940, 1320, 0.14, 0.20, 0.07);
  }

  function alarm() {
    if (!ensure() || muted) return;
    tone('sawtooth', 420, 290, 0.24, 0.20, 0);
    tone('sawtooth', 420, 290, 0.24, 0.20, 0.28);
  }

  return {
    ensure,
    toggleMute,
    isMuted: () => muted,
    shoot,
    enemyShoot,
    casing,
    hit,
    kill,
    explosion,
    psiShock,
    reload,
    pickup,
    door,
    generator,
    hurt,
    step,
    gem,
    crit,
    levelUp,
    turretDeploy,
    turretFire,
    buy,
    alarm
  };
})();
