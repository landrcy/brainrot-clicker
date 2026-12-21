/* ==========================================================================
   BRAINROT CLICKER — 50+ Real Meme MP3 Sound Engine (Every Upgrade Has Its Own!)
   Plays real bundled MP3 clips for ALL 50 memes (sfx/u_<id>.mp3) + core SFX
   (IShowSpeed barking, accelerating Tung Tung bonks, Vine Boom, Metal Pipe, etc.).
   ========================================================================== */

(() => {
  const CORE_CLIPS = {
    speed_bark: 'sfx/speed_bark.mp3',
    speed_bark2: 'sfx/speed_bark2.mp3',
    vine_boom: 'sfx/vine_boom.mp3',
    metal_pipe: 'sfx/metal_pipe.mp3',
    bruh: 'sfx/bruh.mp3',
    rizz: 'sfx/rizz.mp3',
    tung_tung: 'sfx/tung_tung.mp3',
    bonk: 'sfx/bonk.mp3',
    airhorn: 'sfx/airhorn.mp3',
    john_pork: 'sfx/john_pork.mp3',
    chicken_jockey: 'sfx/chicken_jockey.mp3',
    slurp: 'sfx/slurp.mp3',
    coin: 'sfx/coin.mp3',
    fart: 'sfx/fart.mp3',
    slip: 'sfx/slip.mp3',
    lego: 'sfx/lego.mp3',
  };

  function resolveClipUrl(key) {
    if (!key) return null;
    if (CORE_CLIPS[key]) return CORE_CLIPS[key];
    if (key.startsWith('u_')) return `sfx/${key}.mp3`;
    return `sfx/u_${key}.mp3`;
  }

  let ctx = null;
  let muted = false;
  let lastPop = 0;
  let lastClipAt = {};
  const decodedBuffers = {};
  const loadingBuffers = {};
  let activeMemeSource = null;
  let activeMemeAudio = null;
  let barkToggle = 0;

  function ensure() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function loadBuffer(key) {
    const url = resolveClipUrl(key);
    if (!url || decodedBuffers[key] || loadingBuffers[key]) return;
    const c = ensure();
    if (!c) return;
    loadingBuffers[key] = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((ab) => (ab ? c.decodeAudioData(ab) : null))
      .then((buf) => {
        if (buf) decodedBuffers[key] = buf;
      })
      .catch(() => {})
      .finally(() => {
        delete loadingBuffers[key];
      });
  }

  function preloadCore() {
    ['bonk', 'speed_bark', 'vine_boom', 'coin', 'bruh', 'metal_pipe', 'u_tung-tung', 'u_ishowspeed', 'u_naruto-ref', 'u_six-seven'].forEach(loadBuffer);
  }

  function stopActiveMemeVoice() {
    try { if (activeMemeSource) activeMemeSource.stop(); } catch (_) {}
    activeMemeSource = null;
    try {
      if (activeMemeAudio) {
        activeMemeAudio.pause();
        activeMemeAudio.currentTime = 0;
      }
    } catch (_) {}
    activeMemeAudio = null;
  }

  function playClip(key, vol = 0.56, rate = 1.0, minGapMs = 110, fallbackFn = null, exclusiveVoice = false) {
    if (muted) return;
    const url = resolveClipUrl(key);
    if (!url) { if (fallbackFn) fallbackFn(); return; }

    const now = performance.now();
    if (!exclusiveVoice && minGapMs > 0 && now - (lastClipAt[key] || 0) < minGapMs) return;
    lastClipAt[key] = now;

    if (exclusiveVoice) stopActiveMemeVoice();

    const c = ensure();
    if (c && decodedBuffers[key]) {
      try {
        const src = c.createBufferSource();
        src.buffer = decodedBuffers[key];
        src.playbackRate.value = Math.max(0.55, Math.min(2.2, rate));
        const g = c.createGain();
        g.gain.value = vol;
        src.connect(g).connect(c.destination);
        if (exclusiveVoice) activeMemeSource = src;
        src.start(0);
        return;
      } catch (_) {}
    }

    loadBuffer(key);
    try {
      const a = new Audio(url);
      a.volume = Math.min(1, vol);
      a.playbackRate = Math.max(0.55, Math.min(2.2, rate));
      if (exclusiveVoice) activeMemeAudio = a;
      a.play().catch(() => {
        if (fallbackFn) fallbackFn();
      });
      return;
    } catch (_) {}
    if (fallbackFn) fallbackFn();
  }

  // ---- Synthesized WebAudio micro-SFX & fallbacks ----
  function tone(c, f0, f1, dur, vol, type = 'sine', delay = 0) {
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.014, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function noise(c, dur, fStart, fEnd, vol, delay = 0) {
    const t = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(fStart, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(80, fEnd), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }

  function synthBonk(rate = 1) {
    const c = ensure();
    if (!c) return;
    tone(c, 220 * rate, 92 * rate, 0.1, 0.12, 'triangle');
    tone(c, 480 * rate, 160 * rate, 0.06, 0.07, 'sine');
  }

  function synthBoom() {
    const c = ensure();
    if (!c) return;
    tone(c, 150, 34, 0.45, 0.24, 'sine');
    tone(c, 92, 28, 0.35, 0.14, 'triangle');
    noise(c, 0.2, 600, 110, 0.11);
  }

  window.RotAudio = {
    unlock() {
      ensure();
      preloadCore();
    },
    setMuted(m) {
      muted = Boolean(m);
      if (muted) stopActiveMemeVoice();
    },
    isMuted() { return muted; },

    click(stim = 0) {
      const c = ensure();
      if (!c) return;
      const now = performance.now();
      if (now - lastPop < 24) return;
      lastPop = now;
      const base = 360 + Math.min(300, stim * 2.6) + Math.random() * 50;
      tone(c, base, base * 1.48, 0.06, 0.085, 'triangle');
      if (Object.keys(decodedBuffers).length === 0) preloadCore();
    },

    bonk(rate = 1.0) {
      playClip('bonk', 0.3, rate, 85, () => synthBonk(rate), false);
    },

    tungChant() {
      playClip('u_tung-tung', 0.62, 1.0, 200, () => synthBonk(1.0), true);
    },

    speedBark() {
      barkToggle = (barkToggle + 1) % 2;
      const clip = barkToggle === 0 ? 'speed_bark' : 'speed_bark2';
      playClip(clip, 0.6, 0.96 + Math.random() * 0.1, 1400, () => {
        const c = ensure();
        if (!c) return;
        tone(c, 320, 150, 0.13, 0.16, 'sawtooth', 0);
        noise(c, 0.12, 950, 360, 0.14, 0);
        tone(c, 360, 170, 0.13, 0.16, 'sawtooth', 0.16);
      }, false);
    },

    boom() { playClip('vine_boom', 0.58, 0.95 + Math.random() * 0.08, 120, synthBoom, false); },
    metalPipe() { playClip('metal_pipe', 0.45, 1.0, 220, synthBoom, false); },
    bruh() { playClip('bruh', 0.62, 1.0, 200, synthBoom, false); },
    rizz() { playClip('rizz', 0.52, 1.0, 400, () => {}, true); },
    airhorn() { playClip('airhorn', 0.46, 1.0, 350, () => {}, false); },
    chickenJockey() { playClip('chicken_jockey', 0.62, 1.0, 500, synthBoom, true); },
    slurp() { playClip('slurp', 0.5, 1.0, 260, () => {}, false); },
    coin() {
      playClip('coin', 0.44, 1.0 + Math.random() * 0.12, 90, () => {
        const c = ensure();
        if (c) tone(c, 987, 1318, 0.12, 0.08, 'sine');
      }, false);
    },
    fart() { playClip('fart', 0.52, 1.0, 260, synthBoom, false); },
    slip() { playClip('slip', 0.44, 1.0, 200, () => {}, false); },
    lego() { playClip('lego', 0.46, 1.0, 200, () => {}, false); },
    crunch() {
      const c = ensure();
      if (!c) return;
      noise(c, 0.075, 2900, 5800, 0.06);
    },
    ringtone() {
      playClip('john_pork', 0.52, 1.0, 1400, () => {
        const c = ensure();
        if (!c) return;
        [660, 880, 784, 880, 660].forEach((f, i) => tone(c, f, f, 0.11, 0.07, 'sine', i * 0.12));
      }, true);
    },

    // Play the EXACT unique real meme clip for ANY of the 50 upgrades!
    playUpgrade(id) {
      if (!id) return;
      const key = id.startsWith('u_') ? id : `u_${id}`;
      playClip(key, 0.64, 1.0, 100, synthBoom, true);
    },

    playByName(name) {
      if (!name) return;
      if (name === 'crunch') return this.crunch();
      if (name === 'speed_bark') return this.speedBark();
      if (name === 'vine_boom') return this.boom();
      if (name === 'john_pork') return this.ringtone();
      if (name.startsWith('u_')) return this.playUpgrade(name);
      if (CORE_CLIPS[name]) return playClip(name, 0.54, 1.0, 140, synthBoom, false);
      this.playUpgrade(name);
    },

    buy(sfxName = null) {
      const c = ensure();
      if (c) {
        tone(c, 523.25, 523.25, 0.07, 0.06, 'triangle', 0);
        tone(c, 1046.5, 1046.5, 0.14, 0.07, 'sine', 0.05);
      }
      if (sfxName) this.playByName(sfxName);
    },

    jackpot() {
      playClip('airhorn', 0.44, 1.0, 300, () => {}, false);
      const c = ensure();
      if (!c) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(c, f, f, 0.32, 0.08, 'triangle', i * 0.055);
      });
    },
  };
})();
