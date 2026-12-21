/* ==========================================================================
   BRAINROT CLICKER — Core Engine, 50 Upgrades, Rebirth, Live Board & Secret Admin
   ========================================================================== */

(() => {
  const UPGRADES = window.BRAINROT_UPGRADES || [];
  const SFX = window.RotAudio;
  const WIDGETS = window.RotWidgets;
  const LB = window.RotLeaderboard;

  const SAVE_KEY = 'brainrot_clicker_save_v1';

  let state = {
    playerId: '',
    playerName: '',
    money: 0,
    totalMoney: 0,
    clicks: 0,
    rebirths: 0,
    owned: {},
    unlockedShop: false,
    muted: false,
    chillMode: false,
    adminMult: 1,
    forceAllWidgets: false,
  };

  let activeShopCat = 'all';
  let activeLbSort = 'score';
  let lastLbSync = 0;

  function ensurePlayerId() {
    if (!state.playerId) {
      const rand = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}${Math.random().toString(16).slice(2)}`);
      state.playerId = rand.replace(/-/g, '').slice(0, 24);
    }
    if (!state.playerName) {
      state.playerName = `Rotter${Math.floor(100 + Math.random() * 899)}`;
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) state = { ...state, ...JSON.parse(raw), owned: JSON.parse(raw).owned || {} };
    } catch (_) {}
    ensurePlayerId();
    SFX.setMuted(state.muted);
    document.body.classList.toggle('chill-mode', Boolean(state.chillMode));
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function fmt(n) {
    if (!Number.isFinite(n)) return '0';
    const abs = Math.abs(n);
    if (abs < 1000) return Math.floor(n).toLocaleString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];
    let idx = -1;
    let v = n;
    while (Math.abs(v) >= 1000 && idx < units.length - 1) {
      v /= 1000;
      idx++;
    }
    return `${v.toFixed(v >= 100 ? 1 : 2)}${units[idx]}`;
  }

  function getUpgradeCost(u) {
    const count = state.owned[u.id] || 0;
    return Math.floor(u.baseCost * Math.pow(1.16, count));
  }

  function getUnlockedCount() {
    let n = 0;
    for (const u of UPGRADES) if ((state.owned[u.id] || 0) > 0) n++;
    return n;
  }

  function getStimulation() {
    let s = 0;
    for (const u of UPGRADES) {
      const c = state.owned[u.id] || 0;
      if (c > 0) s += u.stim + Math.min(3, c - 1) * 0.4;
    }
    return Math.min(100, Math.round(s));
  }

  function getRebirthMult() {
    return 1 + state.rebirths * 1.5;
  }

  function getSynergyMult() {
    let m = 1;
    if ((state.owned['six-seven'] || 0) > 0) m *= 1.67;
    if ((state.owned['aura-farming'] || 0) > 0) m *= 1.5;
    if ((state.owned['rizzler'] || 0) > 0) m *= 1.5;
    if ((state.owned['verity'] || 0) > 0) m *= 3.0;
    return m * getRebirthMult() * (state.adminMult || 1);
  }

  function getClickPower() {
    let base = 1;
    for (const u of UPGRADES) {
      const c = state.owned[u.id] || 0;
      if (c > 0 && u.clickAdd) base += u.clickAdd * c;
    }
    return base * getSynergyMult();
  }

  function getBps() {
    let base = 0;
    for (const u of UPGRADES) {
      const c = state.owned[u.id] || 0;
      if (c > 0 && u.bps) base += u.bps * c;
    }
    return base * getSynergyMult();
  }

  function getRotTier() {
    if (!state.unlockedShop && state.totalMoney < 10) return 0;
    const u = getUnlockedCount();
    if (u >= 28 || state.forceAllWidgets) return 5;
    if (u >= 14) return 4;
    if (u >= 6) return 3;
    if (u >= 2) return 2;
    return 1;
  }

  function getRebirthCost() {
    return Math.floor(1e9 * Math.pow(15, state.rebirths));
  }

  function showToast(msg) {
    const el = document.getElementById('rot-toast');
    if (el) el.textContent = msg;
  }

  function triggerQuake() {
    document.body.classList.remove('quake');
    void document.body.offsetWidth;
    document.body.classList.add('quake');
  }

  // ==================== CLICKING & BUYING ====================
  const rotBtn = document.getElementById('rot-btn');

  function getButtonCenter() {
    const r = rotBtn.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function addMoney(amount) {
    state.money += amount;
    state.totalMoney += amount;
    if (!state.unlockedShop && state.totalMoney >= 10) {
      state.unlockedShop = true;
      showToast('Shop unlocked! Buy Tung Tung Tung Sahur to begin the rot.');
      renderShop();
    }
  }

  function handleMainClick(clientX, clientY) {
    const gain = getClickPower();
    state.clicks += 1;
    addMoney(gain);
    SFX.click(getStimulation());

    const c = getButtonCenter();
    const px = clientX || c.x;
    const py = clientY || c.y;
    const tier = getRotTier();
    WIDGETS.spawnParticle(px + (Math.random() - 0.5) * 28, py - 14, tier >= 4 ? '#fde047' : '#111111', `+${fmt(gain)}`);
    if (tier >= 2) {
      const cols = ['#ec4899', '#38bdf8', '#facc15', '#4ade80', '#a855f7'];
      WIDGETS.spawnParticle(px, py, cols[Math.floor(Math.random() * cols.length)], null, tier >= 4 ? 7 : 4);
    }
    updateUI();
  }

  function buyUpgrade(id) {
    const u = UPGRADES.find((x) => x.id === id);
    if (!u) return;
    const cost = getUpgradeCost(u);
    if (state.money < cost) return;
    state.money -= cost;
    state.owned[u.id] = (state.owned[u.id] || 0) + 1;
    SFX.buy();
    showToast(`${u.icon} ${u.name}: “${u.quote}”`);

    const c = getButtonCenter();
    WIDGETS.spawnParticle(c.x, c.y - 24, u.color, `${u.icon} ${u.quote}`);
    WIDGETS.spawnParticle(c.x, c.y, u.color, null, 14);
    if (u.id === 'costco-guys' || u.id === 'caseoh') {
      SFX.boom();
      triggerQuake();
    }
    if (u.id === 'john-pork') {
      setTimeout(() => WIDGETS.triggerJohnPork(), 700);
    }

    WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
    saveState();
    renderShop();
    updateUI();
    syncLeaderboard(false);
  }

  // ==================== RENDER SHOP & UI ====================
  function renderShop() {
    const list = document.getElementById('shop-list');
    if (!list) return;
    list.innerHTML = '';

    const visible = UPGRADES.filter((u) => {
      if (activeShopCat === 'all') return true;
      return u.cat === activeShopCat;
    });

    for (const u of visible) {
      const count = state.owned[u.id] || 0;
      const cost = getUpgradeCost(u);
      const canBuy = state.money >= cost;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-item' + (count > 0 ? ' is-owned' : '');
      btn.dataset.id = u.id;
      btn.disabled = !canBuy;
      btn.style.setProperty('--u-col', u.color);
      const statParts = [];
      if (u.bps) statParts.push(`+${fmt(u.bps)}/s`);
      if (u.clickAdd) statParts.push(`+${fmt(u.clickAdd)}/click`);
      if (u.widget) statParts.push('LIVE WIDGET');
      btn.innerHTML = `
        <div class="upg-icon">${u.icon}</div>
        <div class="upg-info">
          <div class="upg-name-row">
            <span class="upg-name">#${u.num} ${u.name}</span>
            ${count > 0 ? `<span class="upg-count">×${count}</span>` : ''}
          </div>
          <div class="upg-desc">${u.desc}</div>
          <div class="upg-stats">${statParts.join(' · ')}</div>
        </div>
        <div class="upg-cost">${fmt(cost)}</div>
      `;
      btn.addEventListener('click', () => buyUpgrade(u.id));
      list.appendChild(btn);
    }
  }

  function updateShopAffordability() {
    const btns = document.querySelectorAll('.upg-item');
    btns.forEach((btn) => {
      const u = UPGRADES.find((x) => x.id === btn.dataset.id);
      if (!u) return;
      const cost = getUpgradeCost(u);
      btn.disabled = state.money < cost;
    });
  }

  function updateUI() {
    const tier = getRotTier();
    document.body.dataset.rotTier = String(tier);
    const unlocked = getUnlockedCount();
    const stim = getStimulation();
    const bps = getBps();
    const clickP = getClickPower();

    const showFull = state.unlockedShop || tier > 0;
    document.getElementById('hud-bar').hidden = !showFull;
    document.getElementById('shop-panel').hidden = !showFull;
    document.getElementById('app-layout').classList.toggle('has-shop', showFull);

    document.getElementById('score-num').textContent = fmt(state.money);
    document.getElementById('score-label').textContent = tier === 0 ? '' : 'Brainrot';
    document.getElementById('score-sub').hidden = !showFull;
    document.getElementById('score-sub').textContent =
      `${fmt(bps)}/sec · ${fmt(clickP)}/click${state.rebirths ? ` · ${getRebirthMult().toFixed(1)}× Rebirth` : ''}`;

    const btnLabels = ['Click me', 'Click for Brainrot', 'FARM BRAINROT', 'MAX DOPAMINE 🔥', 'OVERSTIMULATE ⚡', 'PEAK BRAINROT 💀'];
    rotBtn.textContent = btnLabels[tier] || 'Click me';

    document.getElementById('stim-pct').textContent = `${stim}%`;
    document.getElementById('stim-fill').style.width = `${stim}%`;
    document.getElementById('shop-progress').textContent = `${unlocked}/50 Unlocked`;
    document.getElementById('sound-btn').textContent = state.muted ? '🔇 Muted' : '🔊 SFX';
    document.getElementById('chill-btn').textContent = state.chillMode ? '✨ Chill: ON' : '🌈 Chill: OFF';

    const rbBtn = document.getElementById('rebirth-btn');
    const rbCost = getRebirthCost();
    rbBtn.hidden = state.totalMoney < rbCost * 0.25 && state.rebirths === 0;
    rbBtn.textContent = `🌀 Rebirth (${fmt(rbCost)})`;
    rbBtn.disabled = state.money < rbCost;

    updateShopAffordability();
  }

  // ==================== REBIRTH ====================
  function doRebirth() {
    const cost = getRebirthCost();
    if (state.money < cost) return;
    state.rebirths += 1;
    state.money = 0;
    state.owned = {};
    state.forceAllWidgets = false;
    SFX.jackpot();
    triggerQuake();
    showToast(`🌀 REBIRTH #${state.rebirths}! Permanent ${getRebirthMult().toFixed(1)}× Brainrot Multiplier!`);
    WIDGETS.syncFromState(state.owned, false);
    saveState();
    renderShop();
    updateUI();
    syncLeaderboard(true);
  }

  // ==================== LIVE LEADERBOARD MODAL ====================
  async function syncLeaderboard(force = false) {
    if (!force && Date.now() - lastLbSync < 20000) return;
    if (state.totalMoney < 10 && !force) return;
    lastLbSync = Date.now();
    await LB.publish({
      id: state.playerId,
      name: state.playerName,
      score: state.totalMoney,
      bps: getBps(),
      unlocked: getUnlockedCount(),
      rebirths: state.rebirths,
      stim: getStimulation(),
    });
  }

  async function openLeaderboard() {
    document.getElementById('lb-modal').hidden = false;
    document.getElementById('lb-name-input').value = state.playerName;
    document.getElementById('lb-status').textContent = 'Syncing live board…';
    renderLeaderboardRows(LB.getSorted(activeLbSort));
    await syncLeaderboard(true);
    const rows = await LB.refresh(true);
    document.getElementById('lb-status').textContent = `Live · ${rows.length} players active`;
    renderLeaderboardRows(LB.getSorted(activeLbSort));
  }

  function renderLeaderboardRows(rows) {
    const tb = document.getElementById('lb-tbody');
    tb.innerHTML = '';
    if (!rows.length) {
      tb.innerHTML = '<tr><td colspan="5" style="text-align:center;opacity:0.7;">Click Sync to claim #1 on the live board!</td></tr>';
      return;
    }
    rows.forEach((r, idx) => {
      const tr = document.createElement('tr');
      if (r.id === state.playerId) tr.className = 'is-me';
      tr.innerHTML = `
        <td>#${idx + 1}</td>
        <td></td>
        <td>${fmt(r.score)}</td>
        <td>${fmt(r.bps)}/s</td>
        <td>${r.unlocked}/50</td>
      `;
      tr.children[1].textContent = r.name + (r.rebirths > 0 ? ` 🌀${r.rebirths}` : '');
      tb.appendChild(tr);
    });
  }

  // ==================== SECRET ADMIN PANEL (PHONE & PC!) ====================
  // PC: Press Backquote (`) key  |  Phone & PC: Tap bottom-left "v1.0" 5 times rapidly!
  let secretTaps = 0;
  let secretTapTimer = null;

  function promptAdminAccess() {
    document.getElementById('admin-gate-modal').hidden = false;
    const inp = document.getElementById('admin-pass-input');
    inp.value = '';
    document.getElementById('admin-pass-err').textContent = '';
    setTimeout(() => inp.focus(), 60);
  }

  function checkAdminPass() {
    const val = (document.getElementById('admin-pass-input').value || '').trim().toLowerCase();
    if (val === '6767' || val === 'rot' || val === 'sahur' || val === 'landry') {
      document.getElementById('admin-gate-modal').hidden = true;
      document.getElementById('admin-modal').hidden = false;
      document.getElementById('admin-mult-slider').value = String(state.adminMult || 1);
      document.getElementById('admin-mult-val').textContent = `${state.adminMult || 1}×`;
      SFX.jackpot();
    } else {
      document.getElementById('admin-pass-err').textContent = 'Wrong code. (Hint: 6767)';
      SFX.bonk();
    }
  }

  document.getElementById('secret-ver-btn').addEventListener('click', () => {
    secretTaps++;
    clearTimeout(secretTapTimer);
    if (secretTaps >= 5) {
      secretTaps = 0;
      promptAdminAccess();
      return;
    }
    secretTapTimer = setTimeout(() => { secretTaps = 0; }, 1600);
  });

  window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.code === 'Backquote') {
      e.preventDefault();
      promptAdminAccess();
    } else if (e.code === 'Space') {
      e.preventDefault();
      handleMainClick();
    } else if (e.code === 'Escape') {
      document.getElementById('lb-modal').hidden = true;
      document.getElementById('admin-modal').hidden = true;
      document.getElementById('admin-gate-modal').hidden = true;
    }
  });

  // ==================== RANDOM CHAOS EVENTS (Costco 5 Booms / CaseOh Quake) ====================
  let chaosTimer = 18;
  function tickChaosEvents(dt) {
    chaosTimer -= dt;
    if (chaosTimer > 0) return;
    chaosTimer = 16 + Math.random() * 14;
    const c = getButtonCenter();
    if ((state.owned['costco-guys'] || 0) > 0 && Math.random() < 0.5) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          SFX.boom();
          triggerQuake();
          WIDGETS.spawnParticle(c.x + (Math.random() - 0.5) * 140, c.y - 30, '#f59e0b', `BOOM #${i + 1}! 💥`);
        }, i * 240);
      }
      const bonus = Math.max(500, getBps() * 8);
      addMoney(bonus);
      showToast(`🍪 COSTCO GUYS DELIVERED 5 BIG BOOMS! (+${fmt(bonus)})`);
    } else if ((state.owned['caseoh'] || 0) > 0 && Math.random() < 0.5) {
      SFX.boom();
      triggerQuake();
      const bonus = Math.max(1000, getBps() * 10);
      addMoney(bonus);
      WIDGETS.spawnParticle(c.x, c.y - 20, '#ea580c', '1x1 LEGO PIECE?! 🧱');
      showToast(`🧱 CASEOH EARTHQUAKE! (+${fmt(bonus)})`);
    } else if ((state.owned['chicken-jockey'] || 0) > 0) {
      const bonus = Math.max(1000, getBps() * 6);
      addMoney(bonus);
      for (let i = 0; i < 8; i++) {
        WIDGETS.spawnParticle(c.x + (Math.random() - 0.5) * 180, c.y - 20, '#fde047', '🍿');
      }
      showToast(`🐔 CHICKEN JOCKEY POPCORN SHOWER! (+${fmt(bonus)})`);
    }
  }

  // ==================== WIRE CONTROLS & MAIN LOOP ====================
  rotBtn.addEventListener('pointerdown', (e) => {
    handleMainClick(e.clientX, e.clientY);
  });

  document.getElementById('sound-btn').addEventListener('click', () => {
    state.muted = !state.muted;
    SFX.setMuted(state.muted);
    saveState();
    updateUI();
  });

  document.getElementById('chill-btn').addEventListener('click', () => {
    state.chillMode = !state.chillMode;
    document.body.classList.toggle('chill-mode', state.chillMode);
    saveState();
    updateUI();
  });

  document.getElementById('rebirth-btn').addEventListener('click', doRebirth);
  document.getElementById('lb-open-btn').addEventListener('click', openLeaderboard);
  document.getElementById('lb-close-btn').addEventListener('click', () => { document.getElementById('lb-modal').hidden = true; });
  document.getElementById('lb-save-btn').addEventListener('click', async () => {
    state.playerName = LB.cleanName(document.getElementById('lb-name-input').value);
    saveState();
    await syncLeaderboard(true);
    await LB.refresh(true);
    renderLeaderboardRows(LB.getSorted(activeLbSort));
    showToast(`Synced to live leaderboard as ${state.playerName}!`);
  });

  document.querySelectorAll('[data-lb-sort]').forEach((b) => {
    b.addEventListener('click', () => {
      activeLbSort = b.dataset.lbSort;
      document.querySelectorAll('[data-lb-sort]').forEach((x) => x.classList.toggle('active', x === b));
      renderLeaderboardRows(LB.getSorted(activeLbSort));
    });
  });

  document.querySelectorAll('.shop-cat').forEach((b) => {
    b.addEventListener('click', () => {
      activeShopCat = b.dataset.cat;
      document.querySelectorAll('.shop-cat').forEach((x) => x.classList.toggle('active', x === b));
      renderShop();
    });
  });

  // Secret Admin Modal Buttons
  document.getElementById('admin-pass-submit').addEventListener('click', checkAdminPass);
  document.getElementById('admin-pass-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkAdminPass(); });
  document.getElementById('admin-gate-close').addEventListener('click', () => { document.getElementById('admin-gate-modal').hidden = true; });
  document.getElementById('admin-close-btn').addEventListener('click', () => { document.getElementById('admin-modal').hidden = true; });

  document.querySelectorAll('[data-admin-cash]').forEach((b) => {
    b.addEventListener('click', () => {
      addMoney(Number(b.dataset.adminCash));
      SFX.buy();
      saveState();
      renderShop();
      updateUI();
    });
  });

  document.getElementById('admin-unlock-all').addEventListener('click', () => {
    state.unlockedShop = true;
    for (const u of UPGRADES) state.owned[u.id] = Math.max(1, state.owned[u.id] || 0);
    WIDGETS.syncFromState(state.owned, true);
    SFX.jackpot();
    triggerQuake();
    saveState();
    renderShop();
    updateUI();
    showToast('👑 ADMIN: ALL 50 BRAINROTS & WIDGETS UNLOCKED!');
  });

  document.getElementById('admin-max-widgets').addEventListener('click', () => {
    state.unlockedShop = true;
    state.forceAllWidgets = !state.forceAllWidgets;
    WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
    saveState();
    updateUI();
    showToast(state.forceAllWidgets ? '📺 ALL STIMULATION WIDGETS FORCED ON!' : '📺 Widgets synced to owned upgrades.');
  });

  document.getElementById('admin-call-jp').addEventListener('click', () => {
    document.getElementById('admin-modal').hidden = true;
    WIDGETS.triggerJohnPork();
  });

  document.getElementById('admin-five-booms').addEventListener('click', () => {
    document.getElementById('admin-modal').hidden = true;
    const c = getButtonCenter();
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        SFX.boom();
        triggerQuake();
        WIDGETS.spawnParticle(c.x + (Math.random() - 0.5) * 140, c.y - 30, '#f59e0b', `BOOM #${i + 1}! 💥`);
      }, i * 220);
    }
  });

  document.getElementById('admin-mult-slider').addEventListener('input', (e) => {
    state.adminMult = Number(e.target.value) || 1;
    document.getElementById('admin-mult-val').textContent = `${state.adminMult}×`;
    saveState();
    updateUI();
  });

  document.getElementById('admin-reset-save').addEventListener('click', () => {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  });

  // Boot Everything!
  loadState();
  WIDGETS.init({
    getButtonCenter,
    onButtonHitVisual(label, col) {
      rotBtn.classList.add('is-hit');
      setTimeout(() => rotBtn.classList.remove('is-hit'), 85);
      const c = getButtonCenter();
      WIDGETS.spawnParticle(c.x + (Math.random() - 0.5) * 60, c.y - 26, col, label);
    },
    onBonusMoney(label, multSec) {
      const bonus = Math.max(getClickPower() * 5, getBps() * multSec);
      addMoney(bonus);
      showToast(`${label} (+${fmt(bonus)} Brainrot!)`);
      updateUI();
    },
  });
  WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
  renderShop();
  updateUI();

  // Fixed-rate simulation tick (10Hz income + autosave)
  let saveAcc = 0;
  let lastTick = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(1, (now - lastTick) / 1000);
    lastTick = now;
    const bps = getBps();
    if (bps > 0) addMoney(bps * dt);
    if (state.unlockedShop) tickChaosEvents(dt);
    updateUI();
    saveAcc += dt;
    if (saveAcc >= 4) {
      saveAcc = 0;
      saveState();
      if (state.totalMoney >= 100) syncLeaderboard(false);
    }
  }, 100);
})();
