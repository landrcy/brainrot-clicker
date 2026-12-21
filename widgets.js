/* ==========================================================================
   BRAINROT CLICKER — High-Detail Helpers, Real Meme Wall & 11 Live Widgets
   - Zero floating eyeball circles! Replaced with Real Meme Sticker Wall!
   - Tung Tung Tung Sahur's bat accelerates dynamically based on owned count!
   - IShowSpeed actually barks using real audio + backflips!
   - 11 live high-detail stimulation widgets (Soap, Mukbang, Subway, Reels,
     Minecraft Parkour, Kinetic Sand, GTA 5 Mega Ramp, 1000T Press,
     Rug Cleaning, Live W Chat, Interactive Meme Soundboard + DVD + News + JP)!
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
  let pressState = { y: 0, dir: 1, itemIdx: 0, squish: 0, items: ['watermelon', 'nokia', 'slime', 'duck'] };
  let mcState = { t: 0, jump: 0, streak: 1, blocks: [] };
  let gtaState = { t: 0, carX: 0, boost: 0, mph: 185, sparks: [] };
  let rugState = { progress: 0, pass: 0, bubbles: [] };
  let dvdState = { x: 80, y: 110, vx: 2.3, vy: 1.9, hue: 190 };
  let shortsIdx = 0;
  let shortsTimer = 0;
  let chatTimer = 0;
  let hypePct = 42;
  let johnPorkTimer = 22;
  let johnPorkOpen = false;
  let lastWallHash = '';

  // Special animated helper timers
  let tungPhase = 0;       // continuous phase 0..1 per bat swing (accelerates with owned count!)
  let tungImpactFlash = 0;
  let speedFlip = 0;
  let speedBarkBubble = 0;
  let speedCooldown = 3.2;
  let sharkX = -70;
  let sharkDir = 1;
  let crocX = -90;
  let crocBombs = [];

  function spawnParticle(x, y, col, text = null, count = 1) {
    if (text) {
      floatingTexts.push({ x, y, vy: -1.7 - Math.random() * 1.1, vx: (Math.random() - 0.5) * 1.2, text, col, life: 1 });
      return;
    }
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 5.8;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.3,
        size: 3 + Math.random() * 4,
        col,
        life: 1,
        decay: 0.022 + Math.random() * 0.02,
      });
    }
  }

  // ---- Tung Tung Tung Sahur Swing Rate (Accelerates smoothly with count!) ----
  function getTungSwingRate() {
    const count = Math.max(1, helperCounts['tung-tung'] || 1);
    return Math.min(12, 0.72 * Math.pow(count, 0.58));
  }

  // ---- High-Accuracy Detailed Eye Helper ----
  function drawDetailedEye(ctx, x, y, r, lookX = 0.25, lookY = 0, irisCol = '#5a3214', browTilt = 0) {
    // Upper eyelid shadow & sclera
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle upper sclera shading
    ctx.fillStyle = 'rgba(15,23,42,0.12)';
    ctx.beginPath();
    ctx.arc(x, y - r * 0.28, r * 0.9, Math.PI, Math.PI * 2);
    ctx.fill();

    // Iris with ring
    const ix = x + lookX * r * 0.36;
    const iy = y + lookY * r * 0.36;
    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(ix, iy, r * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pupil
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ix, iy, r * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Dual glossy specular catchlights (realistic eye sparkle!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ix - r * 0.16, iy - r * 0.18, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + r * 0.15, iy + r * 0.14, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyebrow
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y - r * 1.18 - browTilt);
    ctx.quadraticCurveTo(x, y - r * 1.48, x + r * 0.9, y - r * 1.18 + browTilt);
    ctx.stroke();
    ctx.restore();
  }

  // ---- Draw High-Detail Tung Tung Tung Sahur (Accelerating Bat + Accurate Eyes!) ----
  function drawTungTung(ctx, bx, by, btnHw, t) {
    const count = helperCounts['tung-tung'] || 1;
    const rate = getTungSwingRate();
    const narrow = window.innerWidth < 480;
    const x = narrow ? Math.max(30, bx - btnHw + 10) : Math.max(34, bx - btnHw - 36);
    const bounce = Math.sin(t * (4 + Math.min(12, rate * 1.6))) * 3;
    const y = (narrow ? by - 68 : by + 2) + bounce;

    ctx.save();
    ctx.translate(x, y);

    // Hyper overdrive fiery aura when count >= 15!
    if (count >= 15) {
      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 44);
      aura.addColorStop(0, 'rgba(251, 146, 60, 0.45)');
      aura.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shadow on ground
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 38, 17, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Detailed legs & little wooden feet
    ctx.strokeStyle = '#6d3b15';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 23); ctx.lineTo(-9, 36);
    ctx.moveTo(7, 23); ctx.lineTo(9, 36);
    ctx.stroke();
    ctx.fillStyle = '#8b4f1d';
    ctx.beginPath();
    ctx.ellipse(-10, 36.5, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(10, 36.5, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted 3D cylindrical wooden log torso
    const grad = ctx.createLinearGradient(-18, -28, 18, 24);
    grad.addColorStop(0, '#dba166');
    grad.addColorStop(0.35, '#b9783c');
    grad.addColorStop(0.75, '#8c5120');
    grad.addColorStop(1, '#5a2f0f');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#331906';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-17, -27, 34, 52, 11);
    ctx.fill();
    ctx.stroke();

    // Top stump rim bevel & wood growth rings
    ctx.fillStyle = '#e5b884';
    ctx.beginPath();
    ctx.ellipse(0, -24.5, 13.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(74,38,11,0.45)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Vertical wood grain streaks + knot
    ctx.strokeStyle = 'rgba(51,25,6,0.34)';
    ctx.beginPath();
    ctx.moveTo(-11, -18); ctx.quadraticCurveTo(-12, 0, -10, 18);
    ctx.moveTo(11, -16); ctx.quadraticCurveTo(13, 2, 10, 19);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-10, 12, 2.2, 4, 0.15, 0, Math.PI * 2);
    ctx.stroke();

    // Signature eerie accurate human eyes looking straight toward the button!
    drawDetailedEye(ctx, -6.5, -9, 6.2, 0.35, 0.05, '#4e2a0f', -1.2);
    drawDetailedEye(ctx, 6.5, -9, 6.2, 0.35, 0.05, '#4e2a0f', 1.2);

    // Subtle nose bridge & deadpan determined mouth
    ctx.strokeStyle = 'rgba(51,25,6,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(1.5, 0); ctx.lineTo(-1, 1);
    ctx.stroke();
    ctx.strokeStyle = '#291304';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 7);
    ctx.quadraticCurveTo(0, 10.5, 6.5, 6.5);
    ctx.stroke();

    // Left resting arm
    ctx.strokeStyle = '#7d4418';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, 2); ctx.quadraticCurveTo(-22, 10, -17, 17);
    ctx.stroke();

    // Swinging baseball bat (with motion-blur trail as speed rises!)
    const swingCurve = Math.sin(tungPhase * Math.PI);
    const swingAngle = -1.08 + swingCurve * 1.62;

    if (rate >= 2.2) {
      // High-speed translucent motion blur arcs!
      for (let g = 1; g <= 3; g++) {
        ctx.save();
        ctx.translate(14, 3);
        ctx.rotate(swingAngle - g * 0.24);
        ctx.fillStyle = count >= 15 ? `rgba(251, 146, 60, ${0.22 - g * 0.05})` : `rgba(229, 178, 122, ${0.2 - g * 0.05})`;
        ctx.beginPath();
        ctx.moveTo(0, -3); ctx.lineTo(42, -7.5); ctx.lineTo(44, 5.5); ctx.lineTo(0, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(14, 3);
    ctx.rotate(swingAngle);
    // Bat body with wood gradient
    const bg = ctx.createLinearGradient(0, -7, 42, 6);
    bg.addColorStop(0, '#e8c18b');
    bg.addColorStop(0.65, '#cfa062');
    bg.addColorStop(1, '#a96d2d');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#3b1e08';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, -2.8);
    ctx.lineTo(40, -7.2);
    ctx.quadraticCurveTo(45, -1, 40, 5.4);
    ctx.lineTo(0, 2.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Black taped grip handle
    ctx.fillStyle = '#18181b';
    ctx.fillRect(1, -2.5, 11, 5);
    // Fiery tip streak when count >= 20
    if (count >= 20) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(28, -5.5); ctx.lineTo(42, -6);
      ctx.stroke();
    }
    ctx.restore();

    // Live bat speed readout pill below Tung Tung!
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const label = `x${count} · ${rate.toFixed(1)}/s`;
    const lw = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(15, 14, 24, 0.82)';
    ctx.strokeStyle = count >= 15 ? '#fb923c' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-lw / 2, 42, lw, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = count >= 15 ? '#fde047' : '#f8fafc';
    ctx.fillText(label, 0, 53);

    ctx.restore();
  }

  // ---- Draw High-Detail IShowSpeed (Expressive Eyes + Real Barking Bubble!) ----
  function drawSpeed(ctx, bx, by, btnHw, t) {
    const narrow = window.innerWidth < 480;
    const x = narrow ? Math.min(window.innerWidth - 30, bx + btnHw - 10) : Math.min(window.innerWidth - 34, bx + btnHw + 36);
    const jumpY = speedFlip > 0 ? -Math.sin(speedFlip * Math.PI) * 52 : Math.abs(Math.sin(t * 7.8)) * -10;
    const y = (narrow ? by - 66 : by + 2) + jumpY;

    ctx.save();
    ctx.translate(x, y);

    // Bark speech bubble above head when barking!
    if (speedBarkBubble > 0) {
      ctx.save();
      ctx.translate(0, -48 - (1 - speedBarkBubble) * 6);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 22, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 10.5px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARF! WOOF!!', 0, -2);
      ctx.restore();
    }

    if (speedFlip > 0) ctx.rotate(speedFlip * Math.PI * 2);

    // Athletic shorts & legs
    ctx.strokeStyle = '#6b3c22';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 22); ctx.lineTo(-8, 34);
    ctx.moveTo(6, 22); ctx.lineTo(8, 34);
    ctx.stroke();

    // Red Portugal #7 jersey + green collar trim + gold chain
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-15, -4, 30, 27, 6);
    ctx.fill();
    ctx.stroke();
    // Green accent stripe
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-14, 15, 28, 4);
    // Gold chain
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -2, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 12px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 14);

    // Head with realistic shading
    const hg = ctx.createRadialGradient(-3, -18, 2, 0, -16, 15);
    hg.addColorStop(0, '#854d2b');
    hg.addColorStop(1, '#542c15');
    ctx.fillStyle = hg;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -16, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Distinct locs hairstyle
    ctx.fillStyle = '#111111';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 3.8, -26 + Math.abs(i) * 1.1, 3.3, 5.2, i * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wide expressive barking eyes with iris + specular glints!
    const barkOpen = speedBarkBubble > 0 || speedFlip > 0;
    drawDetailedEye(ctx, -5, -16.5, barkOpen ? 4.3 : 3.7, -0.2, 0, '#2e1a0c', barkOpen ? 1.5 : 0.4);
    drawDetailedEye(ctx, 5, -16.5, barkOpen ? 4.3 : 3.7, -0.2, 0, '#2e1a0c', barkOpen ? -1.5 : -0.4);

    // Screaming / barking open mouth with teeth & tongue!
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -8, barkOpen ? 6.2 : 4.5, barkOpen ? 4.5 : 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Upper teeth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -11.5, 8, 2.2);

    ctx.restore();
  }

  // ---- Draw High-Detail Tralalero Tralala (Shark in Blue Nike Sneakers!) ----
  function drawShark(ctx, W, H, t) {
    const y = Math.min(H - 58, getButtonCenter().y + 132);
    ctx.save();
    ctx.translate(sharkX, y);
    ctx.scale(sharkDir, 1);
    const step = Math.sin(t * 15) * 6;

    // 3 Detailed Nike Sneaker Legs
    [[-16, step], [0, -step], [15, step * 0.75]].forEach(([lx, off]) => {
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx, 18 + off * 0.45); ctx.stroke();
      // White/Blue Nike sneaker + red sole + swoosh
      const sy = 16 + off * 0.45;
      ctx.fillStyle = '#2563eb';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(lx - 6, sy, 15, 7, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 5.5, sy + 5, 14, 2.2); // rubber sole
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(lx - 2, sy + 3.2); ctx.quadraticCurveTo(lx + 2, sy + 5.2, lx + 7, sy + 2); ctx.stroke(); // swoosh!
    });

    // Detailed shark body with shaded blue top + white belly
    const sg = ctx.createLinearGradient(0, -14, 0, 12);
    sg.addColorStop(0, '#3b82f6');
    sg.addColorStop(0.6, '#1d4ed8');
    sg.addColorStop(0.65, '#e2e8f0');
    sg.addColorStop(1, '#ffffff');
    ctx.fillStyle = sg;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 29, 13, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Dorsal fin & tail
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.moveTo(-6, -11); ctx.quadraticCurveTo(0, -28, 10, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-40, -12); ctx.lineTo(-35, 0); ctx.lineTo(-40, 12); ctx.closePath(); ctx.fill(); ctx.stroke();

    // 3 Gill slits
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.3;
    for (let g = 0; g < 3; g++) {
      ctx.beginPath(); ctx.moveTo(2 - g * 3.5, -4); ctx.lineTo(1 - g * 3.5, 4); ctx.stroke();
    }

    // Accurate dark shark eye with specular glint + sharp teeth grin!
    drawDetailedEye(ctx, 16, -3.5, 3.6, 0.35, 0, '#0f172a', 0.8);
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath(); ctx.ellipse(18, 5, 8, 3.2, -0.1, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(11 + k * 3.5, 4.5);
      ctx.lineTo(12.7 + k * 3.5, 8.2);
      ctx.lineTo(14.5 + k * 3.5, 4.5);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- Draw High-Detail Bombardiro Crocodilo (Slit Reptile Eye + Bomber!) ----
  function drawCroc(ctx, W, by, t) {
    const y = Math.max(76, by - 140) + Math.sin(t * 3) * 6;
    ctx.save();
    ctx.translate(crocX, y);

    // Riveted steel bomber wings
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-12, -25, 18, 50, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(-3, -17, 3.5, 0, Math.PI * 2); ctx.arc(-3, 17, 3.5, 0, Math.PI * 2); ctx.fill();

    // Armored green crocodile fuselage
    const cg = ctx.createLinearGradient(0, -12, 0, 12);
    cg.addColorStop(0, '#22c55e');
    cg.addColorStop(1, '#14532d');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.roundRect(-28, -11, 60, 22, 9); ctx.fill(); ctx.stroke();

    // Reptilian scales along ridge
    ctx.fillStyle = '#15803d';
    for (let s = -22; s <= 4; s += 7) {
      ctx.beginPath(); ctx.moveTo(s, -11); ctx.lineTo(s + 3.5, -16); ctx.lineTo(s + 7, -11); ctx.fill();
    }

    // Accurate glowing amber slit-pupil reptile eye!
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(19, -5.5, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#09090b';
    ctx.beginPath(); ctx.ellipse(20, -5.5, 1.1, 3.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(18.5, -7, 1, 0, Math.PI * 2); ctx.fill();

    // Interlocking croc teeth
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(9 + i * 4.2, 4);
      ctx.lineTo(11 + i * 4.2, 9);
      ctx.lineTo(13 + i * 4.2, 4);
      ctx.fill();
    }

    // Spinning blurred propeller
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    const ph = 5 + Math.abs(Math.sin(t * 42)) * 13;
    ctx.beginPath(); ctx.moveTo(34, -ph); ctx.lineTo(34, ph); ctx.stroke();
    ctx.restore();
  }

  // ---- REAL MEME STICKER COLLAGE WALL (Replaces Floating Eyeball Circles!) ----
  function renderMemeWall() {
    const wall = document.getElementById('meme-wall');
    if (!wall) return;
    const unlocked = (window.BRAINROT_UPGRADES || []).filter((u) => (helperCounts[u.id] || 0) > 0);
    const idHash = unlocked.map((u) => u.id).join(',');

    if (!unlocked.length) {
      lastWallHash = '';
      wall.hidden = true;
      wall.innerHTML = '';
      return;
    }
    wall.hidden = false;

    if (idHash === lastWallHash) {
      // Update counts in place with zero DOM teardown or scroll shift!
      wall.querySelectorAll('.meme-sticker').forEach((el) => {
        const cnt = helperCounts[el.dataset.memeId] || 1;
        let badge = el.querySelector('.meme-sticker-cnt');
        if (cnt > 1) {
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'meme-sticker-cnt';
            el.appendChild(badge);
          }
          badge.textContent = `×${cnt}`;
        }
      });
      return;
    }
    lastWallHash = idHash;

    // Show up to 18 real meme photo stickers cleanly tiled in a compact meme strip!
    const show = unlocked.slice(-18).reverse();
    wall.innerHTML = show.map((u, idx) => {
      const tilt = ((idx * 7) % 7) - 3;
      const cnt = helperCounts[u.id] || 1;
      return `
        <button type="button" class="meme-sticker" data-meme-id="${u.id}" data-sfx="${u.sfx || ''}" style="--tilt:${tilt}deg;--col:${u.color};" title="${u.name} (Click for sound!)">
          <img src="${u.img}" alt="${u.name}" loading="lazy" />
          <span class="meme-sticker-cap">${u.name.split(' ')[0].toUpperCase()}</span>
          ${cnt > 1 ? `<span class="meme-sticker-cnt">×${cnt}</span>` : ''}
        </button>`;
    }).join('');
  }

  // ==================== 11 HIGH-DETAIL LIVE STIMULATION WIDGETS ====================

  // 1. 3D Isometric ASMR Soap Cutting
  function renderSoap(dt) {
    if (!activeWidgets.has('soap')) return;
    const cv = document.getElementById('cv-soap');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    soapState.sliceX += dt * 44;
    if (soapState.sliceX > W - 56) {
      soapState.sliceX = 0;
      soapState.cubes = [];
    }

    ctx.fillStyle = '#fff5f8';
    ctx.fillRect(0, 0, W, H);
    // Wooden cutting board surface
    ctx.fillStyle = '#f3d5b5';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, H - 22); ctx.lineTo(W, H - 22); ctx.stroke();

    const startX = 24 + soapState.sliceX;
    const barW = Math.max(8, W - 24 - startX);
    const layers = ['#f9a8d4', '#93c5fd', '#86efac', '#fde047', '#d8b4fe'];

    // 3D top bevel face of soap bar
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.moveTo(startX, 24);
    ctx.lineTo(startX + 10, 15);
    ctx.lineTo(startX + barW + 10, 15);
    ctx.lineTo(startX + barW, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.stroke();

    // Front rainbow scored soap layers
    layers.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(startX, 24 + idx * 14, barW, 14);
    });
    // Crosshatch grid score lines on soap!
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let gx = startX + 12; gx < startX + barW; gx += 12) {
      ctx.beginPath(); ctx.moveTo(gx, 24); ctx.lineTo(gx, 94); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.strokeRect(startX, 24, barW, 70);

    // Spawn curling crunchy pastel soap cubes
    if (Math.random() < dt * 15) {
      soapState.cubes.push({
        x: startX - 2,
        y: 26 + Math.floor(Math.random() * 5) * 14,
        vx: -1.6 - Math.random() * 2.4,
        vy: -1.4 - Math.random() * 1.8,
        rot: Math.random() * 3,
        vr: (Math.random() - 0.5) * 0.25,
        col: layers[Math.floor(Math.random() * layers.length)],
        life: 1,
      });
    }

    // Glossy metallic craft blade
    ctx.save();
    ctx.translate(startX - 1, 14);
    const kg = ctx.createLinearGradient(-4, 0, 6, 0);
    kg.addColorStop(0, '#cbd5e1');
    kg.addColorStop(0.5, '#f8fafc');
    kg.addColorStop(1, '#64748b');
    ctx.fillStyle = kg;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0); ctx.lineTo(5, 0); ctx.lineTo(2, 84); ctx.lineTo(-4, 80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    for (let i = soapState.cubes.length - 1; i >= 0; i--) {
      const c = soapState.cubes[i];
      c.x += c.vx; c.y += c.vy; c.vy += 0.16; c.rot += c.vr; c.life -= dt * 0.9;
      if (c.y > H - 18) { c.y = H - 18; c.vy *= -0.35; c.vx *= 0.8; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.col;
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
      if (c.life <= 0) soapState.cubes.splice(i, 1);
    }
  }

  // 2. High-Detail 2x Spicy Buldak Mukbang
  function renderMukbang(t) {
    if (!activeWidgets.has('mukbang')) return;
    const cv = document.getElementById('cv-mukbang');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#2a0808');
    bg.addColorStop(1, '#140404');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Rising translucent steam wisps
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    for (let s = 0; s < 4; s++) {
      const sx = W * (0.28 + s * 0.15);
      ctx.beginPath();
      for (let sy = H - 45; sy > 12; sy -= 6) {
        const ox = Math.sin(t * 3.5 + s * 1.7 + sy * 0.12) * 5;
        if (sy === H - 45) ctx.moveTo(sx + ox, sy); else ctx.lineTo(sx + ox, sy);
      }
      ctx.stroke();
    }

    // Glossy ceramic black & red ramen bowl
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(W * 0.5, H - 14, 54, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Fiery red spicy broth + soft-boiled egg + scallions
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H - 30, 50, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft-boiled egg half
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.ellipse(W * 0.34, H - 29, 10, 6.5, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.ellipse(W * 0.34, H - 29, 5, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
    // Scallions & chili flakes
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(W * 0.62, H - 32, 5, 3);
    ctx.fillRect(W * 0.57, H - 26, 4, 2.5);

    // Lifting wavy spicy noodles
    const lift = Math.sin(t * 3.4) * 18 + 20;
    const topY = H - 56 - lift;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.8;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 4.5, H - 28);
      ctx.bezierCurveTo(
        W * 0.5 + i * 4.5 - 4, topY + 26,
        W * 0.5 + i * 4.5 + 4, topY + 12,
        W * 0.5 + i * 3.8, topY
      );
      ctx.stroke();
    }

    // Wooden chopsticks gripping the noodles
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 24, topY + 3); ctx.lineTo(W - 8, topY - 12);
    ctx.moveTo(W * 0.5 - 24, topY - 4); ctx.lineTo(W - 8, topY - 22);
    ctx.stroke();

    // Animated ASMR text pop
    const words = ['SLURP!!', '2X SPICY!', 'CRUNCH!', '10/10!'];
    const word = words[Math.floor(t * 1.4) % words.length];
    ctx.fillStyle = '#fde047';
    ctx.font = '900 12px Outfit, sans-serif';
    ctx.fillText(word, 10, 20 + Math.sin(t * 9) * 2);
  }

  // 3. High-Detail Subway Surfers 3-Lane Split-Screen
  function renderSubway(dt) {
    if (!activeWidgets.has('subway')) return;
    const cv = document.getElementById('cv-subway');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    subwayState.t += dt;

    // Sky & horizon
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0c4a6e');
    sky.addColorStop(0.28, '#334155');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 3D perspective rail bed
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(W * 0.34, 6); ctx.lineTo(W * 0.66, 6);
    ctx.lineTo(W * 0.96, H); ctx.lineTo(W * 0.04, H);
    ctx.closePath();
    ctx.fill();

    // Moving wooden sleepers & gleaming metal rails
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const z = ((subwayState.t * 1.55 + i / 8) % 1);
      const y = 8 + Math.pow(z, 1.5) * (H - 8);
      const hw = (W * 0.16) + Math.pow(z, 1.5) * (W * 0.30);
      ctx.beginPath(); ctx.moveTo(W * 0.5 - hw, y); ctx.lineTo(W * 0.5 + hw, y); ctx.stroke();
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    [-0.33, 0.33].forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(W * (0.5 + f * 0.32), 6);
      ctx.lineTo(W * (0.5 + f * 0.92), H);
      ctx.stroke();
    });

    if (Math.random() < dt * 1.5) {
      subwayState.trains.push({ lane: Math.floor(Math.random() * 3), z: 0.04, col: Math.random() < 0.5 ? '#ef4444' : '#3b82f6' });
    }
    if (Math.random() < dt * 3.0) {
      subwayState.coins.push({ lane: Math.floor(Math.random() * 3), z: 0.04 });
    }

    const danger = subwayState.trains.find((tr) => tr.lane === subwayState.targetLane && tr.z > 0.42 && tr.z < 0.86);
    if (danger) subwayState.targetLane = (subwayState.targetLane + 1) % 3;
    subwayState.lane += (subwayState.targetLane - subwayState.lane) * Math.min(1, dt * 11);

    const laneX = (lane, z) => W * 0.5 + (lane - 1) * (20 + Math.pow(z, 1.4) * 52);

    // Detailed oncoming subway trains with glowing headlights!
    for (let i = subwayState.trains.length - 1; i >= 0; i--) {
      const tr = subwayState.trains[i];
      tr.z += dt * 0.65;
      const y = 8 + Math.pow(tr.z, 1.5) * (H - 12);
      const tw = 11 + tr.z * 32;
      const th = 9 + tr.z * 26;
      const x = laneX(tr.lane, tr.z);
      ctx.fillStyle = tr.col;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th, tw, th, 3); ctx.fill(); ctx.stroke();
      // Windshield + twin headlights
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - tw * 0.34, y - th * 0.82, tw * 0.68, th * 0.32);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x - tw * 0.25, y - th * 0.22, Math.max(1.5, tw * 0.1), 0, Math.PI * 2);
      ctx.arc(x + tw * 0.25, y - th * 0.22, Math.max(1.5, tw * 0.1), 0, Math.PI * 2);
      ctx.fill();
      if (tr.z > 1.15) subwayState.trains.splice(i, 1);
    }

    // Spinning gold coins
    for (let i = subwayState.coins.length - 1; i >= 0; i--) {
      const co = subwayState.coins[i];
      co.z += dt * 0.72;
      const y = 8 + Math.pow(co.z, 1.5) * (H - 12);
      const x = laneX(co.lane, co.z);
      const r = 2.6 + co.z * 5;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x, y, r * Math.abs(Math.cos(subwayState.t * 8)), r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (co.z > 0.76 && co.z < 0.96 && Math.abs(co.lane - subwayState.lane) < 0.45) {
        subwayState.coins.splice(i, 1);
      } else if (co.z > 1.15) {
        subwayState.coins.splice(i, 1);
      }
    }

    // Runner with red cap & glowing hoverboard!
    const px = laneX(subwayState.lane, 0.88);
    const py = H - 20 + Math.abs(Math.sin(subwayState.t * 14)) * -5;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(px, py + 11, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.roundRect(px - 7, py - 8, 14, 17, 5); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(px, py - 13, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(px, py - 15, 6, Math.PI, Math.PI * 2); ctx.fill();
  }

  // 4. Mini Reels / Shorts with REAL Meme Photos!
  function renderShortCard() {
    const box = document.getElementById('shorts-content');
    if (!box || !SHORTS.length) return;
    const s = SHORTS[shortsIdx % SHORTS.length];
    box.style.background = s.bg;
    box.innerHTML = `
      <div class="short-prog"><div class="short-prog-fill"></div></div>
      <div class="short-media"><img src="${s.img}" alt="${s.user}" /></div>
      <div class="short-meta">
        <div class="short-user">${s.user}</div>
        <div class="short-title">${s.title}</div>
      </div>
      <div class="short-rail">
        <span>❤️<small>${s.likes}</small></span>
        <span>💬<small>67K</small></span>
      </div>`;
  }

  // 5. NEW! Classic TikTok Minecraft Parkour Split-Screen!
  function renderMcParkour(dt) {
    if (!activeWidgets.has('mcparkour')) return;
    const cv = document.getElementById('cv-mcparkour');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    mcState.t += dt;

    // Sky + glowing lava horizon at bottom
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.65, '#bae6fd');
    sky.addColorStop(0.85, '#f97316');
    sky.addColorStop(1, '#dc2626');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Blocky Minecraft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const cx = (W - (mcState.t * 16) % (W + 80)) + 20;
    ctx.fillRect(cx, 12, 34, 8);
    ctx.fillRect((cx + 110) % (W + 40) - 20, 22, 28, 7);

    // Floating isometric parkour blocks scrolling right-to-left
    const speed = 64;
    const spacing = 54;
    const shift = (mcState.t * speed) % spacing;
    const baseIdx = Math.floor((mcState.t * speed) / spacing);
    const blockTypes = [
      { top: '#4ade80', side: '#854d0e' }, // Grass
      { top: '#94a3b8', side: '#475569' }, // Stone
      { top: '#facc15', side: '#ca8a04' }, // Gold
      { top: '#86efac', side: '#16a34a' }, // Slime
    ];

    for (let i = -1; i < 6; i++) {
      const idx = baseIdx + i;
      const bx = i * spacing - shift + 24;
      const by = H * 0.62 + Math.sin(idx * 1.9) * 14;
      const bt = blockTypes[Math.abs(idx) % blockTypes.length];
      // Side dirt/stone face
      ctx.fillStyle = bt.side;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.fillRect(bx, by + 6, 30, 14);
      ctx.strokeRect(bx, by + 6, 30, 14);
      // Top isometric bevel
      ctx.fillStyle = bt.top;
      ctx.fillRect(bx, by, 30, 7);
      ctx.strokeRect(bx, by, 30, 7);
    }

    // Animated blocky Steve jumping block-to-block!
    const jumpPhase = (shift / spacing);
    const curY = H * 0.62 + Math.sin((baseIdx + 1) * 1.9) * 14;
    const jumpArc = Math.sin(jumpPhase * Math.PI) * 26;
    const sx = 68;
    const sy = curY - 14 - jumpArc;
    // Legs + cyan shirt + blocky Steve head
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(sx - 5, sy + 4, 10, 10);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(sx - 6, sy - 6, 12, 11);
    ctx.fillStyle = '#d9a066';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.fillRect(sx - 5, sy - 16, 10, 10);
    ctx.strokeRect(sx - 5, sy - 16, 10, 10);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(sx - 5, sy - 16, 10, 3);

    // Jump streak HUD
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.beginPath(); ctx.roundRect(6, 6, 66, 16, 5); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`JUMPS: ${baseIdx + 12}`, 11, 17);
  }

  // 6. Hot-Knife Rainbow Kinetic Sand Slicer
  function renderSand(dt) {
    if (!activeWidgets.has('sand')) return;
    const cv = document.getElementById('cv-sand');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    sandState.knifeY += dt * 42;
    if (sandState.knifeY > H - 20) sandState.knifeY = 12;

    ctx.fillStyle = '#181424';
    ctx.fillRect(0, 0, W, H);

    const bands = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
    const bh = (H - 26) / bands.length;
    bands.forEach((col, i) => {
      const y = 13 + i * bh;
      const offset = y < sandState.knifeY ? Math.sin(i * 1.4 + sandState.knifeY * 0.08) * 3 : 0;
      ctx.fillStyle = col;
      ctx.fillRect(24 + offset, y, W - 48, bh + 0.5);
    });

    // Sand grain speckles
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let k = 0; k < 24; k++) {
      const gx = 28 + ((k * 37) % (W - 56));
      const gy = 16 + ((k * 19) % (H - 32));
      ctx.fillRect(gx, gy, 2, 2);
    }

    // Glowing hot-knife wire slicing cleanly through!
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(10, sandState.knifeY); ctx.lineTo(W - 10, sandState.knifeY); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(10, sandState.knifeY); ctx.lineTo(W - 10, sandState.knifeY); ctx.stroke();

    if (Math.random() < dt * 24) {
      sandState.crumbs.push({
        x: 26 + Math.random() * (W - 52),
        y: sandState.knifeY,
        vy: 0.9 + Math.random() * 2.2,
        col: bands[Math.floor(Math.random() * bands.length)],
        life: 1,
      });
    }
    for (let i = sandState.crumbs.length - 1; i >= 0; i--) {
      const c = sandState.crumbs[i];
      c.y += c.vy; c.life -= dt * 1.1;
      ctx.fillStyle = c.col;
      ctx.fillRect(c.x, c.y, 3.2, 3.2);
      if (c.life <= 0) sandState.crumbs.splice(i, 1);
    }
  }

  // 7. NEW! GTA 5 Rainbow Sky Mega Ramp!
  function renderGtaRamp(dt) {
    if (!activeWidgets.has('gtaramp')) return;
    const cv = document.getElementById('cv-gtaramp');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    gtaState.t += dt;

    // Sunset California sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.45, '#be185d');
    sky.addColorStop(1, '#fb923c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 3D Rainbow Mega Ramp ribbons rushing into vanishing point
    const rampCols = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
    const vx = W * 0.5, vy = 16;
    rampCols.forEach((col, i) => {
      const l0 = -0.5 + i * 0.2;
      const l1 = l0 + 0.2;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(vx + l0 * 32, vy);
      ctx.lineTo(vx + l1 * 32, vy);
      ctx.lineTo(vx + l1 * W * 0.92, H);
      ctx.lineTo(vx + l0 * W * 0.92, H);
      ctx.closePath();
      ctx.fill();
    });

    // Rushing glowing neon turbo rings
    for (let r = 0; r < 3; r++) {
      const z = ((gtaState.t * 1.4 + r / 3) % 1);
      const ry = vy + Math.pow(z, 1.8) * (H - 12);
      const rad = 10 + Math.pow(z, 1.8) * 58;
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + z * 0.7})`;
      ctx.lineWidth = 1.5 + z * 2.5;
      ctx.beginPath();
      ctx.arc(vx, ry, rad, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Sleek neon supercar blasting down center ramp
    const cx = vx + Math.sin(gtaState.t * 2.6) * 20;
    const cy = H - 22 + Math.sin(gtaState.t * 16) * 1.6;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.roundRect(cx - 20, cy - 8, 40, 14, 5); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.roundRect(cx - 17, cy - 11, 34, 9, 4); ctx.fill();
    // Glowing red taillights + twin blue nitro flames!
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 16, cy - 3, 7, 3);
    ctx.fillRect(cx + 9, cy - 3, 7, 3);
    ctx.fillStyle = '#fde047';
    const flame = 6 + Math.random() * 8;
    ctx.fillRect(cx - 8, cy + 4, 4, flame);
    ctx.fillRect(cx + 4, cy + 4, 4, flame);

    // MPH Speedometer
    const mph = 232 + Math.floor(Math.sin(gtaState.t * 5) * 18);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.roundRect(6, 6, 62, 16, 5); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`${mph} MPH`, 11, 17);
  }

  // 8. 1000T Hydraulic Press with Live PSI Gauge & Unbreakable Nokia 3310!
  function renderPress(dt) {
    if (!activeWidgets.has('press')) return;
    const cv = document.getElementById('cv-press');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    const item = pressState.items[pressState.itemIdx];
    pressState.y += dt * 44 * pressState.dir;
    const bottomLimit = item === 'nokia' ? H - 44 : H - 28;
    if (pressState.y >= bottomLimit) {
      pressState.dir = -1;
      pressState.squish = 1;
    } else if (pressState.y <= 14) {
      pressState.dir = 1;
      pressState.squish = 0;
      pressState.itemIdx = (pressState.itemIdx + 1) % pressState.items.length;
    }

    ctx.fillStyle = '#14141b';
    ctx.fillRect(0, 0, W, H);
    // Steel anvil base
    ctx.fillStyle = '#52525b';
    ctx.fillRect(14, H - 15, W - 28, 13);

    const sq = Math.max(0, Math.min(1, (pressState.y - (H - 54)) / 26));
    const sx = item === 'nokia' ? 1 : 1 + sq * 1.45;
    const sy = item === 'nokia' ? 1 : Math.max(0.18, 1 - sq * 0.8);

    // Draw high-detail crushable object
    ctx.save();
    ctx.translate(W * 0.5, H - 16);
    ctx.scale(sx, sy);
    if (item === 'watermelon') {
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.arc(0, -14, 15, 0, Math.PI * 2); ctx.fill();
      if (sq > 0.45) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.ellipse(0, -8, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (item === 'nokia') {
      // Unbreakable Nokia 3310!
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-9, -28, 18, 28, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(-6, -24, 12, 9);
    } else if (item === 'slime') {
      ctx.fillStyle = '#a855f7';
      ctx.beginPath(); ctx.arc(0, -13, 14, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(0, -12, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(9, -15, 6, 4);
    }
    ctx.restore();

    // Heavy hazard-striped hydraulic ram
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(W * 0.5 - 12, 0, 24, pressState.y);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(W * 0.5 - 32, pressState.y - 12, 64, 14);
    ctx.fillStyle = '#111111';
    for (let k = -26; k < 26; k += 12) {
      ctx.fillRect(W * 0.5 + k, pressState.y - 12, 6, 14);
    }

    // Live Tons Pressure Gauge
    const tons = Math.min(1000, Math.round(sq * 1000));
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.beginPath(); ctx.roundRect(6, 6, 68, 16, 5); ctx.fill();
    ctx.fillStyle = item === 'nokia' && sq > 0.7 ? '#ef4444' : '#facc15';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.fillText(item === 'nokia' && sq > 0.7 ? 'NOKIA WINS' : `${tons} TONS`, 10, 17);
  }

  // 9. NEW! Oddly Satisfying Rug Cleaning ASMR!
  function renderRugClean(dt) {
    if (!activeWidgets.has('rugclean')) return;
    const cv = document.getElementById('cv-rugclean');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    rugState.progress += dt * 0.24;
    if (rugState.progress >= 1.15) rugState.progress = 0;
    const cleanW = Math.min(W, rugState.progress * W);

    // Sparkling clean turquoise & gold geometric rug underneath
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    for (let x = 14; x < W; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 12); ctx.lineTo(x + 12, H * 0.5); ctx.lineTo(x, H - 12); ctx.lineTo(x - 12, H * 0.5);
      ctx.closePath();
      ctx.stroke();
    }

    // Thick muddy brown filth covering uncleaned right portion
    ctx.fillStyle = '#5c4028';
    ctx.fillRect(cleanW, 0, W - cleanW, H);
    ctx.fillStyle = '#422c1a';
    for (let m = 0; m < 18; m++) {
      const mx = cleanW + ((m * 29) % Math.max(10, W - cleanW));
      const my = (m * 23) % H;
      ctx.beginPath(); ctx.arc(mx, my, 6 + (m % 4) * 2, 0, Math.PI * 2); ctx.fill();
    }

    // Sudsy white foam strip + metallic squeegee bar gliding right!
    if (cleanW > 2 && cleanW < W - 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      for (let b = 0; b < 9; b++) {
        ctx.beginPath();
        ctx.arc(cleanW + 4 + Math.sin(b * 2.1 + rugState.progress * 20) * 3, 8 + b * 13, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.fillRect(cleanW - 3, 2, 6, H - 4);
      ctx.strokeRect(cleanW - 3, 2, 6, H - 4);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.beginPath(); ctx.roundRect(6, 6, 74, 16, 5); ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`CLEAN ${Math.min(100, Math.round(rugState.progress * 100))}%`, 10, 17);
  }

  // 10. Live W Chat with MOD/VIP/SUB Badges & Hype Train!
  function tickChat(dt) {
    if (!activeWidgets.has('chat')) return;
    chatTimer += dt;
    hypePct = (hypePct + dt * 6) % 100;
    const hFill = document.getElementById('wchat-hype-fill');
    if (hFill) hFill.style.width = `${Math.max(12, Math.round(hypePct))}%`;

    if (chatTimer < 0.72) return;
    chatTimer = 0;
    const feed = document.getElementById('wchat-feed');
    if (!feed || !CHAT_LINES.length) return;
    const [badge, user, msg] = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)];
    const colors = ['#f472b6', '#38bdf8', '#facc15', '#4ade80', '#fb923c', '#c084fc'];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const row = document.createElement('div');
    row.className = 'wchat-row';
    row.innerHTML = `<span class="wchat-badge b-${badge.toLowerCase()}">${badge}</span><strong style="color:${col}">${user}:</strong> ${msg}`;
    feed.appendChild(row);
    while (feed.children.length > 18) feed.removeChild(feed.firstChild);
    feed.scrollTop = feed.scrollHeight;
  }

  // Bouncing DVD Logo
  function tickDvd() {
    const el = document.getElementById('dvd-floater');
    if (!el) return;
    if (!activeWidgets.has('dvd')) { el.hidden = true; return; }
    el.hidden = false;
    const W = window.innerWidth, H = window.innerHeight;
    const bw = 72, bh = 34;
    dvdState.x += dvdState.vx;
    dvdState.y += dvdState.vy;
    let hitX = false, hitY = false;
    if (dvdState.x <= 4) { dvdState.x = 4; dvdState.vx = Math.abs(dvdState.vx); hitX = true; }
    else if (dvdState.x + bw >= W - 4) { dvdState.x = W - bw - 4; dvdState.vx = -Math.abs(dvdState.vx); hitX = true; }
    if (dvdState.y <= 54) { dvdState.y = 54; dvdState.vy = Math.abs(dvdState.vy); hitY = true; }
    else if (dvdState.y + bh >= H - 36) { dvdState.y = H - bh - 36; dvdState.vy = -Math.abs(dvdState.vy); hitY = true; }
    if (hitX || hitY) {
      dvdState.hue = (dvdState.hue + 67) % 360;
      el.style.borderColor = `hsl(${dvdState.hue},90%,60%)`;
      el.style.color = `hsl(${dvdState.hue},95%,72%)`;
    }
    if (hitX && hitY) {
      window.RotAudio?.jackpot();
      onBonusMoney('📀 DVD CORNER HIT!! 10× JACKPOT!', 10);
    }
    el.style.transform = `translate3d(${dvdState.x}px, ${dvdState.y}px, 0)`;
  }

  // John Pork FaceTime Call
  function triggerJohnPork() {
    const el = document.getElementById('john-pork-call');
    if (!el || johnPorkOpen) return;
    johnPorkOpen = true;
    el.hidden = false;
    window.RotAudio?.ringtone();
  }

  function closeJohnPork(accepted) {
    const el = document.getElementById('john-pork-call');
    if (el) el.hidden = true;
    johnPorkOpen = false;
    johnPorkTimer = 26 + Math.random() * 18;
    if (accepted) {
      window.RotAudio?.coin();
      onBonusMoney('🐷 Answered John Pork FaceTime!', 14);
    } else {
      window.RotAudio?.bruh();
    }
  }

  // ==================== MAIN 60FPS ANIMATION LOOP ====================
  let lastTs = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;

    if (stageCanvas && sctx) {
      const W = window.innerWidth, H = window.innerHeight;
      if (stageCanvas.width !== W || stageCanvas.height !== H) {
        stageCanvas.width = W;
        stageCanvas.height = H;
      }
      sctx.clearRect(0, 0, W, H);
      const { x: bx, y: by, hw: btnHw = 120 } = getButtonCenter();

      // 1. Tung Tung Tung Sahur — Accelerating Bat Swing based on owned count!
      if (activeHelpers.has('tung')) {
        const rate = getTungSwingRate();
        const prevPhase = tungPhase;
        tungPhase = (tungPhase + dt * rate) % 1;
        // Strike impact right at peak of bat swing (phase crosses 0.5)
        if (prevPhase < 0.5 && tungPhase >= 0.5) {
          tungImpactFlash = 1;
          const pitchRate = Math.min(1.85, 0.92 + rate * 0.09);
          window.RotAudio?.bonk(pitchRate);
          onButtonHitVisual('TUNG!', '#fb923c');
          spawnParticle(bx - btnHw + 4, by + 2, '#e5b27a', null, rate >= 4 ? 6 : 3);
        }
        tungImpactFlash = Math.max(0, tungImpactFlash - dt * 5);
        drawTungTung(sctx, bx, by, btnHw, t);
      }

      // 2. IShowSpeed — Literally Barks + Backflips!
      if (activeHelpers.has('speed')) {
        const spCount = helperCounts['ishowspeed'] || 1;
        speedCooldown -= dt * (1 + Math.min(1.5, (spCount - 1) * 0.08));
        if (speedCooldown <= 0) {
          speedCooldown = 3.2 + Math.random() * 2.2;
          speedFlip = 0.01;
          speedBarkBubble = 1;
          window.RotAudio?.speedBark();
          onButtonHitVisual('ARF! WOOF!!', '#ef4444');
        }
        if (speedFlip > 0) {
          speedFlip += dt * 2.1;
          if (speedFlip >= 1) speedFlip = 0;
        }
        speedBarkBubble = Math.max(0, speedBarkBubble - dt * 0.72);
        drawSpeed(sctx, bx, by, btnHw, t);
      }

      // 3. Tralalero Tralala
      if (activeHelpers.has('shark')) {
        sharkX += dt * 112 * sharkDir;
        if (sharkX > W + 70) sharkDir = -1;
        if (sharkX < -70) sharkDir = 1;
        drawShark(sctx, W, H, t);
      }

      // 4. Bombardiro Crocodilo
      if (activeHelpers.has('croc')) {
        crocX += dt * 96;
        if (crocX > W + 90) crocX = -90;
        if (Math.random() < dt * 0.65 && crocX > 60 && crocX < W - 60) {
          crocBombs.push({ x: crocX, y: Math.max(78, by - 134), vy: 2.3 });
        }
        drawCroc(sctx, W, by, t);
      }

      for (let i = crocBombs.length - 1; i >= 0; i--) {
        const b = crocBombs[i];
        b.y += b.vy; b.vy += 0.14;
        sctx.fillStyle = '#0f172a';
        sctx.beginPath(); sctx.ellipse(b.x, b.y, 4.5, 8, 0, 0, Math.PI * 2); sctx.fill();
        if (b.y > by + 65) {
          spawnParticle(b.x, b.y, '#fb923c', null, 7);
          crocBombs.splice(i, 1);
        }
      }

      // Particles & floating texts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life -= p.decay;
        sctx.save();
        sctx.globalAlpha = Math.max(0, p.life);
        sctx.fillStyle = p.col;
        sctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        sctx.restore();
        if (p.life <= 0) particles.splice(i, 1);
      }

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const f = floatingTexts[i];
        f.x += f.vx; f.y += f.vy; f.life -= dt * 1.15;
        sctx.save();
        sctx.globalAlpha = Math.max(0, f.life);
        sctx.font = '900 15px Outfit, sans-serif';
        sctx.textAlign = 'center';
        sctx.strokeStyle = 'rgba(0,0,0,0.6)';
        sctx.lineWidth = 3;
        sctx.strokeText(f.text, f.x, f.y);
        sctx.fillStyle = f.col;
        sctx.fillText(f.text, f.x, f.y);
        sctx.restore();
        if (f.life <= 0) floatingTexts.splice(i, 1);
      }
    }

    // Live Widgets ticks
    renderSoap(dt);
    renderMukbang(t);
    renderSubway(dt);
    renderMcParkour(dt);
    renderSand(dt);
    renderGtaRamp(dt);
    renderPress(dt);
    renderRugClean(dt);
    tickChat(dt);
    tickDvd();

    if (activeWidgets.has('shorts')) {
      shortsTimer += dt;
      if (shortsTimer >= 5.5) {
        shortsTimer = 0;
        shortsIdx = (shortsIdx + 1) % SHORTS.length;
        renderShortCard();
      }
    }

    if (activeWidgets.has('johnpork') && !johnPorkOpen) {
      johnPorkTimer -= dt;
      if (johnPorkTimer <= 0) triggerJohnPork();
    }

    requestAnimationFrame(loop);
  }

  window.RotWidgets = {
    init(opts) {
      stageCanvas = document.getElementById('stage-canvas');
      sctx = stageCanvas ? stageCanvas.getContext('2d') : null;
      if (opts?.getButtonCenter) getButtonCenter = opts.getButtonCenter;
      if (opts?.onBonusMoney) onBonusMoney = opts.onBonusMoney;
      if (opts?.onButtonHitVisual) onButtonHitVisual = opts.onButtonHitVisual;

      // Interactive Subway tap
      const cvSub = document.getElementById('cv-subway');
      if (cvSub) {
        cvSub.addEventListener('click', () => {
          subwayState.targetLane = (subwayState.targetLane + 1) % 3;
          window.RotAudio?.coin();
          onBonusMoney('🏃 Subway Coin Grab!', 2.2);
        });
      }

      // Interactive Soap & Mukbang & Rug Clean taps
      document.getElementById('cv-soap')?.addEventListener('click', () => {
        window.RotAudio?.crunch();
        onBonusMoney('🧼 ASMR Soap Slice!', 1.5);
      });
      document.getElementById('cv-mukbang')?.addEventListener('click', () => {
        window.RotAudio?.slurp();
        onBonusMoney('🍜 2x Spicy Slurp!', 1.8);
      });
      document.getElementById('cv-rugclean')?.addEventListener('click', () => {
        rugState.progress = Math.min(1, rugState.progress + 0.14);
        window.RotAudio?.slurp();
        onBonusMoney('🧼 Deep Rug Scrub!', 1.8);
      });

      // Mini Reels nav & tap
      document.getElementById('shorts-prev')?.addEventListener('click', () => {
        shortsIdx = (shortsIdx - 1 + SHORTS.length) % SHORTS.length;
        shortsTimer = 0;
        window.RotAudio?.slip();
        renderShortCard();
      });
      document.getElementById('shorts-next')?.addEventListener('click', () => {
        shortsIdx = (shortsIdx + 1) % SHORTS.length;
        shortsTimer = 0;
        window.RotAudio?.slip();
        renderShortCard();
      });
      document.getElementById('shorts-content')?.addEventListener('click', () => {
        const s = SHORTS[shortsIdx % SHORTS.length];
        if (s?.sfx) window.RotAudio?.playByName(s.sfx);
        onBonusMoney(`📱 Liked ${s?.user || 'Reel'}!`, 1.4);
      });

      // Live Meme Soundboard 8 pads!
      document.querySelectorAll('[data-sb-sfx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sfx = btn.dataset.sbSfx;
          window.RotAudio?.playByName(sfx);
          btn.classList.add('is-fired');
          setTimeout(() => btn.classList.remove('is-fired'), 180);
          if (sfx === 'speed_bark') speedBarkBubble = 1;
          onBonusMoney(`🔊 ${btn.textContent.trim()}!`, 1.2);
        });
      });

      // Real Meme Wall sticker clicks!
      document.getElementById('meme-wall')?.addEventListener('click', (e) => {
        const card = e.target.closest('.meme-sticker');
        if (!card) return;
        const sfx = card.dataset.sfx;
        window.RotAudio?.playByName(sfx || 'vine_boom');
        card.classList.add('is-popped');
        setTimeout(() => card.classList.remove('is-popped'), 220);
        onBonusMoney('🖼️ Meme Boost!', 0.9);
      });

      // John Pork FaceTime buttons
      document.getElementById('jp-answer')?.addEventListener('click', () => closeJohnPork(true));
      document.getElementById('jp-decline')?.addEventListener('click', () => closeJohnPork(false));

      // News Ticker text
      const track = document.getElementById('rot-ticker-track');
      if (track && HEADLINES.length) {
        const line = HEADLINES.join('   •   ');
        track.textContent = `${line}   •   ${line}`;
      }

      renderShortCard();
      requestAnimationFrame(loop);
    },

    syncFromState(owned, forceAll = false) {
      activeHelpers.clear();
      activeWidgets.clear();
      helperCounts = { ...owned };

      const allUpg = window.BRAINROT_UPGRADES || [];
      for (const u of allUpg) {
        const c = owned[u.id] || 0;
        if (c > 0 || forceAll) {
          if (u.helper) activeHelpers.add(u.helper);
          if (u.widget) activeWidgets.add(u.widget);
        }
      }

      const dockWidgets = ['soap', 'mukbang', 'soundboard', 'subway', 'shorts', 'mcparkour', 'sand', 'gtaramp', 'press', 'rugclean', 'chat'];
      let anyDock = false;
      dockWidgets.forEach((w) => {
        const el = document.getElementById(`widget-${w}`);
        if (el) {
          const on = activeWidgets.has(w);
          el.hidden = !on;
          if (on) anyDock = true;
        }
      });
      const dock = document.getElementById('stim-dock');
      if (dock) dock.hidden = !anyDock;

      const ticker = document.getElementById('rot-ticker');
      if (ticker) ticker.hidden = !activeWidgets.has('ticker');

      renderMemeWall();
    },

    spawnParticle,
    triggerJohnPork,
    getTungSwingRate,
  };
})();
