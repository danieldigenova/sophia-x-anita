// Synthesized playful Web Audio SFX & cozy background melody (no external audio files needed)

(function (global) {
  let ctx = null;
  let enabled = true;
  let musicTimer = null;
  let noteStep = 0;

  let unlocked = false;
  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // iOS Safari requires playing a silent buffer inside a user gesture to unlock Web Audio
    if (ctx && !unlocked) {
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        unlocked = true;
      } catch (_) {}
    }
    return ctx;
  }

  ['touchstart', 'pointerdown', 'click'].forEach((evt) => {
    window.addEventListener(evt, () => {
      if (!unlocked) ensureContext();
    }, { once: true, passive: true });
  });

  function playMeow(highPitch = false) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';

    const base = highPitch ? 640 : 480;
    osc.frequency.setValueAtTime(base * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 0.75, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  function playDash() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  function playTag() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.14, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.18);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.2);
    });
    playMeow(true);
  }

  function playPowerup(kind) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const seq = kind === 'catnip' ? [523, 659, 784, 1046] : [587, 880];
    seq.forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.11, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.18);
    });
  }

  function playBonk() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.15);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playTunnelPop() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playWakeUp() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [392, 523.25, 493.88];
    notes.forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.13, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.18);
    });
  }

  function playServeFood() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    // Two cute ceramic saucer clinks!
    [0, 0.14].forEach((offset, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 1180 : 1340, now + offset);
      osc.frequency.exponentialRampToValueAtTime(880, now + offset + 0.1);
      gain.gain.setValueAtTime(0.12, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.14);
    });
  }

  function playNom() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    [520, 660, 780, 990].forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      gain.gain.setValueAtTime(0.11, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.14);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.15);
    });
  }

  function playFishSqueak() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    [0, 0.11].forEach((offset) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now + offset);
      osc.frequency.exponentialRampToValueAtTime(1120, now + offset + 0.06);
      osc.frequency.exponentialRampToValueAtTime(680, now + offset + 0.1);
      gain.gain.setValueAtTime(0.09, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }

  function playRobotBeep() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    [660, 990].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.06, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.08);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.09);
    });
  }

  function playMouseSqueak() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    [0, 0.09].forEach((offset) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1150, now + offset);
      osc.frequency.exponentialRampToValueAtTime(1850, now + offset + 0.045);
      osc.frequency.exponentialRampToValueAtTime(1050, now + offset + 0.08);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });
  }

  function playWin() {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((f, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.11);
      gain.gain.setValueAtTime(0.14, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.32);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.35);
    });
  }

  // Lighthearted cozy background plucks
  const MELODY = [523, 0, 659, 587, 523, 0, 440, 493, 523, 0, 784, 659, 587, 0, 523, 0];
  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      const freq = MELODY[noteStep % MELODY.length];
      noteStep++;
      if (!freq) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }, 240);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleSound() {
    enabled = !enabled;
    return enabled;
  }

  global.GameAudio = {
    ensureContext,
    playMeow,
    playDash,
    playTag,
    playPowerup,
    playBonk,
    playTunnelPop,
    playWakeUp,
    playServeFood,
    playNom,
    playFishSqueak,
    playRobotBeep,
    playMouseSqueak,
    playWin,
    startMusic,
    stopMusic,
    toggleSound,
    isEnabled: () => enabled,
  };
})(window);
