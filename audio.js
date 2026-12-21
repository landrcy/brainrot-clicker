/* ==========================================================================
   BRAINROT CLICKER — Synthesized WebAudio Brainrot SFX Engine
   ========================================================================== */

(() => {
  let ctx = null;
  let muted = false;
  let lastPop = 0;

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

  function tone(c, f0, f1, dur, vol, type = 'sine', delay = 0) {
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.2));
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

  window.RotAudio = {
    setMuted(m) { muted = Boolean(m); },
    isMuted() { return muted; },

    click(stim = 0) {
      const c = ensure();
      if (!c) return;
      const now = performance.now();
      if (now - lastPop < 28) return;
      lastPop = now;
      const base = 360 + Math.min(280, stim * 2.5) + Math.random() * 55;
      tone(c, base, base * 1.45, 0.065, 0.08, 'triangle');
    },

    // Wooden bat BONK for Tung Tung Tung Sahur!
    bonk() {
      const c = ensure();
      if (!c) return;
      tone(c, 220, 92, 0.11, 0.12, 'triangle');
      tone(c, 480, 160, 0.06, 0.07, 'sine');
    },

    // Vine / Costco BOOM bass drop!
    boom() {
      const c = ensure();
      if (!c) return;
      tone(c, 150, 34, 0.45, 0.24, 'sine');
      tone(c, 92, 28, 0.35, 0.14, 'triangle');
      noise(c, 0.2, 600, 110, 0.11);
    },

    // Crisp ASMR soap crunch
    crunch() {
      const c = ensure();
      if (!c) return;
      noise(c, 0.07, 2800, 5600, 0.05);
    },

    // Upgrade buy cha-ching
    buy() {
      const c = ensure();
      if (!c) return;
      tone(c, 523.25, 523.25, 0.11, 0.10, 'triangle', 0);
      tone(c, 659.25, 659.25, 0.13, 0.10, 'triangle', 0.05);
      tone(c, 1046.5, 1046.5, 0.24, 0.11, 'sine', 0.10);
    },

    // John Pork incoming FaceTime ringtone!
    ringtone() {
      const c = ensure();
      if (!c) return;
      [660, 880, 784, 880, 660].forEach((f, i) => {
        tone(c, f, f, 0.11, 0.07, 'sine', i * 0.12);
      });
    },

    // Jackpot / Rebirth fanfare
    jackpot() {
      const c = ensure();
      if (!c) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(c, f, f, 0.35, 0.10, 'triangle', i * 0.06);
      });
    },
  };
})();
