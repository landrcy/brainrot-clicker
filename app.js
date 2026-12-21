/* ==========================================================================
   BRAINROT CLICKER — Core Engine (v2: Real Memes, Harder Balance, 1x/5x/MAX)
   ========================================================================== */

(() => {
  const UPGRADES = window.BRAINROT_UPGRADES || [];
  const SFX = window.RotAudio;
  const WIDGETS = window.RotWidgets;
  const LB = window.RotLeaderboard;

  const SAVE_KEY = 'brainrot_clicker_save_v2';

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
  let buyQtyMode = '1'; // '1', '5', 'max'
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
      if (raw) {
        const parsed = JSON.parse(raw);
        state = { ...state, ...parsed, owned: parsed.owned || {} };
      }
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
    if (abs > 0 && abs < 10 && Math.abs(n - Math.round(n)) > 0.04) return n.toFixed(1);
    if (abs < 1000) return Math.floor(n).toLocaleString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
    let idx = -1;
    let v = n;
    while (Math.abs(v) >= 1000 && idx < units.length - 1) {
      v /= 1000;
      idx++;
    }
    return `${v.toFixed(v >= 100 ? 1 : 2)}${units[idx]}`;
  }

  // Steeper, meatier Cookie-Clicker-style cost scaling (1.24x per copy!)
  const COST_GROWTH = 1.24;

  function getSingleCost(u, ownedCount) {
    return Math.floor(u.baseCost * Math.pow(COST_GROWTH, ownedCount));
  }

  function getBulkQuote(u) {
    const owned = state.owned[u.id] || 0;
    if (buyQtyMode === '1') {
      const cost = getSingleCost(u, owned);
      return { qty: 1, cost, affordable: state.money >= cost };
    }
    if (buyQtyMode === '5') {
      let total = 0;
      for (let i = 0; i < 5; i++) total += getSingleCost(u, owned + i);
      return { qty: 5, cost: total, affordable: state.money >= total };
    }
    // MAX affordable (up to 100 per click)
    let total = 0;
    let qty = 0;
    while (qty < 100) {
      const next = getSingleCost(u, owned + qty);
      if (total + next > state.money) break;
      total += next;
      qty++;
    }
    if (qty === 0) {
      const first = getSingleCost(u, owned);
      return { qty: 1, cost: first, affordable: false };
    }
    return { qty, cost: total, affordable: true };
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
      if (c > 0) s += u.stim + Math.min(3, c - 1) * 0.35;
    }
    return Math.min(100, Math.round(s));
  }

  function getRebirthMult() {
    return 1 + state.rebirths * 0.75;
  }

  // Tight, balanced global synergy multipliers (no more 11x runaway snowball!)
  function getSynergyMult() {
    let m = 1;
    if ((state.owned['six-seven'] || 0) > 0) m *= 1.15;
    if ((state.owned['knee-surgery'] || 0) > 0) m *= 1.15;
    if ((state.owned['gigachad'] || 0) > 0) m *= 1.15;
    if ((state.owned['verity'] || 0) > 0) m *= 1.35;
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
    if (!state.unlockedShop && state.totalMoney < 15) return 0;
    const u = getUnlockedCount();
    if (u >= 28 || state.forceAllWidgets) return 5;
    if (u >= 15) return 4;
    if (u >= 7) return 3;
    if (u >= 2) return 2;
    return 1;
  }

  function getRebirthCost() {
    return Math.floor(2.5e7 * Math.pow(25, state.rebirths));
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
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, hw: r.width * 0.5 };
  }

  function addMoney(amount) {
    state.money += amount;
    state.totalMoney += amount;
    if (!state.unlockedShop && state.totalMoney >= 15) {
      state.unlockedShop = true;
      showToast('Shop unlocked! Buy Tung Tung Tung Sahur to begin the rot.');
      renderShop();
    }
  }

  function handleMainClick(clientX, clientY) {
    SFX.unlock();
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
    const q = getBulkQuote(u);
    if (!q.affordable || q.qty <= 0) return;

    state.money -= q.cost;
    state.owned[u.id] = (state.owned[u.id] || 0) + q.qty;
    SFX.buy(u.sfx);

    const extra = u.id === 'tung-tung'
      ? ` (Bat Speed: ${WIDGETS.getTungSwingRate ? (0.72 * Math.pow(state.owned['tung-tung'], 0.58)).toFixed(1) : '1.0'}/s!)`
      : '';
    showToast(`${u.name} ×${state.owned[u.id]}: “${u.quote}”${extra}`);

    const c = getButtonCenter();
    WIDGETS.spawnParticle(c.x, c.y - 24, u.color, u.quote);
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
    updateUI();
    syncLeaderboard(false);
  }

  // Prevent iOS/browser double-tap zoom or selection jump on rapid clicking
  document.addEventListener('dblclick', (e) => {
    if (e.target && e.target.closest && e.target.closest('button, canvas, .meme-sticker')) {
      e.preventDefault();
    }
  }, { passive: false });

  // ==================== RENDER SHOP & UI ====================
  function renderShop() {
    const list = document.getElementById('shop-list');
    if (!list) return;
    const prevScroll = list.scrollTop;
    list.innerHTML = '';

    const visible = UPGRADES.filter((u) => {
      if (activeShopCat === 'all') return true;
      return u.cat === activeShopCat;
    });

    for (const u of visible) {
      const count = state.owned[u.id] || 0;
      const q = getBulkQuote(u);
      const card = document.createElement('div');
      card.className = 'upg-item' + (count > 0 ? ' is-owned' : '') + (q.affordable ? '' : ' is-locked');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.dataset.id = u.id;
      card.style.setProperty('--u-col', u.color);
      const statParts = [];
      if (u.bps) statParts.push(`+${fmt(u.bps)}/s`);
      if (u.clickAdd) statParts.push(`+${fmt(u.clickAdd)}/click`);
      if (u.widget) statParts.push('LIVE WIDGET');
      card.innerHTML = `
        <div class="upg-thumb"><img src="${u.img}" alt="${u.name}" loading="lazy" /></div>
        <div class="upg-info">
          <div class="upg-name-row">
            <span class="upg-name">#${u.num} ${u.name}</span>
            <span class="upg-count" ${count > 0 ? '' : 'hidden'}>×${count}</span>
          </div>
          <div class="upg-desc">${u.desc}</div>
          <div class="upg-stats">${statParts.join(' · ')}</div>
        </div>
        <div class="upg-cost-col">
          <div class="upg-cost">${fmt(q.cost)}</div>
          <div class="upg-action-row">
            <span class="upg-qty-tag" ${q.qty > 1 ? '' : 'hidden'}>+${q.qty}</span>
            <button type="button" class="upg-sfx-btn" title="Play ${u.name} sound effect" aria-label="Play ${u.name} sound">🔊</button>
          </div>
        </div>
      `;
      const sfxBtn = card.querySelector('.upg-sfx-btn');
      sfxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        SFX.unlock();
        SFX.playUpgrade(u.id);
        sfxBtn.classList.add('is-playing');
        setTimeout(() => sfxBtn.classList.remove('is-playing'), 260);
      });
      card.addEventListener('click', () => buyUpgrade(u.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          buyUpgrade(u.id);
        }
      });
      list.appendChild(card);
    }
    list.scrollTop = prevScroll;
  }

  function updateShopAffordability() {
    const cards = document.querySelectorAll('.upg-item');
    cards.forEach((card) => {
      const u = UPGRADES.find((x) => x.id === card.dataset.id);
      if (!u) return;
      const count = state.owned[u.id] || 0;
      const q = getBulkQuote(u);
      card.classList.toggle('is-locked', !q.affordable);
      card.classList.toggle('is-owned', count > 0);
      const cntEl = card.querySelector('.upg-count');
      if (cntEl) {
        cntEl.hidden = count <= 0;
        if (count > 0) cntEl.textContent = `×${count}`;
      }
      const costEl = card.querySelector('.upg-cost');
      if (costEl) costEl.textContent = fmt(q.cost);
      const qtyEl = card.querySelector('.upg-qty-tag');
      if (qtyEl) {
        qtyEl.hidden = q.qty <= 1;
        if (q.qty > 1) qtyEl.textContent = `+${q.qty}`;
      }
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
      `${fmt(bps)}/sec · ${fmt(clickP)}/click${state.rebirths ? ` · ${getRebirthMult().toFixed(2)}× Rebirth` : ''}`;

    const btnLabels = ['Click me', 'Click for Brainrot', 'FARM BRAINROT', 'MAX DOPAMINE 🔥', 'OVERSTIMULATE ⚡', 'PEAK BRAINROT 💀'];
    rotBtn.textContent = btnLabels[tier] || 'Click me';

    document.getElementById('stim-pct').textContent = `${stim}%`;
    document.getElementById('stim-fill').style.width = `${stim}%`;
    document.getElementById('shop-progress').textContent = `${unlocked}/50`;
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
    showToast(`🌀 REBIRTH #${state.rebirths}! Permanent ${getRebirthMult().toFixed(2)}× Multiplier!`);
    WIDGETS.syncFromState(state.owned, false);
    saveState();
    renderShop();
    updateUI();
    syncLeaderboard(true);
  }

  // ==================== LIVE LEADERBOARD MODAL ====================
  async function syncLeaderboard(force = false) {
    if (!force && Date.now() - lastLbSync < 20000) return;
    if (state.totalMoney < 15 && !force) return;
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
      SFX.bruh();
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

  // ==================== RANDOM CHAOS EVENTS ====================
  let chaosTimer = 18;
  function tickChaosEvents(dt) {
    chaosTimer -= dt;
    if (chaosTimer > 0) return;
    chaosTimer = 16 + Math.random() * 14;
    const c = getButtonCenter();

    if ((state.owned['costco-guys'] || 0) > 0 && Math.random() < 0.36) {
      SFX.boom();
      triggerQuake();
      showToast('🍪 COSTCO GUYS AWARD FIVE BIG BOOMS!! (+4s bonus)');
      addMoney(Math.max(getClickPower() * 6, getBps() * 4));
      WIDGETS.spawnParticle(c.x, c.y - 30, '#f59e0b', 'FIVE BIG BOOMS!!');
    } else if ((state.owned['caseoh'] || 0) > 0 && Math.random() < 0.36) {
      SFX.metalPipe();
      triggerQuake();
      showToast('🧱 CaseOh: "WHO SAID 1x1 LEGO PIECE?! YEP YOU\'RE BANNED!!"');
      WIDGETS.spawnParticle(c.x, c.y - 30, '#ea580c', 'EARTHQUAKE!!');
    } else if ((state.owned['chicken-jockey'] || 0) > 0 && Math.random() < 0.36) {
      SFX.chickenJockey();
      showToast('🐔 CHICKEN JOCKEY!! POPCORN EXPLOSION!!');
      WIDGETS.spawnParticle(c.x, c.y, '#fef08a', null, 24);
    }
  }

  // ==================== DOM EVENT WIRING ====================
  rotBtn.addEventListener('click', (e) => handleMainClick(e.clientX, e.clientY));

  document.querySelectorAll('.shop-cat[data-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.shop-cat[data-cat]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      activeShopCat = b.dataset.cat;
      renderShop();
    });
  });

  document.querySelectorAll('.qty-btn[data-qty]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.qty-btn[data-qty]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      buyQtyMode = b.dataset.qty;
      renderShop();
    });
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
  document.getElementById('lb-close-btn').addEventListener('click', () => {
    document.getElementById('lb-modal').hidden = true;
  });

  document.getElementById('lb-save-btn').addEventListener('click', async () => {
    const val = (document.getElementById('lb-name-input').value || '').trim().slice(0, 16);
    if (val) state.playerName = val;
    saveState();
    document.getElementById('lb-status').textContent = 'Uploading score…';
    await syncLeaderboard(true);
    const rows = await LB.refresh(true);
    document.getElementById('lb-status').textContent = `Synced! · ${rows.length} players live`;
    renderLeaderboardRows(LB.getSorted(activeLbSort));
  });

  document.querySelectorAll('[data-lb-sort]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-lb-sort]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      activeLbSort = b.dataset.lbSort;
      renderLeaderboardRows(LB.getSorted(activeLbSort));
    });
  });

  // Admin Gate & Panel buttons
  document.getElementById('admin-gate-close').addEventListener('click', () => {
    document.getElementById('admin-gate-modal').hidden = true;
  });
  document.getElementById('admin-pass-submit').addEventListener('click', checkAdminPass);
  document.getElementById('admin-pass-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkAdminPass();
  });
  document.getElementById('admin-close-btn').addEventListener('click', () => {
    document.getElementById('admin-modal').hidden = true;
  });

  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.hidden = true;
    });
  });

  document.querySelectorAll('[data-admin-cash]').forEach((b) => {
    b.addEventListener('click', () => {
      state.unlockedShop = true;
      addMoney(Number(b.dataset.adminCash));
      SFX.buy('coin');
      saveState();
      renderShop();
      updateUI();
    });
  });

  document.getElementById('admin-unlock-all').addEventListener('click', () => {
    state.unlockedShop = true;
    for (const u of UPGRADES) state.owned[u.id] = Math.max(1, state.owned[u.id] || 0);
    state.owned['tung-tung'] = Math.max(15, state.owned['tung-tung'] || 0);
    WIDGETS.syncFromState(state.owned, true);
    SFX.jackpot();
    triggerQuake();
    saveState();
    renderShop();
    updateUI();
    showToast('👑 ADMIN: ALL 50 REAL MEMES & 11 WIDGETS UNLOCKED!');
  });

  document.getElementById('admin-tung-boost').addEventListener('click', () => {
    state.unlockedShop = true;
    state.owned['tung-tung'] = (state.owned['tung-tung'] || 0) + 15;
    WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
    SFX.tungChant();
    saveState();
    renderShop();
    updateUI();
    showToast(`🪵 Tung Tung Tung Sahur now ×${state.owned['tung-tung']} (${WIDGETS.getTungSwingRate().toFixed(1)} swings/sec!)`);
  });

  document.getElementById('admin-speed-bark').addEventListener('click', () => {
    state.unlockedShop = true;
    state.owned['ishowspeed'] = Math.max(1, state.owned['ishowspeed'] || 0);
    WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
    SFX.speedBark();
    saveState();
    renderShop();
    updateUI();
    showToast('🐶 IShowSpeed: ARF ARF WOOF!! SEWEY!!');
  });

  document.getElementById('admin-max-widgets').addEventListener('click', () => {
    state.unlockedShop = true;
    state.forceAllWidgets = !state.forceAllWidgets;
    WIDGETS.syncFromState(state.owned, state.forceAllWidgets);
    saveState();
    updateUI();
    showToast(state.forceAllWidgets ? '📺 ALL 11 STIMULATION WIDGETS ON!' : '📺 Widgets synced to owned upgrades.');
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
      }, i * 240);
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
      setTimeout(() => rotBtn.classList.remove('is-hit'), 75);
      const c = getButtonCenter();
      WIDGETS.spawnParticle(c.x + (Math.random() - 0.5) * 60, c.y - 26, col, label);
    },
    onBonusMoney(label, multSec) {
      const bonus = Math.max(getClickPower() * 4, getBps() * multSec);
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
