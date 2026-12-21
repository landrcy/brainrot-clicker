/* ==========================================================================
   BRAINROT CLICKER — Live Global Leaderboard (ntfy.sh Live Channel + Local)
   ========================================================================== */

(() => {
  const TOPIC = 'https://ntfy.sh/llc-brainrot-clicker-live-v1-9k4m';
  const LIVE_URL = TOPIC + '/json?poll=1&since=24h';
  const CACHE_KEY = 'brainrot_clicker_lb_cache_v1';

  let entries = new Map();
  let lastFetch = 0;

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (const r of arr) if (r && r.id) entries.set(r.id, r);
      }
    } catch (_) {}
  }

  function saveCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(Array.from(entries.values()).slice(0, 80)));
    } catch (_) {}
  }

  function cleanName(s) {
    return String(s || '')
      .replace(/[^\w\s\-_.!]/g, '')
      .trim()
      .slice(0, 16) || 'SigmaPlayer';
  }

  async function safeFetch(url, opts) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7500);
    try {
      return await fetch(url, { ...(opts || {}), signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function publish(payload) {
    const row = {
      v: 1,
      id: payload.id,
      name: cleanName(payload.name),
      score: Math.max(0, Number(payload.score) || 0),
      bps: Math.max(0, Number(payload.bps) || 0),
      unlocked: Math.max(0, Math.min(50, Number(payload.unlocked) || 0)),
      rebirths: Math.max(0, Number(payload.rebirths) || 0),
      stim: Math.max(0, Number(payload.stim) || 0),
      ts: Date.now(),
    };
    entries.set(row.id, row);
    saveCache();
    try {
      await safeFetch(TOPIC, { method: 'POST', body: JSON.stringify(row) });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function refresh(force = false) {
    if (!force && Date.now() - lastFetch < 6000) return getSorted('score');
    lastFetch = Date.now();
    try {
      const res = await safeFetch(LIVE_URL);
      if (res.ok) {
        const text = await res.text();
        const lines = text.split('\n').filter(Boolean);
        for (const ln of lines) {
          try {
            const ev = JSON.parse(ln);
            if (ev.event !== 'message' || !ev.message) continue;
            const msg = JSON.parse(ev.message);
            if (!msg || msg.v !== 1 || !msg.id) continue;
            const prev = entries.get(msg.id);
            if (!prev || (msg.ts || 0) >= (prev.ts || 0)) {
              entries.set(msg.id, {
                id: String(msg.id).slice(0, 48),
                name: cleanName(msg.name),
                score: Number(msg.score) || 0,
                bps: Number(msg.bps) || 0,
                unlocked: Number(msg.unlocked) || 0,
                rebirths: Number(msg.rebirths) || 0,
                stim: Number(msg.stim) || 0,
                ts: msg.ts || (ev.time ? ev.time * 1000 : Date.now()),
              });
            }
          } catch (_) {}
        }
        saveCache();
      }
    } catch (_) {}
    return getSorted('score');
  }

  function getSorted(sortBy = 'score') {
    const list = Array.from(entries.values());
    list.sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0));
    return list.slice(0, 40);
  }

  loadCache();

  window.RotLeaderboard = {
    publish,
    refresh,
    getSorted,
    cleanName,
  };
})();
