/* ==========================================================================
   BRAINROT CLICKER — Live 60fps Helpers Canvas & Stimulation Widgets
   ========================================================================== */

(() => {
  const SHORTS = window.BRAINROT_SHORTS || [];
  const CHAT_LINES = window.BRAINROT_CHAT || [];
  const HEADLINES = window.BRAINROT_HEADLINES || [];

  let stageCanvas, sctx;
  let particles = [];
  let floatingTexts = [];
  let activeHelpers = new Set();
  let helperCounts = {};
  let activeWidgets = new Set();
  let onBonusMoney = () => {};
  let onButtonHitVisual = () => {};
  let getButtonCenter = () => ({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 });

  // Dynamic widget states
  let soapState = { sliceX: 0, cubes: [] };
  let subwayState = { lane: 1, targetLane: 1, trains: [], coins: [], t: 0 };
  let sandState = { knifeY: 0, crumbs: [] };
  let pressState = { y: 0, dir: 1, itemIdx: 0, squish: 0, items: ['🍉', '📱', '🧀', '🪵', '🚽', '🍪', '🍌', '👑'] };
  let dvdState = { x: 80, y: 110, vx: 2.3, vy: 1.9, hue: 190 };
  let shortsIdx = 0;
  let shortsTimer = 0;
  let chatTimer = 0;
  let johnPorkTimer = 18;
  let johnPorkOpen = false;

  // Special animated helper timers
  let tungSwing = 0;
  let tungCooldown = 0.8;
  let speedAngle = 0;
  let speedFlip = 0;
  let speedCooldown = 2.6;
  let sharkX = -60;
  let sharkDir = 1;
  let crocX = -80;
  let crocBombs = [];
  let ballerinaA = 0;
  let ninjaSlash = 0;
  let ninjaTimer = 3.2;

  function spawnParticle(x, y, col, text = null, count = 1) {
    if (text) {
      floatingTexts.push({ x, y, vy: -1.6 - Math.random() * 1.1, vx: (Math.random() - 0.5) * 1.2, text, col, life: 1 });
      return;
    }
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 5.5;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.2,
        size: 3 + Math.random() * 4,
        col,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
      });
    }
  }

  // ---- Draw Tung Tung Tung Sahur (wooden log with huge eyes + swinging baseball bat!) ----
  function drawTungTung(ctx, bx, by, t) {
    const x = bx - 124;
    const y = by + 6 + Math.sin(t * 5) * 3;
    ctx.save();
    ctx.translate(x, y);
    // Tiny legs
    ctx.strokeStyle = '#5c3317';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 22); ctx.lineTo(-9, 34);
    ctx.moveTo(7, 22); ctx.lineTo(9, 34);
    ctx.stroke();
    // Wooden log torso
    const grad = ctx.createLinearGradient(-16, -24, 16, 24);
    grad.addColorStop(0, '#c98a4b');
    grad.addColorStop(0.5, '#9e622b');
    grad.addColorStop(1, '#6f3f16');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#3b1f09';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-15, -24, 30, 48, 10);
    ctx.fill();
    ctx.stroke();
    // Bark rings
    ctx.strokeStyle = 'rgba(59,31,9,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -15); ctx.lineTo(-9, 14);
    ctx.moveTo(8, -10); ctx.lineTo(8, 18);
    ctx.stroke();
    // Huge unblinking Sahur eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-6, -8, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(6, -8, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.beginPath(); ctx.arc(-4.5, -8, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7.5, -8, 2.7, 0, Math.PI * 2); ctx.fill();
    // Determined mouth
    ctx.strokeStyle = '#2b1405';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 4, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    // Swinging wooden baseball bat hitting toward the button!
    ctx.save();
    ctx.translate(12, 2);
    const swingAngle = -0.85 + Math.sin(tungSwing * Math.PI) * 1.45;
    ctx.rotate(swingAngle);
    ctx.fillStyle = '#d9a05b';
    ctx.strokeStyle = '#4a260b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(38, -7);
    ctx.lineTo(40, 5);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ---- Draw IShowSpeed (bouncing lightning figure doing backflips!) ----
  function drawSpeed(ctx, bx, by, t) {
    const x = bx + 124;
    const jumpY = speedFlip > 0 ? -Math.sin(speedFlip * Math.PI) * 46 : Math.abs(Math.sin(t * 7.5)) * -10;
    const y = by + 4 + jumpY;
    ctx.save();
    ctx.translate(x, y);
    if (speedFlip > 0) ctx.rotate(speedFlip * Math.PI * 2);
    // Red jersey #7
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-14, -4, 28, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 14);
    // Head + hype expression
    ctx.fillStyle = '#6b3f24';
    ctx.beginPath(); ctx.arc(0, -14, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Hair locs
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(0, -19, 12, Math.PI, Math.PI * 2); ctx.fill();
    // Wide hype eyes & screaming mouth
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-4.5, -14, 3, 0, Math.PI * 2); ctx.arc(4.5, -14, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-4.5, -14, 1.4, 0, Math.PI * 2); ctx.arc(4.5, -14, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.beginPath(); ctx.ellipse(0, -7.5, 4.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---- Draw Tralalero Tralala (blue shark in fresh sneakers!) ----
  function drawShark(ctx, W, H, t) {
    const y = Math.min(H - 58, getButtonCenter().y + 132);
    ctx.save();
    ctx.translate(sharkX, y);
    ctx.scale(sharkDir, 1);
    const step = Math.sin(t * 14) * 5;
    // 3 Sneaker legs
    [[-14, step], [0, -step], [14, step * 0.7]].forEach(([lx, off]) => {
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx, 18 + off * 0.4); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(lx - 5, 16 + off * 0.4, 13, 6, 3); ctx.fill(); ctx.stroke();
    });
    // Blue shark body
    ctx.fillStyle = '#2563eb';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Dorsal fin
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(3, -24); ctx.lineTo(10, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tail
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-36, -10); ctx.lineTo(-33, 0); ctx.lineTo(-36, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Eye & grin
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(14, -3, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(15, -3, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---- Draw Bombardiro Crocodilo (crocodile bomber plane flying overhead!) ----
  function drawCroc(ctx, W, by, t) {
    const y = Math.max(72, by - 142) + Math.sin(t * 3) * 6;
    ctx.save();
    ctx.translate(crocX, y);
    // Bomber wings
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-12, -22, 16, 44, 4); ctx.fill(); ctx.stroke();
    // Green croc fuselage
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.roundRect(-26, -10, 56, 20, 9); ctx.fill(); ctx.stroke();
    // Croc teeth & eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(18, -5, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(19, -5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(10 + i * 4.5, 4, 2.5, 3.5);
    }
    // Spinning propeller
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    const ph = Math.sin(t * 35) * 14;
    ctx.beginPath(); ctx.moveTo(31, -ph); ctx.lineTo(31, ph); ctx.stroke();
    ctx.restore();
  }

  // ---- Draw Orbiting Brainrot Meme Ring (shows EVERY unlocked upgrade visually!) ----
  function drawOrbitRing(ctx, bx, by, t) {
    const others = (window.BRAINROT_UPGRADES || []).filter(
      (u) => (helperCounts[u.id] || 0) > 0 && !['tung', 'speed', 'shark', 'croc'].includes(u.helper)
    );
    if (!others.length) return;
    const maxShow = Math.min(others.length, 28);
    const radiusX = Math.min(window.innerWidth * 0.42, 240);
    const radiusY = Math.min(window.innerHeight * 0.25, 165);
    for (let i = 0; i < maxShow; i++) {
      const u = others[i];
      const ring = i < 14 ? 0 : 1;
      const perRing = ring === 0 ? Math.min(maxShow, 14) : maxShow - 14;
      const idxInRing = ring === 0 ? i : i - 14;
      const dir = ring === 0 ? 1 : -1;
      const ang = (idxInRing / Math.max(1, perRing)) * Math.PI * 2 + t * (0.34 - ring * 0.12) * dir;
      const rx = radiusX * (ring === 0 ? 0.78 : 1.06);
      const ry = radiusY * (ring === 0 ? 0.80 : 1.08);
      const x = bx + Math.cos(ang) * rx;
      const y = by + Math.sin(ang) * ry;
      ctx.save();
      ctx.translate(x, y);
      // Crisp colored meme badge
      ctx.fillStyle = u.color + '28';
      ctx.strokeStyle = u.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(u.icon, 0, 1);
      ctx.restore();
    }
  }

  // ==================== INDIVIDUAL LIVE STIMULATION WIDGET RENDERERS ====================
  function tickSoapWidget(dt) {
    const cv = document.getElementById('cv-soap');
    if (!cv || cv.offsetParent === null) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.fillStyle = '#fff5f9';
    c.fillRect(0, 0, W, H);

    // Soap bar grid (pastel layered soap!)
    const cols = ['#f9a8d4', '#a5f3fc', '#fde68a', '#c4b5fd', '#86efac'];
    const barX = 18, barY = 26, barW = W - 36, barH = 44;
    soapState.sliceX += dt * 42;
    if (soapState.sliceX > barW) {
      soapState.sliceX = 0;
    }
    const remainingW = Math.max(0, barW - soapState.sliceX);
    for (let s = 0; s < 4; s++) {
      c.fillStyle = cols[s % cols.length];
      c.fillRect(barX + soapState.sliceX, barY + s * 11, remainingW, 11);
    }
    c.strokeStyle = 'rgba(0,0,0,0.16)';
    c.strokeRect(barX + soapState.sliceX, barY, remainingW, barH);

    // Spawn falling soap cubes at knife edge
    if (Math.random() < 0.35 && remainingW > 4) {
      soapState.cubes.push({
        x: barX + soapState.sliceX,
        y: barY + Math.random() * barH,
        vx: -1.4 - Math.random() * 1.6,
        vy: -1.2 - Math.random() * 1.4,
        col: cols[Math.floor(Math.random() * cols.length)],
        sz: 6 + Math.random() * 4,
        life: 1,
      });
    }

    // Shiny knife blade
    const kx = barX + soapState.sliceX;
    c.fillStyle = '#cbd5e1';
    c.strokeStyle = '#475569';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(kx, 14); c.lineTo(kx + 8, 14); c.lineTo(kx + 3, barY + barH + 6); c.lineTo(kx - 2, barY + barH + 6);
    c.closePath(); c.fill(); c.stroke();

    // Update falling cubes
    for (let i = soapState.cubes.length - 1; i >= 0; i--) {
      const cb = soapState.cubes[i];
      cb.x += cb.vx;
      cb.y += cb.vy;
      cb.vy += 0.18;
      cb.life -= 0.025;
      if (cb.life <= 0 || cb.y > H + 10) { soapState.cubes.splice(i, 1); continue; }
      c.globalAlpha = cb.life;
      c.fillStyle = cb.col;
      c.fillRect(cb.x, cb.y, cb.sz, cb.sz);
      c.strokeStyle = 'rgba(0,0,0,0.2)';
      c.strokeRect(cb.x, cb.y, cb.sz, cb.sz);
      c.globalAlpha = 1;
    }
  }

  function tickMukbangWidget(t) {
    const cv = document.getElementById('cv-mukbang');
    if (!cv || cv.offsetParent === null) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.fillStyle = '#26100e';
    c.fillRect(0, 0, W, H);
    // Warm ring-light glow
    const g = c.createRadialGradient(W * 0.5, H * 0.55, 8, W * 0.5, H * 0.55, 85);
    g.addColorStop(0, 'rgba(251,146,60,0.35)');
    g.addColorStop(1, 'transparent');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    // Big spicy ramen bowl
    c.fillStyle = '#18181b';
    c.beginPath(); c.arc(W * 0.5, H * 0.72, 50, 0, Math.PI); c.fill();
    c.fillStyle = '#dc2626';
    c.beginPath(); c.ellipse(W * 0.5, H * 0.72, 50, 15, 0, 0, Math.PI * 2); ctxStrokeFill(c, '#fb923c', 2);

    // Lifted spicy noodles bobbing with chopsticks
    const lift = 18 + Math.sin(t * 4.5) * 14;
    c.strokeStyle = '#fde047';
    c.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(W * 0.5 + i * 5, H * 0.72);
      c.quadraticCurveTo(W * 0.5 + i * 7 + Math.sin(t * 9 + i) * 3, H * 0.52 - lift * 0.5, W * 0.5 + i * 4, H * 0.42 - lift);
      c.stroke();
    }
    // Chopsticks
    c.strokeStyle = '#f5d0a9';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(W * 0.38, H * 0.41 - lift); c.lineTo(W * 0.88, H * 0.22 - lift * 0.7);
    c.moveTo(W * 0.39, H * 0.45 - lift); c.lineTo(W * 0.88, H * 0.30 - lift * 0.7);
    c.stroke();

    // Comic SLURP / CRUNCH bubbles
    const words = ['SLURP!!', 'CRUNCH!', '2X SPICY🔥', '10/10!'];
    const wi = Math.floor(t * 1.4) % words.length;
    c.fillStyle = '#fde047';
    c.font = '900 11px Outfit, sans-serif';
    c.textAlign = 'left';
    c.fillText(words[wi], 10, 18 + Math.sin(t * 6) * 2);
  }

  function ctxStrokeFill(c, stroke, lw) {
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }

  function tickSubwayWidget(dt, t) {
    const cv = document.getElementById('cv-subway');
    if (!cv || cv.offsetParent === null) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    // Perspective 3-lane track
    c.fillStyle = '#1e293b';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#334155';
    c.beginPath();
    c.moveTo(W * 0.32, 0); c.lineTo(W * 0.68, 0);
    c.lineTo(W * 0.96, H); c.lineTo(W * 0.04, H);
    c.closePath(); c.fill();

    // Moving rail ties
    c.strokeStyle = 'rgba(255,255,255,0.22)';
    c.lineWidth = 2;
    const tieOff = (t * 95) % 24;
    for (let y = tieOff; y < H; y += 24) {
      const u = y / H;
      const lx = W * (0.32 - u * 0.28);
      const rx = W * (0.68 + u * 0.28);
      c.beginPath(); c.moveTo(lx, y); c.lineTo(rx, y); c.stroke();
    }

    // Spawn trains & gold coins
    subwayState.t += dt;
    if (subwayState.t > 0.72) {
      subwayState.t = 0;
      const trLane = Math.floor(Math.random() * 3);
      subwayState.trains.push({ lane: trLane, z: 0, col: ['#ef4444', '#3b82f6', '#eab308'][trLane] });
      const coinLane = (trLane + 1) % 3;
      subwayState.coins.push({ lane: coinLane, z: 0 });
      // Auto-dodge runner to safe coin lane!
      subwayState.targetLane = coinLane;
    }

    subwayState.lane += (subwayState.targetLane - subwayState.lane) * Math.min(1, dt * 10);

    // Draw trains
    for (let i = subwayState.trains.length - 1; i >= 0; i--) {
      const tr = subwayState.trains[i];
      tr.z += dt * 0.85;
      if (tr.z > 1.2) { subwayState.trains.splice(i, 1); continue; }
      const u = tr.z * tr.z;
      const laneX = W * 0.5 + (tr.lane - 1) * (20 + u * 44);
      const y = u * H;
      const tw = 14 + u * 30;
      const th = 16 + u * 34;
      c.fillStyle = tr.col;
      c.fillRect(laneX - tw / 2, y - th, tw, th);
      c.fillStyle = '#fde047';
      c.fillRect(laneX - tw * 0.35, y - th * 0.8, tw * 0.7, th * 0.25);
    }

    // Draw coins
    for (let i = subwayState.coins.length - 1; i >= 0; i--) {
      const cn = subwayState.coins[i];
      cn.z += dt * 0.9;
      if (cn.z > 1.05) { subwayState.coins.splice(i, 1); continue; }
      const u = cn.z * cn.z;
      const laneX = W * 0.5 + (cn.lane - 1) * (20 + u * 44);
      const y = u * H;
      c.fillStyle = '#facc15';
      c.beginPath(); c.arc(laneX, y, 3 + u * 4, 0, Math.PI * 2); c.fill();
    }

    // Runner avatar at bottom
    const rx = W * 0.5 + (subwayState.lane - 1) * 52;
    const bob = Math.abs(Math.sin(t * 14)) * 5;
    c.fillStyle = '#22c55e';
    c.beginPath(); c.roundRect(rx - 9, H - 28 - bob, 18, 20, 5); c.fill();
    c.fillStyle = '#ef4444';
    c.beginPath(); c.arc(rx, H - 32 - bob, 7, 0, Math.PI * 2); c.fill();
  }

  function tickSandWidget(dt) {
    const cv = document.getElementById('cv-sand');
    if (!cv || cv.offsetParent === null) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.fillStyle = '#181226';
    c.fillRect(0, 0, W, H);
    const cols = ['#ef4444', '#f97316', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];
    sandState.knifeY = (sandState.knifeY + dt * 36) % (H - 16);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cols[i];
      c.fillRect(20, 14 + i * 11, W - 40, 11);
    }
    // Glowing hot wire slicing through rainbow sand
    const ky = 14 + sandState.knifeY;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(10, ky); c.lineTo(W - 10, ky); c.stroke();
    if (Math.random() < 0.45) {
      sandState.crumbs.push({
        x: 24 + Math.random() * (W - 48),
        y: ky,
        vy: 0.6 + Math.random() * 1.4,
        col: cols[Math.floor((sandState.knifeY / 66) * 6) % 6],
        life: 1,
      });
    }
    for (let i = sandState.crumbs.length - 1; i >= 0; i--) {
      const cr = sandState.crumbs[i];
      cr.y += cr.vy;
      cr.life -= 0.03;
      if (cr.life <= 0) { sandState.crumbs.splice(i, 1); continue; }
      c.globalAlpha = cr.life;
      c.fillStyle = cr.col;
      c.fillRect(cr.x, cr.y, 4, 4);
      c.globalAlpha = 1;
    }
  }

  function tickPressWidget(dt) {
    const cv = document.getElementById('cv-press');
    if (!cv || cv.offsetParent === null) return;
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.fillStyle = '#18181b';
    c.fillRect(0, 0, W, H);
    pressState.y += pressState.dir * dt * 44;
    if (pressState.y >= H - 34) {
      pressState.dir = -1;
      pressState.squish = 1;
    } else if (pressState.y <= 14) {
      pressState.dir = 1;
      pressState.squish = 0;
      pressState.itemIdx = (pressState.itemIdx + 1) % pressState.items.length;
    }
    // Anvil table
    c.fillStyle = '#52525b';
    c.fillRect(14, H - 16, W - 28, 14);
    // Item being squished!
    const sy = pressState.y > H - 54 ? Math.max(0.18, 1 - (pressState.y - (H - 54)) / 24) : 1;
    c.save();
    c.translate(W * 0.5, H - 22);
    c.scale(1 + (1 - sy) * 0.9, sy);
    c.font = '26px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'bottom';
    c.fillText(pressState.items[pressState.itemIdx], 0, 4);
    c.restore();
    // Steel Hydraulic Piston
    c.fillStyle = '#94a3b8';
    c.fillRect(W * 0.5 - 12, 0, 24, pressState.y);
    c.fillStyle = '#e2e8f0';
    c.fillRect(W * 0.5 - 32, pressState.y - 10, 64, 14);
  }

  function renderShortsCard() {
    const box = document.getElementById('shorts-content');
    if (!box || !SHORTS.length) return;
    const item = SHORTS[shortsIdx % SHORTS.length];
    box.style.background = item.bg;
    box.innerHTML = `
      <div class="short-emoji">${item.emoji}</div>
      <div class="short-meta">
        <div class="short-user">${item.user}</div>
        <div class="short-title">${item.title}</div>
      </div>
      <div class="short-rail">
        <span>❤️<small>${item.likes}</small></span>
        <span>💬<small>67K</small></span>
      </div>
    `;
  }

  function pushChatLine() {
    const feed = document.getElementById('wchat-feed');
    if (!feed || !CHAT_LINES.length) return;
    const [u, msg] = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)];
    const cols = ['#f472b6', '#38bdf8', '#4ade80', '#facc15', '#fb923c', '#c084fc'];
    const row = document.createElement('div');
    row.className = 'wchat-row';
    row.innerHTML = `<b style="color:${cols[Math.floor(Math.random() * cols.length)]}">${u}:</b> <span></span>`;
    row.querySelector('span').textContent = msg;
    feed.appendChild(row);
    while (feed.children.length > 18) feed.removeChild(feed.firstChild);
    feed.scrollTop = feed.scrollHeight;
  }

  function triggerJohnPork() {
    if (johnPorkOpen) return;
    const el = document.getElementById('john-pork-call');
    if (!el) return;
    johnPorkOpen = true;
    el.hidden = false;
    window.RotAudio.ringtone();
  }

  function updateDvd(dt) {
    const el = document.getElementById('dvd-floater');
    if (!el || el.hidden) return;
    const maxW = window.innerWidth - 78;
    const maxH = window.innerHeight - 40;
    dvdState.x += dvdState.vx * dt * 60;
    dvdState.y += dvdState.vy * dt * 60;
    let hitX = false, hitY = false;
    if (dvdState.x <= 4) { dvdState.x = 4; dvdState.vx = Math.abs(dvdState.vx); hitX = true; }
    if (dvdState.x >= maxW) { dvdState.x = maxW; dvdState.vx = -Math.abs(dvdState.vx); hitX = true; }
    if (dvdState.y <= 54) { dvdState.y = 54; dvdState.vy = Math.abs(dvdState.vy); hitY = true; }
    if (dvdState.y >= maxH) { dvdState.y = maxH; dvdState.vy = -Math.abs(dvdState.vy); hitY = true; }
    if (hitX || hitY) {
      dvdState.hue = (dvdState.hue + 67) % 360;
      el.style.color = `hsl(${dvdState.hue}, 95%, 60%)`;
      el.style.borderColor = `hsl(${dvdState.hue}, 95%, 60%)`;
    }
    if (hitX && hitY) {
      // LEGENDARY CORNER HIT!!
      onBonusMoney('DVD CORNER HIT!! 10x', 10);
      window.RotAudio.jackpot();
      spawnParticle(dvdState.x + 36, dvdState.y + 18, '#facc15', 'DVD CORNER 10x!!');
    }
    el.style.transform = `translate3d(${dvdState.x.toFixed(1)}px, ${dvdState.y.toFixed(1)}px, 0)`;
  }

  function syncWidgetDOM() {
    ['soap', 'mukbang', 'subway', 'shorts', 'sand', 'press', 'chat'].forEach((id) => {
      const el = document.getElementById(`widget-${id}`);
      if (el) el.hidden = !activeWidgets.has(id);
    });
    const dock = document.getElementById('stim-dock');
    if (dock) {
      const hasDockWidget = ['soap', 'mukbang', 'subway', 'shorts', 'sand', 'press', 'chat'].some((id) => activeWidgets.has(id));
      dock.hidden = !hasDockWidget;
    }
    const dvd = document.getElementById('dvd-floater');
    if (dvd) dvd.hidden = !activeWidgets.has('dvd');
    const ticker = document.getElementById('rot-ticker');
    if (ticker) ticker.hidden = !activeWidgets.has('ticker');
  }

  function init(opts) {
    stageCanvas = document.getElementById('stage-canvas');
    sctx = stageCanvas.getContext('2d');
    onBonusMoney = opts.onBonusMoney || onBonusMoney;
    onButtonHitVisual = opts.onButtonHitVisual || onButtonHitVisual;
    getButtonCenter = opts.getButtonCenter || getButtonCenter;

    const resize = () => {
      stageCanvas.width = window.innerWidth;
      stageCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Populate news ticker text
    const track = document.getElementById('rot-ticker-track');
    if (track && HEADLINES.length) {
      const joined = HEADLINES.join('   ●   ');
      track.textContent = `${joined}   ●   ${joined}`;
    }

    // Wire Mini Shorts navigation
    const prevS = document.getElementById('shorts-prev');
    const nextS = document.getElementById('shorts-next');
    if (prevS) prevS.addEventListener('click', () => { shortsIdx = (shortsIdx - 1 + SHORTS.length) % SHORTS.length; renderShortsCard(); });
    if (nextS) nextS.addEventListener('click', () => { shortsIdx = (shortsIdx + 1) % SHORTS.length; renderShortsCard(); onBonusMoney('Short Scrolled!', 1.5); });
    renderShortsCard();

    // Wire Subway Surfers click bonus
    const subCv = document.getElementById('cv-subway');
    if (subCv) subCv.addEventListener('click', () => {
      onBonusMoney('Subway Coin!', 2);
      window.RotAudio.crunch();
    });

    // Wire John Pork Answer / Decline
    const jpAns = document.getElementById('jp-answer');
    const jpDec = document.getElementById('jp-decline');
    const jpBox = document.getElementById('john-pork-call');
    if (jpAns) jpAns.addEventListener('click', () => {
      johnPorkOpen = false;
      jpBox.hidden = true;
      window.RotAudio.jackpot();
      onBonusMoney('John Pork Bonus! 🐷', 15);
    });
    if (jpDec) jpDec.addEventListener('click', () => {
      johnPorkOpen = false;
      jpBox.hidden = true;
      window.RotAudio.bonk();
      onBonusMoney('Tim Cheese Approves 🧀', 5);
    });

    // Main 60fps animation loop
    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const W = stageCanvas.width;
      const H = stageCanvas.height;
      sctx.clearRect(0, 0, W, H);

      const { x: bx, y: by } = getButtonCenter();

      // Orbit ring of all unlocked brainrots
      drawOrbitRing(sctx, bx, by, t);

      // Tung Tung Tung Sahur whacking the button!
      if (activeHelpers.has('tung')) {
        tungCooldown -= dt;
        if (tungCooldown <= 0) {
          tungSwing = 0.01;
          tungCooldown = Math.max(0.45, 1.3 - Math.min(0.75, (helperCounts['tung-tung'] || 1) * 0.06));
          onButtonHitVisual('TUNG!', '#d97706');
          window.RotAudio.bonk();
        }
        if (tungSwing > 0) {
          tungSwing += dt * 4.2;
          if (tungSwing >= 1) tungSwing = 0;
        }
        drawTungTung(sctx, bx, by, t);
      }

      // IShowSpeed barking & backflipping!
      if (activeHelpers.has('speed')) {
        speedCooldown -= dt;
        if (speedCooldown <= 0) {
          speedFlip = 0.01;
          speedCooldown = 2.6 + Math.random() * 1.4;
          onButtonHitVisual('SEWEY!! ⚡', '#ef4444');
        }
        if (speedFlip > 0) {
          speedFlip += dt * 2.1;
          if (speedFlip >= 1) speedFlip = 0;
        }
        drawSpeed(sctx, bx, by, t);
      }

      // Tralalero Tralala running in sneakers!
      if (activeHelpers.has('shark')) {
        sharkX += sharkDir * dt * 115;
        if (sharkX > W - 40) sharkDir = -1;
        if (sharkX < 40) sharkDir = 1;
        drawShark(sctx, W, H, t);
      }

      // Bombardiro Crocodilo flying across sky!
      if (activeHelpers.has('croc')) {
        crocX += dt * 105;
        if (crocX > W + 90) crocX = -90;
        drawCroc(sctx, W, by, t);
      }

      // Cappuccino Assassino slash streak!
      if (activeHelpers.has('ninja')) {
        ninjaTimer -= dt;
        if (ninjaTimer <= 0) {
          ninjaTimer = 3.5;
          ninjaSlash = 1;
          onButtonHitVisual('CRIT SLASH! ⚔️', '#38bdf8');
        }
        if (ninjaSlash > 0) {
          ninjaSlash -= dt * 3;
          sctx.save();
          sctx.globalAlpha = Math.max(0, ninjaSlash);
          sctx.strokeStyle = '#38bdf8';
          sctx.lineWidth = 4;
          sctx.beginPath();
          sctx.moveTo(bx - 75, by - 55); sctx.lineTo(bx + 75, by + 55);
          sctx.moveTo(bx + 75, by - 55); sctx.lineTo(bx - 75, by + 55);
          sctx.stroke();
          sctx.restore();
        }
      }

      // Particles & floating texts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        sctx.globalAlpha = p.life;
        sctx.fillStyle = p.col;
        sctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      sctx.globalAlpha = 1;
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.x += ft.vx; ft.y += ft.vy; ft.life -= 0.022;
        if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
        sctx.save();
        sctx.globalAlpha = Math.min(1, ft.life * 1.4);
        sctx.font = '800 15px Outfit, sans-serif';
        sctx.textAlign = 'center';
        sctx.strokeStyle = 'rgba(0,0,0,0.65)';
        sctx.lineWidth = 3;
        sctx.strokeText(ft.text, ft.x, ft.y);
        sctx.fillStyle = ft.col;
        sctx.fillText(ft.text, ft.x, ft.y);
        sctx.restore();
      }

      // Tick active live widgets
      if (activeWidgets.has('soap')) tickSoapWidget(dt);
      if (activeWidgets.has('mukbang')) tickMukbangWidget(t);
      if (activeWidgets.has('subway')) tickSubwayWidget(dt, t);
      if (activeWidgets.has('sand')) tickSandWidget(dt);
      if (activeWidgets.has('press')) tickPressWidget(dt);
      if (activeWidgets.has('dvd')) updateDvd(dt);
      if (activeWidgets.has('shorts')) {
        shortsTimer += dt;
        if (shortsTimer > 4.2) {
          shortsTimer = 0;
          shortsIdx = (shortsIdx + 1) % SHORTS.length;
          renderShortsCard();
        }
      }
      if (activeWidgets.has('chat')) {
        chatTimer += dt;
        if (chatTimer > 0.75) {
          chatTimer = 0;
          pushChatLine();
        }
      }
      if (activeWidgets.has('johnpork') && !johnPorkOpen) {
        johnPorkTimer -= dt;
        if (johnPorkTimer <= 0) {
          johnPorkTimer = 26 + Math.random() * 14;
          triggerJohnPork();
        }
      }

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  window.RotWidgets = {
    init,
    spawnParticle,
    triggerJohnPork,
    syncFromState(ownedMap, forceAllWidgets = false) {
      helperCounts = ownedMap || {};
      activeHelpers.clear();
      activeWidgets.clear();
      for (const u of (window.BRAINROT_UPGRADES || [])) {
        if ((helperCounts[u.id] || 0) > 0) {
          if (u.helper) activeHelpers.add(u.helper);
          if (u.widget) activeWidgets.add(u.widget);
        }
      }
      if (forceAllWidgets) {
        ['soap', 'mukbang', 'subway', 'shorts', 'sand', 'press', 'chat', 'dvd', 'ticker', 'johnpork'].forEach((w) => activeWidgets.add(w));
      }
      syncWidgetDOM();
    },
  };
})();
