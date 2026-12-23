// Sophia Loren × Anita — Pega-Pega Felino!
// Main Game Engine, Real Living Room Arena, Lady on Bed & Wet Food Saucers, AI & Loop

(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // UI Elements
  const hud = document.getElementById('hud');
  const screenMenu = document.getElementById('screen-menu');
  const screenPause = document.getElementById('screen-pause');
  const screenGameover = document.getElementById('screen-gameover');
  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');

  function setTouchControlsVisible(visible) {
    touchLeft.classList.toggle('hidden', !visible);
    touchRight.classList.toggle('hidden', !visible);
  }

  const hudSophia = document.getElementById('hud-sophia');
  const hudAnita = document.getElementById('hud-anita');
  const badgeSophia = document.getElementById('badge-sophia');
  const badgeAnita = document.getElementById('badge-anita');
  const scoreSophiaEl = document.getElementById('score-sophia');
  const scoreAnitaEl = document.getElementById('score-anita');
  const dashSophiaEl = document.getElementById('dash-sophia');
  const dashAnitaEl = document.getElementById('dash-anita');
  const timerEl = document.getElementById('timer-display');
  const statusEl = document.getElementById('hud-status');

  const portraitSophiaCtx = document.getElementById('portrait-sophia').getContext('2d');
  const portraitAnitaCtx = document.getElementById('portrait-anita').getContext('2d');
  const hudAvatarSophiaCtx = document.getElementById('hud-avatar-sophia').getContext('2d');
  const hudAvatarAnitaCtx = document.getElementById('hud-avatar-anita').getContext('2d');
  const winnerPortraitCtx = document.getElementById('winner-portrait').getContext('2d');

  // Pre-rendered vintage Brazilian floral tile pattern matching the user's living room!
  let floorPattern = null;
  function buildTilePattern() {
    const size = 76;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const c = size / 2;

    // Warm terracotta/ochre ceramic base
    octx.fillStyle = '#c88d5c';
    octx.fillRect(0, 0, size, size);

    // Subtle tile inner glaze highlight
    octx.fillStyle = '#d39a69';
    octx.fillRect(2, 2, size - 4, size - 4);

    // Corner decorative swirls (dark reddish-brown)
    octx.fillStyle = '#6b3220';
    for (const [cx, cy] of [[0, 0], [size, 0], [0, size], [size, size]]) {
      octx.beginPath();
      octx.arc(cx, cy, 13, 0, Math.PI * 2);
      octx.fill();
      octx.beginPath();
      octx.arc(cx, cy, 7, 0, Math.PI * 2);
      octx.fillStyle = '#e7c594';
      octx.fill();
      octx.fillStyle = '#6b3220';
    }

    // Outer cream medallion ring
    octx.beginPath();
    octx.arc(c, c, 27, 0, Math.PI * 2);
    octx.fillStyle = '#e8c796';
    octx.fill();
    octx.lineWidth = 1.6;
    octx.strokeStyle = '#733724';
    octx.stroke();

    // 8-petal floral rosette inside medallion
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      octx.save();
      octx.translate(c, c);
      octx.rotate(a);
      octx.beginPath();
      octx.ellipse(13, 0, 10, 5.2, 0, 0, Math.PI * 2);
      octx.fillStyle = i % 2 === 0 ? '#5c281a' : '#854026';
      octx.fill();
      octx.beginPath();
      octx.ellipse(14, 0, 4.5, 2, 0, 0, Math.PI * 2);
      octx.fillStyle = '#d9a46c';
      octx.fill();
      octx.restore();
    }

    // Medallion inner star center
    octx.beginPath();
    octx.arc(c, c, 7.5, 0, Math.PI * 2);
    octx.fillStyle = '#f0d4a4';
    octx.fill();
    octx.beginPath();
    octx.arc(c, c, 3.8, 0, Math.PI * 2);
    octx.fillStyle = '#5c281a';
    octx.fill();

    // Grout lines
    octx.strokeStyle = 'rgba(92, 52, 28, 0.45)';
    octx.lineWidth = 2;
    octx.strokeRect(0, 0, size, size);

    floorPattern = ctx.createPattern(off, 'repeat');
  }
  buildTilePattern();

  // Game settings
  let selectedCat = 'sophia';
  let gameMode = '1p'; // '1p' or '2p'
  let difficulty = 'normal'; // 'easy' | 'normal' | 'hard'
  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover'

  const MATCH_DURATION = 90;
  let timeLeft = MATCH_DURATION;
  let globalTime = 0;
  let screenShake = 0;
  let tagCooldown = 0;
  let powerupSpawnTimer = 4.0;
  let winnerId = 'sophia';

  // Input state
  const keys = {};
  const touchInput = { x: 0, y: 0, dash: false };

  // Real Living Room Layout (matching the photo!)
  // Walkable Bed against the back wall
  const BED = { x: 300, y: 42, w: 355, h: 122 };

  // Solid Furniture Obstacles
  const OBSTACLES = [
    { id: 'leather_sofa', type: 'leather_sofa', x: 28, y: 112, w: 146, h: 215 },
    { id: 'plaid_chair', type: 'plaid_chair', x: 28, y: 386, w: 126, h: 162 },
    { id: 'wood_cabinet', type: 'wood_cabinet', x: 790, y: 122, w: 122, h: 214 },
  ];

  // Interactive Props in the Real Room
  const FOUNTAIN = { x: 842, y: 468, r: 28 }; // Mint-blue cat water fountain with yellow daisy!
  const CARDBOARD_BOX = { x: 380, y: 492, w: 68, h: 56 };

  // Entities
  let cats = [];
  let lady = null;
  let saucers = []; // The two wet-food saucers placed on the floor!
  let yarn = null;
  let fishToy = null; // Plush flopping fish toy!
  let powerups = [];
  let laserDot = null;
  let particles = [];
  let pawPrints = [];
  let floatingTexts = [];
  let speechBubbles = [];
  let matchStats = { tags: 0, yarnBonks: 0, wetFoodServed: 0, wetFoodEaten: 0, fishPlays: 0, treatsEaten: 0 };

  const CAT_SPECS = {
    sophia: {
      id: 'sophia',
      name: 'Sophia Loren',
      baseSpeed: 238,
      dashSpeed: 540,
      dashDuration: 0.24,
      dashCooldown: 2.35,
      grabRadius: 45,
      radius: 21,
      highMeow: false,
    },
    anita: {
      id: 'anita',
      name: 'Anita',
      baseSpeed: 258,
      dashSpeed: 515,
      dashDuration: 0.21,
      dashCooldown: 1.75,
      grabRadius: 40,
      radius: 19,
      highMeow: true,
    },
  };

  const CHASE_LINES = ['Te pego!', 'Vem cá!', 'Miauuu!', 'Não foge!', 'Quase peguei!'];
  const RUN_LINES = ['Haha, errou!', 'Vem pegar!', 'Nããão!', 'Olha o olé!', 'Zooooom!'];

  function createCat(id, x, y, isIt, isAI, controlLabel) {
    const spec = CAT_SPECS[id];
    return {
      ...spec,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: id === 'sophia' ? 0 : Math.PI,
      isIt,
      isAI,
      controlLabel,
      score: 0,
      dashActive: 0,
      dashReady: 0,
      dashDirX: 1,
      dashDirY: 0,
      stunTimer: 0,
      catnipTimer: 0,
      turboTimer: 0,
      hiddenTimer: 0,
      boxCooldown: 0,
      fountainCooldown: 0,
      fishPlayTimer: 0,
      pawTimer: 0,
      bubbleCooldown: 1.5,
      aiWanderAngle: Math.random() * Math.PI * 2,
      aiWanderTimer: 0,
    };
  }

  function createLady() {
    return {
      id: 'lady',
      bedX: 432,
      bedY: 102,
      serveX: 486,
      serveY: 244,
      x: 432,
      y: 102,
      state: 'sleeping', // 'sleeping' | 'waking' | 'walking_to_plates' | 'serving' | 'walking_back'
      stateTimer: 0,
      cooldown: 0,
      carryingFood: false,
      wokenBy: null,
    };
  }

  function resetMatch() {
    timeLeft = MATCH_DURATION;
    tagCooldown = 0.8;
    powerupSpawnTimer = 3.5;
    screenShake = 0;
    powerups = [];
    saucers = [];
    laserDot = null;
    particles = [];
    pawPrints = [];
    floatingTexts = [];
    speechBubbles = [];
    matchStats = { tags: 0, yarnBonks: 0, wetFoodServed: 0, wetFoodEaten: 0, fishPlays: 0, treatsEaten: 0 };

    lady = createLady();

    const sophiaIsIt = selectedCat !== 'sophia';
    const anitaIsIt = !sophiaIsIt;
    const sophiaAI = gameMode === '1p' && selectedCat !== 'sophia';
    const anitaAI = gameMode === '1p' && selectedCat !== 'anita';
    const sophiaLabel = gameMode === '2p' ? 'WASD' : (sophiaAI ? 'IA' : 'Você');
    const anitaLabel = gameMode === '2p' ? 'Setas' : (anitaAI ? 'IA' : 'Você');

    cats = [
      createCat('sophia', 265, 290, sophiaIsIt, sophiaAI, sophiaLabel),
      createCat('anita', 665, 410, anitaIsIt, anitaAI, anitaLabel),
    ];

    yarn = {
      x: 505,
      y: 380,
      vx: 0,
      vy: 0,
      r: 14,
      rot: 0,
      lastKickedBy: null,
      kickGrace: 0,
    };

    fishToy = {
      x: 278,
      y: 432,
      vx: 0,
      vy: 0,
      r: 17,
      angle: -0.3,
      holderId: null,
      playTimer: 0,
      cooldown: 0,
      lastHolderId: null,
      sparkleTimer: 0,
    };

    const chaser = cats.find((c) => c.isIt);
    const runner = cats.find((c) => !c.isIt);
    setStatus(`${chaser.name} está pegando! Corra, ${runner.name}!`);
    say(chaser, 'Vou te pegar! 🐾', 2.2);
    say(runner, 'Tenta a sorte! 💨', 2.2);
    updateHUD();
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function say(actor, text, duration = 1.8) {
    const id = actor.id;
    speechBubbles = speechBubbles.filter((b) => b.actorId !== id);
    speechBubbles.push({
      actorId: id,
      text,
      timer: duration,
      maxTimer: duration,
    });
  }

  function addFloatingText(x, y, text, color = '#fffbf4') {
    floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
  }

  function spawnParticles(x, y, color, count = 12, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 4.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  function triggerDash(cat, dirX, dirY) {
    if (cat.dashReady > 0 || cat.stunTimer > 0) return;
    let dx = dirX;
    let dy = dirY;
    const len = Math.hypot(dx, dy);
    if (len < 0.05) {
      dx = Math.cos(cat.angle);
      dy = Math.sin(cat.angle);
    } else {
      dx /= len;
      dy /= len;
    }
    cat.dashActive = cat.dashDuration;
    cat.dashReady = cat.dashCooldown;
    cat.dashDirX = dx;
    cat.dashDirY = dy;
    cat.angle = Math.atan2(dy, dx);
    cat.hiddenTimer = 0;
    if (cat.fishPlayTimer > 0 && fishToy && fishToy.holderId === cat.id) {
      releaseFishToy(cat, false);
    }
    GameAudio.playDash();
    spawnParticles(cat.x, cat.y + 8, '#fff2d9', 10, 110);
  }

  function releaseFishToy(cat, finishedNaturally) {
    if (!fishToy || fishToy.holderId !== cat.id) return;
    const tossAngle = cat.angle + (Math.random() - 0.5) * 0.9;
    fishToy.holderId = null;
    fishToy.lastHolderId = cat.id;
    fishToy.cooldown = 4.5;
    fishToy.playTimer = 0;
    fishToy.vx = Math.cos(tossAngle) * 240;
    fishToy.vy = Math.sin(tossAngle) * 240;
    cat.fishPlayTimer = 0;
    if (finishedNaturally) {
      cat.score += 25;
      cat.dashReady = 0;
      cat.turboTimer = 1.5;
      GameAudio.playFishSqueak();
      addFloatingText(cat.x, cat.y - 26, '+25 Peixinho Feliz! 🐟', '#5ce1e6');
      spawnParticles(fishToy.x, fishToy.y, '#ff9f43', 14, 150);
    }
  }

  function resolveCircleRect(entity, rect, bounce = false) {
    const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
    const dx = entity.x - closestX;
    const dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;
    const r = entity.radius || entity.r;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = r - dist;
      entity.x += nx * overlap;
      entity.y += ny * overlap;
      if (bounce) {
        const dot = entity.vx * nx + entity.vy * ny;
        if (dot < 0) {
          entity.vx = (entity.vx - 2 * dot * nx) * 0.82;
          entity.vy = (entity.vy - 2 * dot * ny) * 0.82;
        }
      }
    }
  }

  function keepInsideWalls(entity, bounce = false) {
    const r = entity.radius || entity.r;
    const padX = 28;
    const padTop = 44; // Back wall with mirror
    const padBot = 24;
    if (entity.x - r < padX) {
      entity.x = padX + r;
      if (bounce) entity.vx = Math.abs(entity.vx) * 0.85;
    } else if (entity.x + r > W - padX) {
      entity.x = W - padX - r;
      if (bounce) entity.vx = -Math.abs(entity.vx) * 0.85;
    }
    if (entity.y - r < padTop) {
      entity.y = padTop + r;
      if (bounce) entity.vy = Math.abs(entity.vy) * 0.85;
    } else if (entity.y + r > H - padBot) {
      entity.y = H - padBot - r;
      if (bounce) entity.vy = -Math.abs(entity.vy) * 0.85;
    }
  }

  // Update the Lady on the Bed & Wet Food Serving Routine!
  function updateLady(dt) {
    if (!lady) return;
    if (lady.cooldown > 0) lady.cooldown = Math.max(0, lady.cooldown - dt);

    if (lady.state === 'sleeping') {
      // Check if either cat climbed onto the bed on top of her!
      if (lady.cooldown <= 0) {
        for (const cat of cats) {
          const onBed =
            cat.x > BED.x + 12 &&
            cat.x < BED.x + BED.w - 12 &&
            cat.y > BED.y + 8 &&
            cat.y < BED.y + BED.h - 4;
          const nearHer = Math.hypot(cat.x - (lady.x + 18), cat.y - lady.y) < 76;
          if (onBed && nearHer) {
            lady.state = 'waking';
            lady.stateTimer = 0.72;
            lady.wokenBy = cat;
            cat.score += 15;
            GameAudio.playWakeUp();
            GameAudio.playMeow(cat.highMeow);
            const wakeLines = [
              `Ai! ${cat.name}, sai de cima! 😅`,
              `Eita, ${cat.name}! Já vou pôr sachê! 🥫`,
              `Acordei! Vamos comer, meninas!`,
            ];
            say(lady, wakeLines[Math.floor(Math.random() * wakeLines.length)], 2.2);
            say(cat, 'Miau! Quero sachê! 🥫', 1.6);
            addFloatingText(cat.x, cat.y - 24, '+15 Acordou a dona! 🛏️', '#f2b705');
            spawnParticles(lady.x + 10, lady.y, '#ffe2b8', 12, 120);
            setStatus('A dona levantou para colocar ração úmida! 🥫');
            break;
          }
        }
      }
    } else if (lady.state === 'waking') {
      lady.stateTimer -= dt;
      if (lady.stateTimer <= 0) {
        lady.state = 'walking_to_plates';
        lady.carryingFood = true;
        // Start stepping off the bed
        lady.x = 468;
        lady.y = 148;
      }
    } else if (lady.state === 'walking_to_plates') {
      const dx = lady.serveX - lady.x;
      const dy = lady.serveY - lady.y;
      const dist = Math.hypot(dx, dy);
      const speed = 115;
      if (dist < 6) {
        lady.x = lady.serveX;
        lady.y = lady.serveY;
        lady.state = 'serving';
        lady.stateTimer = 0.55;
        say(lady, 'Toma a ração úmida! 🍽️', 2.0);
      } else {
        lady.x += (dx / dist) * speed * dt;
        lady.y += (dy / dist) * speed * dt;
      }
    } else if (lady.state === 'serving') {
      lady.stateTimer -= dt;
      if (lady.stateTimer <= 0) {
        // Place TWO saucers of wet cat food side-by-side on the tiled floor!
        saucers = [
          { x: lady.serveX - 36, y: lady.serveY + 34, r: 19, full: true, fadeTimer: 0 },
          { x: lady.serveX + 36, y: lady.serveY + 34, r: 19, full: true, fadeTimer: 0 },
        ];
        matchStats.wetFoodServed++;
        GameAudio.playServeFood();
        spawnParticles(lady.serveX - 36, lady.serveY + 34, '#f6c270', 10, 100);
        spawnParticles(lady.serveX + 36, lady.serveY + 34, '#f6c270', 10, 100);
        addFloatingText(lady.serveX, lady.serveY + 10, '🍽️ Ração úmida nos 2 pires!', '#fff2d6');
        setStatus('Ração úmida servida nos 2 pires! 🥫');

        lady.carryingFood = false;
        lady.state = 'walking_back';
      }
    } else if (lady.state === 'walking_back') {
      const dx = lady.bedX - lady.x;
      const dy = lady.bedY - lady.y;
      const dist = Math.hypot(dx, dy);
      const speed = 105;
      if (dist < 8) {
        lady.x = lady.bedX;
        lady.y = lady.bedY;
        lady.state = 'sleeping';
        lady.cooldown = 12.5;
        say(lady, 'Agora vou descansar... 😴', 2.0);
      } else {
        lady.x += (dx / dist) * speed * dt;
        lady.y += (dy / dist) * speed * dt;
      }
    }

    // Fade empty saucers after being eaten
    for (let i = saucers.length - 1; i >= 0; i--) {
      if (!saucers[i].full) {
        saucers[i].fadeTimer -= dt;
        if (saucers[i].fadeTimer <= 0) saucers.splice(i, 1);
      }
    }
  }

  // Smart & expressive Cat AI
  function getAIInput(cat, other, dt) {
    const diffMul = difficulty === 'easy' ? 0.78 : difficulty === 'hard' ? 1.04 : 0.92;
    let tx = 0;
    let ty = 0;
    let wantDash = false;

    // 1) Laser dot distraction!
    if (laserDot && laserDot.ownerId !== cat.id) {
      const dx = laserDot.x - cat.x;
      const dy = laserDot.y - cat.y;
      const dist = Math.hypot(dx, dy) || 1;
      return {
        x: (dx / dist) * diffMul,
        y: (dy / dist) * diffMul,
        dash: dist < 130 && Math.random() < 0.05,
      };
    }

    // 2) Full wet-food saucers on the floor are irresistible to cats!
    let bestSaucer = null;
    let bestSDist = 290;
    for (const s of saucers) {
      if (!s.full) continue;
      const d = Math.hypot(s.x - cat.x, s.y - cat.y);
      if (d < bestSDist) {
        bestSDist = d;
        bestSaucer = s;
      }
    }

    // 3) If opponent is hiding in the box, wander confused!
    if (cat.isIt && other.hiddenTimer > 0 && !bestSaucer) {
      cat.aiWanderTimer -= dt;
      if (cat.aiWanderTimer <= 0) {
        cat.aiWanderAngle = Math.random() * Math.PI * 2;
        cat.aiWanderTimer = 0.8;
      }
      return {
        x: Math.cos(cat.aiWanderAngle) * 0.75,
        y: Math.sin(cat.aiWanderAngle) * 0.75,
        dash: false,
      };
    }

    const dxToOther = other.x - cat.x;
    const dyToOther = other.y - cat.y;
    const distToOther = Math.hypot(dxToOther, dyToOther) || 1;

    // Nearby power-ups
    let bestPowerup = null;
    let bestPDist = 220;
    for (const p of powerups) {
      const d = Math.hypot(p.x - cat.x, p.y - cat.y);
      if (d < bestPDist) {
        bestPDist = d;
        bestPowerup = p;
      }
    }

    if (bestSaucer && distToOther > 115) {
      tx = bestSaucer.x - cat.x;
      ty = bestSaucer.y - cat.y;
    } else if (
      fishToy &&
      !fishToy.holderId &&
      (fishToy.cooldown <= 0 || fishToy.lastHolderId !== cat.id) &&
      Math.hypot(fishToy.x - cat.x, fishToy.y - cat.y) < 135 &&
      distToOther > 160 &&
      !cat.isIt
    ) {
      // Playful AI gets tempted by the plush fish toy!
      tx = fishToy.x - cat.x;
      ty = fishToy.y - cat.y;
    } else if (cat.isIt) {
      if (bestPowerup && bestPDist < 120 && distToOther > 170) {
        tx = bestPowerup.x - cat.x;
        ty = bestPowerup.y - cat.y;
      } else {
        const lead = difficulty === 'hard' ? 0.25 : difficulty === 'normal' ? 0.14 : 0.0;
        tx = other.x + other.vx * lead - cat.x;
        ty = other.y + other.vy * lead - cat.y;
        if (distToOther < 165 && distToOther > 52 && cat.dashReady <= 0) {
          wantDash = Math.random() < (difficulty === 'easy' ? 0.03 : 0.09);
        }
      }
    } else {
      if (bestPowerup && distToOther > 170) {
        tx = bestPowerup.x - cat.x;
        ty = bestPowerup.y - cat.y;
      } else {
        tx = -dxToOther / distToOther;
        ty = -dyToOther / distToOther;

        const margin = 135;
        if (cat.x < margin) tx += ((margin - cat.x) / margin) * 1.4;
        if (cat.x > W - margin) tx -= ((cat.x - (W - margin)) / margin) * 1.4;
        if (cat.y < margin) ty += ((margin - cat.y) / margin) * 1.4;
        if (cat.y > H - margin) ty -= ((cat.y - (H - margin)) / margin) * 1.4;

        tx += Math.cos(globalTime * 2.1 + (cat.id === 'anita' ? 2 : 0)) * 0.28;
        ty += Math.sin(globalTime * 1.9) * 0.28;

        if (distToOther < 130 && cat.dashReady <= 0) {
          wantDash = Math.random() < (difficulty === 'easy' ? 0.03 : 0.12);
        }
      }
    }

    // Obstacle avoidance whisker
    for (const ob of OBSTACLES) {
      const cx = ob.x + ob.w / 2;
      const cy = ob.y + ob.h / 2;
      const ox = cat.x - cx;
      const oy = cat.y - cy;
      const dist = Math.hypot(ox, oy) || 1;
      const avoidR = Math.max(ob.w, ob.h) * 0.58 + 26;
      if (dist < avoidR) {
        tx += (ox / dist) * 1.35;
        ty += (oy / dist) * 1.35;
      }
    }

    const len = Math.hypot(tx, ty) || 1;
    return {
      x: (tx / len) * diffMul,
      y: (ty / len) * diffMul,
      dash: wantDash,
    };
  }

  function getPlayerInput(cat) {
    let ix = 0;
    let iy = 0;
    let dash = false;

    if (gameMode === '1p') {
      if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
      if (keys['Space'] || keys['ShiftLeft'] || keys['ShiftRight'] || keys['Enter']) dash = true;

      if (Math.hypot(touchInput.x, touchInput.y) > 0.1) {
        ix = touchInput.x;
        iy = touchInput.y;
      }
      if (touchInput.dash) {
        dash = true;
        touchInput.dash = false;
      }
    } else {
      if (cat.id === 'sophia') {
        if (keys['KeyW']) iy -= 1;
        if (keys['KeyS']) iy += 1;
        if (keys['KeyA']) ix -= 1;
        if (keys['KeyD']) ix += 1;
        if (keys['Space'] || keys['ShiftLeft']) dash = true;
      } else {
        if (keys['ArrowUp']) iy -= 1;
        if (keys['ArrowDown']) iy += 1;
        if (keys['ArrowLeft']) ix -= 1;
        if (keys['ArrowRight']) ix += 1;
        if (keys['Enter'] || keys['ShiftRight']) dash = true;
      }
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    return { x: ix, y: iy, dash };
  }

  function spawnPowerup() {
    if (powerups.length >= 2) return;
    const kinds = ['catnip', 'treat', 'laser'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];

    for (let tries = 0; tries < 25; tries++) {
      const px = 205 + Math.random() * (W - 410);
      const py = 185 + Math.random() * (H - 255);
      let blocked = false;
      for (const ob of OBSTACLES) {
        if (px > ob.x - 28 && px < ob.x + ob.w + 28 && py > ob.y - 28 && py < ob.y + ob.h + 28) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        powerups.push({
          kind,
          x: px,
          y: py,
          r: 17,
          bobOffset: Math.random() * Math.PI * 2,
          life: 14,
        });
        return;
      }
    }
  }

  function update(dt) {
    globalTime += dt;
    if (state !== 'playing') return;

    timeLeft = Math.max(0, timeLeft - dt);
    if (timeLeft <= 0) {
      finishMatch();
      return;
    }

    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 28);
    if (tagCooldown > 0) tagCooldown = Math.max(0, tagCooldown - dt);

    powerupSpawnTimer -= dt;
    if (powerupSpawnTimer <= 0) {
      spawnPowerup();
      powerupSpawnTimer = 6.0 + Math.random() * 2.5;
    }

    if (laserDot) {
      laserDot.timer -= dt;
      laserDot.x += Math.cos(globalTime * 4.5) * 140 * dt;
      laserDot.y += Math.sin(globalTime * 3.7) * 120 * dt;
      laserDot.x = Math.max(185, Math.min(W - 185, laserDot.x));
      laserDot.y = Math.max(175, Math.min(H - 70, laserDot.y));
      if (laserDot.timer <= 0) laserDot = null;
    }

    // Update the lady on the bed & her wet-food routine
    updateLady(dt);

    // Update cats
    for (let i = 0; i < cats.length; i++) {
      const cat = cats[i];
      const other = cats[1 - i];

      if (cat.dashReady > 0) cat.dashReady = Math.max(0, cat.dashReady - dt);
      if (cat.dashActive > 0) cat.dashActive = Math.max(0, cat.dashActive - dt);
      if (cat.stunTimer > 0) cat.stunTimer = Math.max(0, cat.stunTimer - dt);
      if (cat.catnipTimer > 0) cat.catnipTimer = Math.max(0, cat.catnipTimer - dt);
      if (cat.turboTimer > 0) cat.turboTimer = Math.max(0, cat.turboTimer - dt);
      if (cat.fountainCooldown > 0) cat.fountainCooldown = Math.max(0, cat.fountainCooldown - dt);
      if (cat.boxCooldown > 0) cat.boxCooldown = Math.max(0, cat.boxCooldown - dt);
      if (cat.bubbleCooldown > 0) cat.bubbleCooldown = Math.max(0, cat.bubbleCooldown - dt);

      if (!cat.isIt) {
        cat.score += 10 * dt;
      }

      if (cat.stunTimer > 0) {
        cat.vx *= 0.85;
        cat.vy *= 0.85;
      } else {
        const input = cat.isAI ? getAIInput(cat, other, dt) : getPlayerInput(cat);
        if (input.dash) {
          triggerDash(cat, input.x, input.y);
        }

        let speedMul = 1;
        if (cat.isIt) speedMul *= 1.05;
        if (cat.catnipTimer > 0) speedMul *= 1.36;
        if (cat.turboTimer > 0) speedMul *= 1.24;
        if (cat.fishPlayTimer > 0) speedMul *= 0.24; // Distracted playing with plush fish!

        if (cat.dashActive > 0) {
          cat.vx = cat.dashDirX * cat.dashSpeed * (cat.catnipTimer > 0 ? 1.15 : 1);
          cat.vy = cat.dashDirY * cat.dashSpeed * (cat.catnipTimer > 0 ? 1.15 : 1);
        } else {
          const targetVx = input.x * cat.baseSpeed * speedMul;
          const targetVy = input.y * cat.baseSpeed * speedMul;
          const accel = 14;
          cat.vx += (targetVx - cat.vx) * Math.min(1, accel * dt);
          cat.vy += (targetVy - cat.vy) * Math.min(1, accel * dt);
        }

        if (Math.hypot(cat.vx, cat.vy) > 20) {
          cat.angle = Math.atan2(cat.vy, cat.vx);
        }
      }

      cat.x += cat.vx * dt;
      cat.y += cat.vy * dt;

      keepInsideWalls(cat, false);
      for (const ob of OBSTACLES) {
        resolveCircleRect(cat, ob, false);
      }

      // Paw prints trail
      const spd = Math.hypot(cat.vx, cat.vy);
      if (spd > 75 && cat.hiddenTimer <= 0) {
        cat.pawTimer -= dt;
        if (cat.pawTimer <= 0) {
          pawPrints.push({
            x: cat.x,
            y: cat.y + 12,
            angle: cat.angle,
            life: 1.4,
            color:
              cat.catnipTimer > 0
                ? `hsl(${(globalTime * 300) % 360}, 85%, 60%)`
                : 'rgba(65, 38, 20, 0.24)',
          });
          cat.pawTimer = cat.dashActive > 0 ? 0.05 : 0.14;
        }
      }

      // Interactive: Eating Wet Food from the 2 Saucers!
      for (const s of saucers) {
        if (s.full && Math.hypot(cat.x - s.x, cat.y - s.y) < cat.radius + s.r + 4) {
          s.full = false;
          s.fadeTimer = 5.5;
          cat.score += 45;
          cat.dashReady = 0;
          cat.turboTimer = 2.6;
          matchStats.wetFoodEaten++;
          GameAudio.playNom();
          say(cat, 'Nham nham! Sachê! 🥫❤️', 1.8);
          addFloatingText(s.x, s.y - 18, '+45 Ração Úmida! 🥫', '#ffdf80');
          spawnParticles(s.x, s.y, '#ff9aa2', 14, 150);
          spawnParticles(s.x, s.y, '#f2b705', 10, 120);
        }
      }

      // Interactive: Cardboard Box Stealth
      const inBox =
        cat.x > CARDBOARD_BOX.x &&
        cat.x < CARDBOARD_BOX.x + CARDBOARD_BOX.w &&
        cat.y > CARDBOARD_BOX.y &&
        cat.y < CARDBOARD_BOX.y + CARDBOARD_BOX.h;
      if (inBox && cat.boxCooldown <= 0 && !cat.isIt) {
        if (cat.hiddenTimer <= 0) {
          cat.hiddenTimer = 2.4;
          say(cat, 'Ninguém me vê! 📦', 1.6);
          spawnParticles(cat.x, cat.y, '#d6a468', 8, 90);
        }
      }
      if (cat.hiddenTimer > 0) {
        cat.hiddenTimer -= dt;
        if (!inBox || cat.hiddenTimer <= 0) {
          cat.hiddenTimer = 0;
          cat.boxCooldown = 4.5;
        }
      }

      // Interactive: Mint-Blue Daisy Water Fountain Refreshing Turbo!
      if (
        cat.fountainCooldown <= 0 &&
        Math.hypot(cat.x - FOUNTAIN.x, cat.y - FOUNTAIN.y) < FOUNTAIN.r + cat.radius
      ) {
        cat.turboTimer = 1.9;
        cat.fountainCooldown = 4.5;
        GameAudio.playPowerup('treat');
        spawnParticles(FOUNTAIN.x, FOUNTAIN.y, '#88e3eb', 12, 120);
        addFloatingText(FOUNTAIN.x - 16, FOUNTAIN.y - 24, 'Água fresquinha! 💧', '#7ee5f0');
      }

      // Interactive: Power-ups pickup
      for (let pIdx = powerups.length - 1; pIdx >= 0; pIdx--) {
        const p = powerups[pIdx];
        if (Math.hypot(cat.x - p.x, cat.y - p.y) < cat.radius + p.r + 4) {
          if (p.kind === 'catnip') {
            cat.catnipTimer = 4.8;
            GameAudio.playPowerup('catnip');
            say(cat, 'ZOOMIES!! 🌿✨', 1.9);
            addFloatingText(p.x, p.y - 16, 'CATNIP! +Velocidade', '#6ee7b7');
            spawnParticles(p.x, p.y, '#6ee7b7', 18, 170);
          } else if (p.kind === 'treat') {
            cat.score += 35;
            cat.dashReady = 0;
            matchStats.treatsEaten++;
            GameAudio.playPowerup('treat');
            say(cat, 'Delícia! 🐟', 1.5);
            addFloatingText(p.x, p.y - 16, '+35 Petisco!', '#ffd27a');
            spawnParticles(p.x, p.y, '#f6b93b', 14, 140);
          } else if (p.kind === 'laser') {
            laserDot = {
              x: other.x + (Math.random() - 0.5) * 160,
              y: other.y + (Math.random() - 0.5) * 160,
              timer: 3.2,
              ownerId: cat.id,
            };
            GameAudio.playPowerup('laser');
            say(cat, 'Olha o laser! 🔴', 1.6);
            addFloatingText(p.x, p.y - 16, 'Laser Ativado! 🔴', '#ff8585');
            spawnParticles(p.x, p.y, '#ff6b6b', 14, 140);
          }
          powerups.splice(pIdx, 1);
        }
      }
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
      powerups[i].life -= dt;
      if (powerups[i].life <= 0) powerups.splice(i, 1);
    }

    // Update interactive Yarn Ball
    if (yarn) {
      if (yarn.kickGrace > 0) yarn.kickGrace -= dt;
      yarn.x += yarn.vx * dt;
      yarn.y += yarn.vy * dt;
      yarn.vx *= Math.pow(0.985, dt * 60);
      yarn.vy *= Math.pow(0.985, dt * 60);
      yarn.rot += Math.hypot(yarn.vx, yarn.vy) * dt * 0.05;

      keepInsideWalls(yarn, true);
      for (const ob of OBSTACLES) {
        resolveCircleRect(yarn, ob, true);
      }

      const yarnSpeed = Math.hypot(yarn.vx, yarn.vy);
      for (const cat of cats) {
        const dx = yarn.x - cat.x;
        const dy = yarn.y - cat.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < cat.radius + yarn.r) {
          if (yarnSpeed > 230 && yarn.lastKickedBy && yarn.lastKickedBy !== cat.id && cat.stunTimer <= 0) {
            cat.stunTimer = 0.95;
            const kicker = cats.find((c) => c.id === yarn.lastKickedBy);
            if (kicker) kicker.score += 20;
            matchStats.yarnBonks++;
            yarn.vx *= -0.45;
            yarn.vy *= -0.45;
            yarn.lastKickedBy = null;
            screenShake = 6;
            GameAudio.playBonk();
            say(cat, 'Ai! O novelo! 🧶', 1.4);
            addFloatingText(cat.x, cat.y - 26, '+20 Novelo!', '#ff8fb1');
            spawnParticles(cat.x, cat.y, '#f26a8d', 14, 150);
          } else if (yarn.kickGrace <= 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            const boost = cat.dashActive > 0 ? 480 : Math.max(290, Math.hypot(cat.vx, cat.vy) * 1.45);
            yarn.vx = nx * boost;
            yarn.vy = ny * boost;
            yarn.x = cat.x + nx * (cat.radius + yarn.r + 2);
            yarn.y = cat.y + ny * (cat.radius + yarn.r + 2);
            yarn.lastKickedBy = cat.id;
            yarn.kickGrace = 0.14;
            spawnParticles(yarn.x, yarn.y, '#f26a8d', 6, 80);
          }
        }
      }
    }

    // Update interactive Plush Flopping Fish Toy!
    if (fishToy) {
      if (fishToy.cooldown > 0) fishToy.cooldown = Math.max(0, fishToy.cooldown - dt);

      if (fishToy.holderId) {
        const holder = cats.find((c) => c.id === fishToy.holderId);
        if (!holder || holder.stunTimer > 0) {
          if (holder) releaseFishToy(holder, false);
          else fishToy.holderId = null;
        } else {
          fishToy.playTimer -= dt;
          holder.fishPlayTimer = Math.max(0, fishToy.playTimer);
          holder.score += 18 * dt;

          // Position fish right in front of the cat's paws, batting & wiggling!
          const faceDir = Math.cos(holder.angle) < -0.15 ? -1 : 1;
          const batOffset = Math.sin(globalTime * 22) * 5;
          fishToy.x = holder.x + faceDir * (18 + batOffset);
          fishToy.y = holder.y + 8 + Math.cos(globalTime * 18) * 3;
          fishToy.angle = Math.sin(globalTime * 26) * 0.55;

          fishToy.sparkleTimer -= dt;
          if (fishToy.sparkleTimer <= 0) {
            spawnParticles(fishToy.x, fishToy.y, Math.random() < 0.5 ? '#5ce1e6' : '#ff9f43', 3, 75);
            fishToy.sparkleTimer = 0.24;
          }

          if (fishToy.playTimer <= 0) {
            releaseFishToy(holder, true);
          }
        }
      } else {
        // Free fish toy slides smoothly on the tile floor
        fishToy.x += fishToy.vx * dt;
        fishToy.y += fishToy.vy * dt;
        fishToy.vx *= Math.pow(0.92, dt * 60);
        fishToy.vy *= Math.pow(0.92, dt * 60);
        if (Math.hypot(fishToy.vx, fishToy.vy) > 15) {
          fishToy.angle += 0.14;
        }
        keepInsideWalls(fishToy, true);
        for (const ob of OBSTACLES) {
          resolveCircleRect(fishToy, ob, true);
        }

        // Check if either cat grabs the fish toy to play with it!
        for (const cat of cats) {
          if (cat.stunTimer > 0) continue;
          if (fishToy.cooldown > 0 && fishToy.lastHolderId === cat.id) continue;
          if (Math.hypot(cat.x - fishToy.x, cat.y - fishToy.y) < cat.radius + fishToy.r + 3) {
            fishToy.holderId = cat.id;
            fishToy.playTimer = 2.4;
            cat.fishPlayTimer = 2.4;
            matchStats.fishPlays++;
            GameAudio.playFishSqueak();
            const lines = ['Peixinho! 🐟💕', 'Chuta-chuta! 🐟', 'Meu peixinho! 😻'];
            say(cat, lines[Math.floor(Math.random() * lines.length)], 1.9);
            addFloatingText(cat.x, cat.y - 26, 'Brincando com o peixe! 🐟', '#7ef2f6');
            spawnParticles(fishToy.x, fishToy.y, '#5ce1e6', 12, 130);
            break;
          }
        }
      }
    }

    // Check TAG collision between Sophia and Anita!
    const [c1, c2] = cats;
    const chaser = c1.isIt ? c1 : c2;
    const runner = c1.isIt ? c2 : c1;
    const distBetween = Math.hypot(chaser.x - runner.x, chaser.y - runner.y);
    const effectiveGrab = chaser.dashActive > 0 ? chaser.grabRadius + 6 : chaser.grabRadius;

    if (tagCooldown <= 0 && distBetween < effectiveGrab && chaser.stunTimer <= 0) {
      chaser.score += 55;
      chaser.isIt = false;
      runner.isIt = true;
      runner.stunTimer = 1.15;
      runner.hiddenTimer = 0;
      if (runner.fishPlayTimer > 0) releaseFishToy(runner, false);
      if (chaser.fishPlayTimer > 0) releaseFishToy(chaser, false);
      tagCooldown = 1.35;
      matchStats.tags++;
      screenShake = 10;

      const ang = Math.atan2(chaser.y - runner.y, chaser.x - runner.x);
      chaser.vx = Math.cos(ang) * 280;
      chaser.vy = Math.sin(ang) * 280;

      GameAudio.playTag();
      spawnParticles((chaser.x + runner.x) / 2, (chaser.y + runner.y) / 2, '#f2b705', 22, 210);
      spawnParticles((chaser.x + runner.x) / 2, (chaser.y + runner.y) / 2, '#e55959', 14, 170);
      addFloatingText(chaser.x, chaser.y - 30, 'TE PEGUEI! +55 🐾', '#ff7a7a');
      say(chaser, 'Te peguei! 😸', 1.7);
      say(runner, 'Agora você vai ver! 😼', 1.7);
      setStatus(`${runner.name} está pegando agora!`);
    } else if (Math.random() < 0.004 && distBetween < 180) {
      const talker = Math.random() < 0.5 ? chaser : runner;
      if (talker.bubbleCooldown <= 0) {
        const pool = talker.isIt ? CHASE_LINES : RUN_LINES;
        say(talker, pool[Math.floor(Math.random() * pool.length)], 1.4);
        talker.bubbleCooldown = 5.5;
      }
    }

    // Update FX
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = pawPrints.length - 1; i >= 0; i--) {
      pawPrints[i].life -= dt;
      if (pawPrints[i].life <= 0) pawPrints.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 34 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }
    for (let i = speechBubbles.length - 1; i >= 0; i--) {
      speechBubbles[i].timer -= dt;
      if (speechBubbles[i].timer <= 0) speechBubbles.splice(i, 1);
    }

    updateHUD();
  }

  function updateHUD() {
    if (!cats.length) return;
    const sophia = cats[0];
    const anita = cats[1];

    scoreSophiaEl.textContent = Math.floor(sophia.score);
    scoreAnitaEl.textContent = Math.floor(anita.score);

    const sPct = Math.max(0, Math.min(100, (1 - sophia.dashReady / sophia.dashCooldown) * 100));
    const aPct = Math.max(0, Math.min(100, (1 - anita.dashReady / anita.dashCooldown) * 100));
    dashSophiaEl.style.width = `${sPct}%`;
    dashAnitaEl.style.width = `${aPct}%`;

    badgeSophia.textContent = sophia.isIt ? '🐾 PEGANDO' : '💨 FUGINDO';
    badgeSophia.className = `role-badge ${sophia.isIt ? 'pegando' : 'fugindo'}`;
    hudSophia.className = `hud-card hud-p1 ${sophia.isIt ? 'is-it' : 'is-runner'}`;

    badgeAnita.textContent = anita.isIt ? '🐾 PEGANDO' : '💨 FUGINDO';
    badgeAnita.className = `role-badge ${anita.isIt ? 'pegando' : 'fugindo'}`;
    hudAnita.className = `hud-card hud-p2 ${anita.isIt ? 'is-it' : 'is-runner'}`;

    const mins = Math.floor(timeLeft / 60);
    const secs = Math.ceil(timeLeft % 60);
    const dispMins = secs === 60 ? mins + 1 : mins;
    const dispSecs = secs === 60 ? 0 : secs;
    timerEl.textContent = `${String(dispMins).padStart(2, '0')}:${String(dispSecs).padStart(2, '0')}`;
    timerEl.classList.toggle('urgent', timeLeft <= 15);
  }

  function finishMatch() {
    state = 'gameover';
    GameAudio.stopMusic();
    GameAudio.playWin();

    const sScore = Math.floor(cats[0].score);
    const aScore = Math.floor(cats[1].score);
    const tie = sScore === aScore;
    winnerId = sScore >= aScore ? 'sophia' : 'anita';

    document.getElementById('final-sophia').textContent = sScore;
    document.getElementById('final-anita').textContent = aScore;

    const titleEl = document.getElementById('gameover-title');
    const subEl = document.getElementById('gameover-subtitle');
    if (tie) {
      titleEl.textContent = 'Empate Felino! 🐾';
      subEl.textContent = 'Sophia Loren e Anita dividem o sofá azul hoje!';
    } else if (winnerId === 'sophia') {
      titleEl.textContent = 'Sophia Loren venceu! 👑';
      subEl.textContent = 'A rainha tricolor dominou a sala!';
    } else {
      titleEl.textContent = 'Anita venceu! 👑';
      subEl.textContent = 'A frajola mais veloz da casa deu um show!';
    }

    document.getElementById('match-highlights').textContent =
      `🐾 ${matchStats.tags} pegadas • 🥫 ${matchStats.wetFoodEaten} pires de sachê • 🐟 ${matchStats.fishPlays} peixinhos • 🧶 ${matchStats.yarnBonks} noveladas`;

    screenGameover.classList.remove('hidden');
  }

  // ==================== RENDERING (FAITHFUL TO USER'S LIVING ROOM PHOTO!) ====================
  function drawLivingRoom() {
    // 1. Iconic patterned Brazilian ceramic tile floor
    ctx.fillStyle = floorPattern || '#c88d5c';
    ctx.fillRect(0, 0, W, H);

    // Subtle ambient shading around walls for cozy depth
    const vig = ctx.createRadialGradient(W / 2, H / 2 + 20, 140, W / 2, H / 2, 620);
    vig.addColorStop(0, 'rgba(255, 244, 224, 0.04)');
    vig.addColorStop(1, 'rgba(32, 16, 10, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 2. Plastered pale lavender-white walls
    ctx.fillStyle = '#d8d4da';
    ctx.fillRect(0, 0, W, 42); // Back wall
    ctx.fillRect(0, 0, 26, H); // Left wall
    ctx.fillRect(W - 26, 0, 26, H); // Right wall
    ctx.fillRect(0, H - 18, W, 18); // Bottom trim

    // Wall baseboards
    ctx.strokeStyle = '#9f98a2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, 42);
    ctx.lineTo(W - 26, 42);
    ctx.moveTo(26, 42);
    ctx.lineTo(26, H - 18);
    ctx.moveTo(W - 26, 42);
    ctx.lineTo(W - 26, H - 18);
    ctx.stroke();

    // Back wall details from photo: small outlet on left + brown wooden-framed mirror centered above bed!
    // Outlet / light switch
    ctx.fillStyle = '#ece8df';
    ctx.strokeStyle = '#b4ada2';
    ctx.lineWidth = 1.2;
    ctx.fillRect(320, 14, 10, 15);
    ctx.strokeRect(320, 14, 10, 15);

    // Wooden-framed mirror above the bed
    ctx.save();
    ctx.fillStyle = '#7b533b';
    ctx.fillRect(458, 4, 62, 33);
    ctx.fillStyle = '#cad2d9';
    ctx.fillRect(463, 8, 52, 25);
    // Soft diagonal glass sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.moveTo(468, 8);
    ctx.lineTo(484, 8);
    ctx.lineTo(472, 33);
    ctx.lineTo(463, 33);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Left wall window with dark shutter & white security grille + warm daylight beam!
    ctx.save();
    ctx.fillStyle = '#606865';
    ctx.fillRect(2, 52, 22, 134);
    ctx.fillStyle = '#eef7d4';
    ctx.fillRect(6, 58, 16, 122);
    // White window bars (grade)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let wy = 72; wy < 176; wy += 20) {
      ctx.beginPath();
      ctx.moveTo(6, wy);
      ctx.lineTo(22, wy);
      ctx.stroke();
    }
    // Warm sunlit window glow cast into the room
    const sunGrad = ctx.createLinearGradient(24, 110, 340, 290);
    sunGrad.addColorStop(0, 'rgba(255, 251, 218, 0.3)');
    sunGrad.addColorStop(1, 'rgba(255, 251, 218, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.moveTo(26, 56);
    ctx.lineTo(310, 155);
    ctx.lineTo(260, 370);
    ctx.lineTo(26, 200);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Right wall mounted black TV!
    ctx.save();
    ctx.fillStyle = '#1d1e22';
    ctx.beginPath();
    ctx.roundRect(W - 22, 138, 16, 168, 4);
    ctx.fill();
    ctx.fillStyle = '#363942';
    ctx.fillRect(W - 20, 146, 5, 152);
    // TV cords curving down near the cabinet
    ctx.strokeStyle = '#2d2d30';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(W - 18, 290);
    ctx.quadraticCurveTo(W - 34, 345, W - 26, 405);
    ctx.stroke();
    ctx.restore();

    // 3. The Single Bed against the back wall (WALKABLE!)
    drawBed();

    // 4. Paw prints on floor
    for (const p of pawPrints) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.arc(5, -3.5, 1.8, 0, Math.PI * 2);
      ctx.arc(6.5, 0, 1.8, 0, Math.PI * 2);
      ctx.arc(5, 3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Mint-Blue Cat Water Fountain with Daisy Flower + Brown Pad (Bottom-Right, like photo!)
    drawWaterFountain();

    // 6. Cardboard Box (Stealth Zone)
    ctx.save();
    const b = CARDBOARD_BOX;
    ctx.fillStyle = 'rgba(35, 20, 10, 0.22)';
    ctx.fillRect(b.x + 4, b.y + 6, b.w, b.h);
    ctx.fillStyle = '#c9935b';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#7d5228';
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#dfb07c';
    ctx.fillRect(b.x - 6, b.y + 4, 8, b.h - 8);
    ctx.fillRect(b.x + b.w - 2, b.y + 4, 8, b.h - 8);
    ctx.fillStyle = '#6c4521';
    ctx.font = '800 10px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAIXA', b.x + b.w / 2, b.y + b.h / 2 + 4);
    ctx.restore();

    // 7. Solid Furniture from the photo
    for (const ob of OBSTACLES) {
      drawFurniture(ob);
    }

    // 8. Wet-food saucers on the floor!
    drawSaucers();
  }

  function drawBed() {
    ctx.save();
    // Bed shadow on ceramic tile floor
    ctx.fillStyle = 'rgba(35, 20, 14, 0.25)';
    ctx.beginPath();
    ctx.roundRect(BED.x + 4, BED.y + 8, BED.w, BED.h + 4, 10);
    ctx.fill();

    // Light patterned white bedspread (matching photo)
    ctx.fillStyle = '#eaece7';
    ctx.beginPath();
    ctx.roundRect(BED.x, BED.y, BED.w, BED.h, 8);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#a8aea6';
    ctx.stroke();

    // Subtle pastel floral print across bedspread
    ctx.fillStyle = 'rgba(155, 190, 165, 0.32)';
    for (let bx = BED.x + 95; bx < BED.x + BED.w - 18; bx += 38) {
      for (let by = BED.y + 22; by < BED.y + BED.h - 14; by += 34) {
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 165, 175, 0.28)';
        ctx.beginPath();
        ctx.arc(bx + 14, by + 10, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(155, 190, 165, 0.32)';
      }
    }

    // Bedskirt draped along bottom edge
    ctx.fillStyle = '#dcdfda';
    ctx.fillRect(BED.x + 4, BED.y + BED.h - 12, BED.w - 8, 12);

    // Grey/white cushion near top-left back corner (like photo!)
    ctx.fillStyle = '#737672';
    ctx.beginPath();
    ctx.roundRect(BED.x + 36, BED.y + 6, 62, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#e5e3de';
    ctx.beginPath();
    ctx.roundRect(BED.x + 88, BED.y + 10, 46, 26, 8);
    ctx.fill();

    // Iconic Green Floral Pillow on left side of bed!
    ctx.fillStyle = '#9bb683';
    ctx.beginPath();
    ctx.roundRect(BED.x + 12, BED.y + 28, 78, 62, 16);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#6c8556';
    ctx.stroke();
    // White botanical leaf pattern on green pillow
    ctx.fillStyle = 'rgba(244, 248, 238, 0.72)';
    for (const [px, py] of [[28, 46], [52, 42], [40, 62], [68, 66], [28, 74]]) {
      ctx.beginPath();
      ctx.ellipse(BED.x + px, BED.y + py, 6, 3.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWaterFountain() {
    ctx.save();
    // Little brown rectangular mat/scratcher right next to the fountain (exact photo detail!)
    ctx.fillStyle = 'rgba(35, 20, 12, 0.25)';
    ctx.fillRect(FOUNTAIN.x - 66, FOUNTAIN.y - 20, 36, 46);
    ctx.fillStyle = '#775948';
    ctx.strokeStyle = '#4c362a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(FOUNTAIN.x - 68, FOUNTAIN.y - 22, 34, 44, 4);
    ctx.fill();
    ctx.stroke();

    // Mint-turquoise cat water fountain
    ctx.translate(FOUNTAIN.x, FOUNTAIN.y);
    ctx.beginPath();
    ctx.arc(2, 4, FOUNTAIN.r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 20, 12, 0.24)';
    ctx.fill();

    // Outer mint plastic body
    ctx.beginPath();
    ctx.arc(0, 0, FOUNTAIN.r, 0, Math.PI * 2);
    ctx.fillStyle = '#89cdd3';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#4e8f96';
    ctx.stroke();

    // Water basin
    ctx.beginPath();
    ctx.arc(0, 0, FOUNTAIN.r - 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c4f1f5';
    ctx.fill();

    // Animated water ripples
    const ripple = (globalTime * 12) % 16;
    ctx.strokeStyle = `rgba(255, 255, 255, ${1 - ripple / 16})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5 + ripple, 0, Math.PI * 2);
    ctx.stroke();

    // Adorable white daisy with yellow center in the middle of the fountain!
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 4.2, 2.4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#f5c02e';
    ctx.fill();

    ctx.font = '800 9px Nunito, sans-serif';
    ctx.fillStyle = '#fffbf4';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#2d4f52';
    ctx.lineWidth = 2.5;
    ctx.strokeText('FONTE 💧', 0, FOUNTAIN.r + 14);
    ctx.fillText('FONTE 💧', 0, FOUNTAIN.r + 14);
    ctx.restore();
  }

  function drawSaucers() {
    for (const s of saucers) {
      ctx.save();
      ctx.translate(s.x, s.y);
      if (!s.full) {
        ctx.globalAlpha = Math.max(0.2, Math.min(1, s.fadeTimer / 1.5));
      }

      // Soft saucer shadow
      ctx.beginPath();
      ctx.ellipse(1, 4, s.r + 1, s.r * 0.78, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 16, 10, 0.25)';
      ctx.fill();

      // White ceramic saucer (pires)
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r, s.r * 0.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f7f3';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#b9b4aa';
      ctx.stroke();

      // Inner saucer rim
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 0.68, s.r * 0.54, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#dedad0';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      if (s.full) {
        // Delicious glossy wet cat food (ração úmida / sachê chunks + gravy!)
        ctx.beginPath();
        ctx.ellipse(0, 0, s.r * 0.58, s.r * 0.44, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#7a4424';
        ctx.fill();

        // Meaty chunks inside gravy
        const chunks = [[-5, -2], [4, -3], [0, 3], [-4, 4], [5, 2]];
        for (const [cx, cy] of chunks) {
          ctx.beginPath();
          ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#9e5d34';
          ctx.fill();
        }
        // Gloss highlight
        ctx.fillStyle = 'rgba(255, 232, 195, 0.6)';
        ctx.beginPath();
        ctx.arc(-3, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Gentle aroma steam wisps rising
        const steamOff = Math.sin(globalTime * 5 + s.x) * 2.5;
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-4, -10);
        ctx.quadraticCurveTo(-4 + steamOff, -16, -3, -22);
        ctx.moveTo(4, -9);
        ctx.quadraticCurveTo(4 - steamOff, -15, 5, -21);
        ctx.stroke();
      } else {
        // Tiny licked-clean crumbs
        ctx.fillStyle = 'rgba(130, 78, 44, 0.45)';
        ctx.beginPath();
        ctx.arc(-3, 1, 1.5, 0, Math.PI * 2);
        ctx.arc(4, -1, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawFurniture(ob) {
    ctx.save();
    // Drop shadow on tiled floor
    ctx.fillStyle = 'rgba(32, 18, 12, 0.28)';
    ctx.beginPath();
    ctx.roundRect(ob.x + 6, ob.y + 8, ob.w, ob.h, 16);
    ctx.fill();

    if (ob.type === 'leather_sofa') {
      // Reddish-brown tufted 2-seater leather sofa (facing right!)
      ctx.fillStyle = '#9c523c';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 22);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#602c1d';
      ctx.stroke();

      // Puffy tufted backrest on the left edge
      ctx.fillStyle = '#ad6048';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 12, 48, ob.h - 24, 16);
      ctx.fill();
      ctx.strokeStyle = '#733826';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Leather tufting buttons
      ctx.fillStyle = '#6b3220';
      for (const by of [ob.y + 46, ob.y + 82, ob.y + 132, ob.y + 168]) {
        ctx.beginPath();
        ctx.arc(ob.x + 28, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Iconic BRIGHT ROYAL BLUE throw blanket draped over the seat!
      ctx.fillStyle = '#1b6fe8';
      ctx.beginPath();
      ctx.roundRect(ob.x + 52, ob.y + 22, ob.w - 58, ob.h - 44, 14);
      ctx.fill();
      ctx.strokeStyle = '#114aa1';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Soft cloth folds on blue blanket
      ctx.strokeStyle = 'rgba(130, 190, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ob.x + 68, ob.y + 38);
      ctx.quadraticCurveTo(ob.x + 95, ob.y + 100, ob.x + 76, ob.y + 162);
      ctx.stroke();

      // Vibrant orange-red square cushion on top-right of sofa!
      ctx.fillStyle = '#ea572e';
      ctx.beginPath();
      ctx.roundRect(ob.x + 60, ob.y + 18, 48, 46, 8);
      ctx.fill();
      ctx.strokeStyle = '#f5ded0';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Striped blue/pink pillow resting on the lower armrest!
      ctx.save();
      ctx.translate(ob.x + 76, ob.y + ob.h - 28);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#89b6e0';
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 32, 10);
      ctx.fill();
      ctx.fillStyle = '#e89ba8';
      ctx.fillRect(-26, -15, 22, 30);
      ctx.strokeStyle = '#4e6f8c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 32, 10);
      ctx.stroke();
      ctx.restore();
    } else if (ob.type === 'plaid_chair') {
      // Lower-left BLACK ARMCHAIR with draped pinkish-white plaid cloth (poltrona preta com pano!)
      // 1. Black armchair base, backrest & rounded arms
      ctx.fillStyle = '#24262b';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 20);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#111216';
      ctx.stroke();

      // Charcoal-black cushioned backrest on left & top armrest
      ctx.fillStyle = '#32363e';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 8, 36, ob.h - 16, 14);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(ob.x + 12, ob.y + 6, ob.w - 22, 34, 12);
      ctx.fill();

      // Soft white folded cloth draped over top armrest
      ctx.fillStyle = '#ece9e4';
      ctx.beginPath();
      ctx.roundRect(ob.x + 36, ob.y + 10, 68, 34, 8);
      ctx.fill();
      ctx.strokeStyle = '#c4bfb7';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 2. Draped pinkish-white plaid cloth ("pano xadrez") thrown casually over seat & lower front!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ob.x + 14, ob.y + 42);
      ctx.quadraticCurveTo(ob.x + 68, ob.y + 34, ob.x + ob.w - 4, ob.y + 52);
      ctx.lineTo(ob.x + ob.w - 2, ob.y + ob.h - 12);
      ctx.quadraticCurveTo(ob.x + 68, ob.y + ob.h + 2, ob.x + 18, ob.y + ob.h - 8);
      ctx.quadraticCurveTo(ob.x + 8, ob.y + 102, ob.x + 14, ob.y + 42);
      ctx.closePath();
      ctx.fillStyle = '#ead4d7';
      ctx.fill();

      // Clip plaid pattern inside the draped cloth only!
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(138, 52, 66, 0.5)';
      ctx.lineWidth = 2;
      for (let gx = ob.x + 12; gx < ob.x + ob.w + 8; gx += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, ob.y + 30);
        ctx.lineTo(gx - 6, ob.y + ob.h + 6);
        ctx.stroke();
      }
      for (let gy = ob.y + 40; gy < ob.y + ob.h + 4; gy += 14) {
        ctx.beginPath();
        ctx.moveTo(ob.x, gy);
        ctx.lineTo(ob.x + ob.w + 4, gy + 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#8b4c56';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Orange cushion resting against upper-left corner of the black armchair!
      ctx.fillStyle = '#e5542d';
      ctx.beginPath();
      ctx.roundRect(ob.x + 8, ob.y + 10, 44, 38, 10);
      ctx.fill();
      ctx.strokeStyle = '#9c3216';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (ob.type === 'wood_cabinet') {
      // Golden honey-wood cabinet/chest against the right wall!
      ctx.fillStyle = '#bf8e48';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 8);
      ctx.fill();

      // Subtle vertical wood grain streaks
      ctx.strokeStyle = 'rgba(110, 72, 24, 0.22)';
      ctx.lineWidth = 2;
      for (let wx = ob.x + 14; wx < ob.x + ob.w - 10; wx += 14) {
        ctx.beginPath();
        ctx.moveTo(wx, ob.y + 6);
        ctx.lineTo(wx, ob.y + ob.h - 6);
        ctx.stroke();
      }

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#6b491c';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 8);
      ctx.stroke();

      // Little black TV remote resting on top of the cabinet (exact photo detail!)
      ctx.fillStyle = '#242528';
      ctx.beginPath();
      ctx.roundRect(ob.x + 28, ob.y + 26, 36, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#e55959';
      ctx.beginPath();
      ctx.arc(ob.x + 34, ob.y + 32, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPowerups() {
    for (const p of powerups) {
      const bob = Math.sin(globalTime * 5 + p.bobOffset) * 4;
      ctx.save();
      ctx.translate(p.x, p.y + bob);

      ctx.beginPath();
      ctx.arc(0, 0, p.r + 5, 0, Math.PI * 2);
      ctx.fillStyle =
        p.kind === 'catnip'
          ? 'rgba(78, 168, 133, 0.32)'
          : p.kind === 'treat'
          ? 'rgba(242, 183, 5, 0.34)'
          : 'rgba(229, 89, 89, 0.34)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbf4';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle =
        p.kind === 'catnip' ? '#4ea885' : p.kind === 'treat' ? '#e07a3c' : '#e55959';
      ctx.stroke();

      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.kind === 'catnip' ? '🌿' : p.kind === 'treat' ? '🐟' : '🔴', 0, 1);
      ctx.restore();
    }

    if (laserDot) {
      ctx.save();
      const pulse = 7 + Math.sin(globalTime * 25) * 2.5;
      ctx.beginPath();
      ctx.arc(laserDot.x, laserDot.y, pulse + 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 40, 40, 0.34)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(laserDot.x, laserDot.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ff2a2a';
      ctx.fill();
      ctx.restore();
    }
  }

  function drawYarn() {
    if (!yarn) return;
    ctx.save();
    ctx.strokeStyle = '#e85d87';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(yarn.x, yarn.y);
    ctx.quadraticCurveTo(
      yarn.x - yarn.vx * 0.04 + 10,
      yarn.y - yarn.vy * 0.04 + 8,
      yarn.x - yarn.vx * 0.08 - 6,
      yarn.y - yarn.vy * 0.08 + 14
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(yarn.x, yarn.y + 10, yarn.r, yarn.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 20, 12, 0.25)';
    ctx.fill();

    ctx.translate(yarn.x, yarn.y);
    ctx.rotate(yarn.rot);
    ctx.beginPath();
    ctx.arc(0, 0, yarn.r, 0, Math.PI * 2);
    ctx.fillStyle = '#f06c94';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#a8365a';
    ctx.stroke();

    ctx.strokeStyle = '#ffc2d4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, yarn.r * 0.72, 0.2, 2.5);
    ctx.moveTo(-9, -6);
    ctx.quadraticCurveTo(0, 3, 9, -4);
    ctx.moveTo(-7, 7);
    ctx.quadraticCurveTo(2, -2, 8, 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawFishToy() {
    if (!fishToy) return;
    const isPlaying = Boolean(fishToy.holderId);
    const tailWag = isPlaying
      ? Math.sin(globalTime * 34) * 0.55
      : Math.sin(globalTime * 4) * 0.14;

    ctx.save();
    ctx.translate(fishToy.x, fishToy.y);

    // Subtle playful progress ring while a cat is playing with the fish!
    if (isPlaying) {
      const pct = Math.max(0, Math.min(1, fishToy.playTimer / 2.4));
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.strokeStyle = '#5ce1e6';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    // Floor shadow
    ctx.beginPath();
    ctx.ellipse(0, 9, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 20, 12, 0.24)';
    ctx.fill();

    ctx.rotate(fishToy.angle);

    // Flopping plush tail fin
    ctx.save();
    ctx.translate(-14, 0);
    ctx.rotate(tailWag);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-11, -9);
    ctx.quadraticCurveTo(-7, 0, -11, 9);
    ctx.closePath();
    ctx.fillStyle = '#ff8c3a';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#8c3d11';
    ctx.stroke();
    ctx.restore();

    // Top dorsal fin
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(2, -16, 8, -8);
    ctx.closePath();
    ctx.fillStyle = '#38b6ba';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#1b5f63';
    ctx.stroke();

    // Plump plush fish body
    ctx.beginPath();
    ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9f43';
    ctx.fill();

    // Cute white & turquoise plush stripes
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(-6, -12, 5, 24);
    ctx.fillStyle = '#4ecdc4';
    ctx.fillRect(3, -12, 4.5, 24);
    ctx.restore();

    // Plush body outline
    ctx.beginPath();
    ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7a340e';
    ctx.stroke();

    // Cute button eye & stitched smile
    ctx.beginPath();
    ctx.arc(11, -2.5, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(11.6, -2.5, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b18';
    ctx.fill();

    ctx.strokeStyle = '#7a340e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(13, 2, 3, 0.2, 1.8);
    ctx.stroke();

    ctx.restore();

    // Subtle label when lying free on the floor
    if (!isPlaying) {
      ctx.save();
      ctx.font = '800 9px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#3a2212';
      ctx.lineWidth = 2.4;
      ctx.strokeText('PEIXE 🐟', fishToy.x, fishToy.y + 22);
      ctx.fillStyle = '#fffbf4';
      ctx.fillText('PEIXE 🐟', fishToy.x, fishToy.y + 22);
      ctx.restore();
    }
  }

  function drawFX() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const b of speechBubbles) {
      let actor = cats.find((c) => c.id === b.actorId);
      let yOffset = 44;
      if (!actor && b.actorId === 'lady' && lady) {
        actor = lady;
        yOffset = lady.state === 'sleeping' ? 46 : 54;
      }
      if (!actor) continue;

      ctx.save();
      ctx.globalAlpha = Math.min(1, b.timer * 2.5);
      ctx.font = '800 12px Nunito, sans-serif';
      const tw = ctx.measureText(b.text).width + 18;
      const bx = Math.max(tw / 2 + 12, Math.min(W - tw / 2 - 12, actor.x));
      const by = Math.max(32, actor.y - yOffset);

      ctx.fillStyle = b.actorId === 'lady' ? '#fff7fb' : '#fffbf4';
      ctx.strokeStyle = b.actorId === 'lady' ? '#8c4b66' : '#2c2420';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 14, tw, 24, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2c2420';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, bx, by - 2);
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = '700 15px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.8;
      ctx.strokeStyle = '#2c2420';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    if (screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * screenShake,
        (Math.random() - 0.5) * screenShake
      );
    }

    drawLivingRoom();
    drawPowerups();
    drawYarn();
    if (fishToy && !fishToy.holderId) {
      drawFishToy();
    }

    // If lady is sleeping on bed, draw her FIRST so cats visibly climb RIGHT ON TOP OF HER!
    if (lady && lady.state === 'sleeping') {
      CatArt.drawLady(ctx, lady, globalTime);
    }

    // Depth-sort standing actors (cats + walking/serving lady)
    const actors = cats.map((c) => ({ kind: 'cat', y: c.y, ref: c }));
    if (lady && lady.state !== 'sleeping') {
      actors.push({ kind: 'lady', y: lady.y + 6, ref: lady });
    }
    actors.sort((a, b) => a.y - b.y);

    for (const item of actors) {
      if (item.kind === 'cat') CatArt.drawCatSprite(ctx, item.ref, globalTime);
      else CatArt.drawLady(ctx, item.ref, globalTime);
    }

    // Draw fish toy on top of paws when a cat is actively hugging & playing with it!
    if (fishToy && fishToy.holderId) {
      drawFishToy();
    }

    drawFX();
    ctx.restore();

    if (state === 'menu') {
      CatArt.drawCatPortrait(portraitSophiaCtx, 'sophia', 160, 150, globalTime);
      CatArt.drawCatPortrait(portraitAnitaCtx, 'anita', 160, 150, globalTime);
    } else if (state === 'playing' || state === 'paused') {
      CatArt.drawCatPortrait(hudAvatarSophiaCtx, 'sophia', 54, 54, globalTime);
      CatArt.drawCatPortrait(hudAvatarAnitaCtx, 'anita', 54, 54, globalTime);
    } else if (state === 'gameover') {
      CatArt.drawCatPortrait(winnerPortraitCtx, winnerId, 160, 150, globalTime);
    }
  }

  // ==================== LOOP & CONTROLS ====================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (state === 'playing') e.preventDefault();
    }
    keys[e.code] = true;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (state === 'playing') pauseGame();
      else if (state === 'paused') resumeGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Touch joystick support (proper multi-touch identifier tracking for mobile!)
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  let joyTouchId = null;

  function handleJoy(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width / 2 - 18;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    touchInput.x = dx / maxR;
    touchInput.y = dy / maxR;
  }

  function resetJoy() {
    joyTouchId = null;
    touchInput.x = 0;
    touchInput.y = 0;
    joyKnob.style.transform = 'translate(-50%, -50%)';
  }

  joyZone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (joyTouchId !== null) return;
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    handleJoy(t.clientX, t.clientY);
  }, { passive: false });

  joyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (joyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        handleJoy(t.clientX, t.clientY);
        break;
      }
    }
  }, { passive: false });

  joyZone.addEventListener('touchend', (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        resetJoy();
        break;
      }
    }
  });
  joyZone.addEventListener('touchcancel', resetJoy);

  document.getElementById('btn-touch-dash').addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchInput.dash = true;
  }, { passive: false });

  // UI Event Wiring
  document.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectedCat = card.dataset.cat;
      document.querySelectorAll('.cat-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      GameAudio.ensureContext();
      GameAudio.playMeow(selectedCat === 'anita');
    });
  });

  document.querySelectorAll('#mode-toggle .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      gameMode = btn.dataset.mode;
      document.querySelectorAll('#mode-toggle .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('difficulty-group').classList.toggle('hidden', gameMode === '2p');
      document.getElementById('p2-controls-hint').classList.toggle('hidden', gameMode !== '2p');
    });
  });

  document.querySelectorAll('#diff-toggle .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll('#diff-toggle .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  function startGame() {
    GameAudio.ensureContext();
    GameAudio.playMeow(selectedCat === 'anita');
    GameAudio.startMusic();
    resetMatch();
    state = 'playing';
    screenMenu.classList.add('hidden');
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    hud.classList.remove('hidden');
    setTouchControlsVisible(isTouch && gameMode === '1p');
  }

  function pauseGame() {
    state = 'paused';
    GameAudio.stopMusic();
    screenPause.classList.remove('hidden');
  }

  function resumeGame() {
    state = 'playing';
    GameAudio.startMusic();
    screenPause.classList.add('hidden');
  }

  function goToMenu() {
    state = 'menu';
    GameAudio.stopMusic();
    hud.classList.add('hidden');
    setTouchControlsVisible(false);
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    screenMenu.classList.remove('hidden');
  }

  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-pause').addEventListener('click', () => {
    if (state === 'playing') pauseGame();
    else if (state === 'paused') resumeGame();
  });
  document.getElementById('btn-resume').addEventListener('click', resumeGame);
  document.getElementById('btn-restart-pause').addEventListener('click', startGame);
  document.getElementById('btn-menu').addEventListener('click', goToMenu);
  document.getElementById('btn-menu-pause').addEventListener('click', goToMenu);
  document.getElementById('btn-play-again').addEventListener('click', startGame);
  document.getElementById('btn-change-cat').addEventListener('click', goToMenu);

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    const on = GameAudio.toggleSound();
    e.currentTarget.textContent = on ? '🔊' : '🔇';
  });

  // Initial background render of the real living room behind menu
  resetMatch();
  state = 'menu';
  requestAnimationFrame(loop);
})();
