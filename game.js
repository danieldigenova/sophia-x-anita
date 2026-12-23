// Sophia Loren × Anita (Fase 1: A Sala) & Banguela × Aspirador Robô (Fase 2: A Cozinha)
// Multi-Stage Pega-Pega Engine, Interactive Props, AI & Loop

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

  const hudP1 = document.getElementById('hud-p1');
  const hudP2 = document.getElementById('hud-p2');
  const hudNameP1 = document.getElementById('hud-name-p1');
  const hudNameP2 = document.getElementById('hud-name-p2');
  const badgeP1 = document.getElementById('badge-p1');
  const badgeP2 = document.getElementById('badge-p2');
  const scoreP1El = document.getElementById('score-p1');
  const scoreP2El = document.getElementById('score-p2');
  const dashP1El = document.getElementById('dash-p1');
  const dashP2El = document.getElementById('dash-p2');
  const timerEl = document.getElementById('timer-display');
  const statusEl = document.getElementById('hud-status');

  const portraitP1Ctx = document.getElementById('portrait-p1').getContext('2d');
  const portraitP2Ctx = document.getElementById('portrait-p2').getContext('2d');
  const hudAvatarP1Ctx = document.getElementById('hud-avatar-p1').getContext('2d');
  const hudAvatarP2Ctx = document.getElementById('hud-avatar-p2').getContext('2d');
  const winnerPortraitCtx = document.getElementById('winner-portrait').getContext('2d');

  function setTouchControlsVisible(visible) {
    touchLeft.classList.toggle('hidden', !visible);
    touchRight.classList.toggle('hidden', !visible);
  }

  // ==================== FLOOR PATTERNS ====================
  let salaFloorPattern = null;
  let cozinhaFloorPattern = null;

  function buildFloorPatterns() {
    // 1. Stage 1: Vintage Brazilian floral terracotta ceramic tiles
    const s1 = 76;
    const off1 = document.createElement('canvas');
    off1.width = s1;
    off1.height = s1;
    const o1 = off1.getContext('2d');
    const c = s1 / 2;

    o1.fillStyle = '#c88d5c';
    o1.fillRect(0, 0, s1, s1);
    o1.fillStyle = '#d39a69';
    o1.fillRect(2, 2, s1 - 4, s1 - 4);

    o1.fillStyle = '#6b3220';
    for (const [cx, cy] of [[0, 0], [s1, 0], [0, s1], [s1, s1]]) {
      o1.beginPath();
      o1.arc(cx, cy, 13, 0, Math.PI * 2);
      o1.fill();
      o1.beginPath();
      o1.arc(cx, cy, 7, 0, Math.PI * 2);
      o1.fillStyle = '#e7c594';
      o1.fill();
      o1.fillStyle = '#6b3220';
    }

    o1.beginPath();
    o1.arc(c, c, 27, 0, Math.PI * 2);
    o1.fillStyle = '#e8c796';
    o1.fill();
    o1.lineWidth = 1.6;
    o1.strokeStyle = '#733724';
    o1.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      o1.save();
      o1.translate(c, c);
      o1.rotate(a);
      o1.beginPath();
      o1.ellipse(13, 0, 10, 5.2, 0, 0, Math.PI * 2);
      o1.fillStyle = i % 2 === 0 ? '#5c281a' : '#854026';
      o1.fill();
      o1.beginPath();
      o1.ellipse(14, 0, 4.5, 2, 0, 0, Math.PI * 2);
      o1.fillStyle = '#d9a46c';
      o1.fill();
      o1.restore();
    }

    o1.beginPath();
    o1.arc(c, c, 7.5, 0, Math.PI * 2);
    o1.fillStyle = '#f0d4a4';
    o1.fill();
    o1.beginPath();
    o1.arc(c, c, 3.8, 0, Math.PI * 2);
    o1.fillStyle = '#5c281a';
    o1.fill();

    o1.strokeStyle = 'rgba(92, 52, 28, 0.45)';
    o1.lineWidth = 2;
    o1.strokeRect(0, 0, s1, s1);
    salaFloorPattern = ctx.createPattern(off1, 'repeat');

    // 2. Stage 2: Clean glossy white kitchen floor tiles ("O piso é branco")
    const s2 = 64;
    const off2 = document.createElement('canvas');
    off2.width = s2;
    off2.height = s2;
    const o2 = off2.getContext('2d');

    o2.fillStyle = '#f8f9fb';
    o2.fillRect(0, 0, s2, s2);
    // Subtle glossy ceramic tile highlight
    const g2 = o2.createLinearGradient(0, 0, s2, s2);
    g2.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    g2.addColorStop(1, 'rgba(232, 238, 244, 0.6)');
    o2.fillStyle = g2;
    o2.fillRect(2, 2, s2 - 4, s2 - 4);
    // Crisp soft-grey tile grout
    o2.strokeStyle = '#d8dfe8';
    o2.lineWidth = 2;
    o2.strokeRect(0, 0, s2, s2);
    cozinhaFloorPattern = ctx.createPattern(off2, 'repeat');
  }
  buildFloorPatterns();

  // ==================== STAGE & CHARACTER CONFIG ====================
  const CHAR_SPECS = {
    sophia: {
      id: 'sophia',
      name: 'Sophia Loren',
      coat: 'Tricolor • Elegante & Fofinha',
      stat1: 82,
      stat2Label: 'Bote / Pulo',
      stat2: 96,
      stat2Class: 'warm',
      perk: '✨ Pulo poderoso com maior alcance!',
      winSub: 'A rainha tricolor dominou a sala!',
      baseSpeed: 238,
      dashSpeed: 540,
      dashDuration: 0.24,
      dashCooldown: 2.35,
      grabRadius: 45,
      radius: 21,
      voice: 'cat_low',
    },
    anita: {
      id: 'anita',
      name: 'Anita',
      coat: 'Frajola • Ligeira & Sapeca',
      stat1: 96,
      stat2Label: 'Recarga',
      stat2: 94,
      stat2Class: 'mint',
      perk: '⚡ Mais rápida e recarrega o pulo voando!',
      winSub: 'A frajola mais veloz da casa deu um show!',
      baseSpeed: 258,
      dashSpeed: 515,
      dashDuration: 0.21,
      dashCooldown: 1.75,
      grabRadius: 40,
      radius: 19,
      voice: 'cat_high',
    },
    banguela: {
      id: 'banguela',
      name: 'Banguela',
      coat: 'Todo Preto & Gordinho • Fofão!',
      stat1: 80,
      stat2Label: 'Bote Pesado',
      stat2: 98,
      stat2Class: 'warm',
      perk: '🐾 Bote pesadão com super alcance!',
      winSub: 'O gatinho preto mais fofão mandou na cozinha!',
      baseSpeed: 235,
      dashSpeed: 548,
      dashDuration: 0.24,
      dashCooldown: 2.3,
      grabRadius: 46,
      radius: 22,
      voice: 'cat_low',
    },
    robo: {
      id: 'robo',
      name: 'Aspirador Robô',
      coat: 'Robô Limpador • Turbo Silencioso',
      stat1: 95,
      stat2Label: 'Recarga',
      stat2: 96,
      stat2Class: 'mint',
      perk: '🤖 Recarrega o turbo rápido e desliza liso!',
      winSub: 'Bip-bop! O aspirador robô varreu a concorrência!',
      baseSpeed: 256,
      dashSpeed: 520,
      dashDuration: 0.21,
      dashCooldown: 1.72,
      grabRadius: 41,
      radius: 21,
      voice: 'robot',
    },
  };

  const STAGES = {
    sala: {
      id: 'sala',
      titleHtml: 'Sophia Loren <span>×</span> Anita',
      subtitle: 'Um pega-pega caótico pela sala de casa! Escolha sua gata e mostre quem manda no sofá.',
      tip1: '🛏️ <strong>Cama:</strong> Suba na senhora para ela colocar <em>ração úmida</em> em 2 pires!',
      tip2: '🐟 <strong>Brinquedo Peixe:</strong> Pegue o peixinho de pelúcia para brincar e ganhar pontos!',
      chars: ['sophia', 'anita'],
      spawns: [{ x: 265, y: 290 }, { x: 665, y: 410 }],
      bed: { x: 300, y: 42, w: 355, h: 122 },
      obstacles: [
        { id: 'leather_sofa', type: 'leather_sofa', x: 28, y: 112, w: 146, h: 215 },
        { id: 'plaid_chair', type: 'plaid_chair', x: 28, y: 386, w: 126, h: 162 },
        { id: 'wood_cabinet', type: 'wood_cabinet', x: 790, y: 122, w: 122, h: 214 },
      ],
      turboPad: { kind: 'fountain', x: 842, y: 468, r: 28 },
      cardboardBox: { x: 380, y: 492, w: 68, h: 56 },
      toyStart: { kind: 'fish', x: 278, y: 432 },
      yarnStart: { x: 505, y: 380 },
    },
    cozinha: {
      id: 'cozinha',
      titleHtml: 'Banguela <span>×</span> Aspirador Robô',
      subtitle: 'Correria na cozinha de piso branco! Desvie do balcão e da mesa e pegue o ratinho de brinquedo.',
      tip1: '🍳 <strong>Cozinha:</strong> Corra entre a geladeira, fogão, pia, balcão e a mesa de 4 cadeiras!',
      tip2: '🐭 <strong>Ratinho de Brinquedo:</strong> Pegue o ratinho para brincar e ganhar pontos (pule para soltar)!',
      chars: ['banguela', 'robo'],
      spawns: [{ x: 260, y: 185 }, { x: 700, y: 455 }],
      bed: null,
      obstacles: [
        // Top-left fridge ("geladeira no canto superior esquerdo")
        { id: 'fridge', type: 'fridge', x: 30, y: 44, w: 124, h: 114 },
        // Top-right stove against upper wall ("no canto superior direito é o fogao encostado na parte de cima")
        { id: 'stove', type: 'stove', x: 616, y: 44, w: 146, h: 98 },
        // Right side sink & kitchen cabinets ("e na direita a pia e armarios de cozinha")
        { id: 'kitchen_sink', type: 'kitchen_sink', x: 816, y: 44, w: 114, h: 266 },
        // Divider counter separating upper kitchen & lower dining room ("divisória que é um balcao")
        { id: 'counter', type: 'counter', x: 168, y: 248, w: 506, h: 52 },
        // Dining table with 4 chairs after the counter ("após esse balcao tem uma mesa de 4 cadeira")
        { id: 'dining_table', type: 'dining_table', x: 344, y: 392, w: 236, h: 118 },
      ],
      turboPad: { kind: 'dock', x: 866, y: 468, r: 28 },
      cardboardBox: { x: 74, y: 486, w: 68, h: 56 },
      toyStart: { kind: 'mouse', x: 420, y: 185 },
      yarnStart: { x: 700, y: 348 },
    },
  };

  // Game settings
  let currentStageId = 'sala';
  let selectedSlot = 0; // 0 or 1 within current stage
  let gameMode = '1p'; // '1p' or '2p'
  let difficulty = 'normal';
  let state = 'menu';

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

  // Dynamic match entities
  let cats = [];
  let lady = null;
  let saucers = [];
  let yarn = null;
  let playToy = null; // Plush fish (Stage 1) OR Toy mouse (Stage 2)!
  let powerups = [];
  let laserDot = null;
  let particles = [];
  let pawPrints = [];
  let floatingTexts = [];
  let speechBubbles = [];
  let matchStats = { tags: 0, yarnBonks: 0, wetFoodServed: 0, wetFoodEaten: 0, toyPlays: 0, treatsEaten: 0 };

  function getStage() {
    return STAGES[currentStageId];
  }

  function playCharVoice(charSpec) {
    if (charSpec.voice === 'robot') GameAudio.playRobotBeep();
    else GameAudio.playMeow(charSpec.voice === 'cat_high');
  }

  function getBanter(actor, chasing) {
    if (actor.id === 'robo') {
      const chase = ['Bip-bop! Te peguei!', 'Modo Turbo! 🤖', 'Banguela detectado!', 'Aspirando tudo!'];
      const run = ['Desviando! Bip!', 'Recarregando! ⚡', 'Sensor ativado!', 'Nããão, meu fio!'];
      const pool = chasing ? chase : run;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    if (actor.id === 'banguela') {
      const chase = ['Miauuu! 🖤', 'Vem cá, robô!', 'Bote do gordinho!', 'Vou desligar você!'];
      const run = ['Sai, aspirador! 🙀', 'Socorro, tá me seguindo!', 'Olha o olé!', 'Zooooom!'];
      const pool = chasing ? chase : run;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    const chase = ['Te pego!', 'Vem cá!', 'Miauuu!', 'Não foge!', 'Quase peguei!'];
    const run = ['Haha, errou!', 'Vem pegar!', 'Nããão!', 'Olha o olé!', 'Zooooom!'];
    const pool = chasing ? chase : run;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function syncMenuUI() {
    const stage = getStage();
    const c1 = CHAR_SPECS[stage.chars[0]];
    const c2 = CHAR_SPECS[stage.chars[1]];

    document.getElementById('menu-title').innerHTML = stage.titleHtml;
    document.getElementById('menu-subtitle').textContent = stage.subtitle;
    document.getElementById('stage-tip-1').innerHTML = stage.tip1;
    document.getElementById('stage-tip-2').innerHTML = stage.tip2;

    // Card 1
    document.getElementById('card-name-p1').textContent = c1.name;
    document.getElementById('card-coat-p1').textContent = c1.coat;
    document.getElementById('stat1-p1').style.width = `${c1.stat1}%`;
    document.getElementById('stat2-label-p1').textContent = c1.stat2Label;
    document.getElementById('stat2-p1').style.width = `${c1.stat2}%`;
    document.getElementById('stat2-p1').className = `stat-fill ${c1.stat2Class}`;
    document.getElementById('card-perk-p1').textContent = c1.perk;

    // Card 2
    document.getElementById('card-name-p2').textContent = c2.name;
    document.getElementById('card-coat-p2').textContent = c2.coat;
    document.getElementById('stat1-p2').style.width = `${c2.stat1}%`;
    document.getElementById('stat2-label-p2').textContent = c2.stat2Label;
    document.getElementById('stat2-p2').style.width = `${c2.stat2}%`;
    document.getElementById('stat2-p2').className = `stat-fill ${c2.stat2Class}`;
    document.getElementById('card-perk-p2').textContent = c2.perk;

    // HUD & Final score labels
    hudNameP1.textContent = c1.name;
    hudNameP2.textContent = c2.name;
    document.getElementById('final-label-p1').textContent = c1.name;
    document.getElementById('final-label-p2').textContent = c2.name;

    // Update preview background to match selected stage!
    resetMatch();
  }

  function createActor(id, x, y, isIt, isAI, controlLabel) {
    const spec = CHAR_SPECS[id];
    return {
      ...spec,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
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
      turboPadCooldown: 0,
      toyPlayTimer: 0,
      pawTimer: 0,
      bubbleCooldown: 1.5,
      aiWanderAngle: Math.random() * Math.PI * 2,
      aiWanderTimer: 0,
      aiPath: [],
      aiCommitTimer: 0,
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
      state: 'sleeping',
      stateTimer: 0,
      cooldown: 0,
      carryingFood: false,
      wokenBy: null,
    };
  }

  function resetMatch() {
    const stage = getStage();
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
    matchStats = { tags: 0, yarnBonks: 0, wetFoodServed: 0, wetFoodEaten: 0, toyPlays: 0, treatsEaten: 0 };

    lady = stage.bed ? createLady() : null;

    const id0 = stage.chars[0];
    const id1 = stage.chars[1];
    const p0IsIt = selectedSlot !== 0;
    const p1IsIt = !p0IsIt;
    const p0AI = gameMode === '1p' && selectedSlot !== 0;
    const p1AI = gameMode === '1p' && selectedSlot !== 1;
    const p0Label = gameMode === '2p' ? 'WASD' : (p0AI ? 'IA' : 'Você');
    const p1Label = gameMode === '2p' ? 'Setas' : (p1AI ? 'IA' : 'Você');

    cats = [
      createActor(id0, stage.spawns[0].x, stage.spawns[0].y, p0IsIt, p0AI, p0Label),
      createActor(id1, stage.spawns[1].x, stage.spawns[1].y, p1IsIt, p1AI, p1Label),
    ];
    cats[1].angle = Math.PI;

    yarn = {
      x: stage.yarnStart.x,
      y: stage.yarnStart.y,
      vx: 0,
      vy: 0,
      r: 14,
      rot: 0,
      lastKickedBy: null,
      kickGrace: 0,
    };

    playToy = {
      kind: stage.toyStart.kind, // 'fish' in Sala, 'mouse' in Cozinha!
      x: stage.toyStart.x,
      y: stage.toyStart.y,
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
    say(chaser, chaser.id === 'robo' ? 'Bip-bop! Vou te pegar! 🤖' : 'Vou te pegar! 🐾', 2.2);
    say(runner, runner.id === 'robo' ? 'Modo fuga ativado! 💨' : 'Tenta a sorte! 💨', 2.2);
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
    if (cat.toyPlayTimer > 0 && playToy && playToy.holderId === cat.id) {
      releasePlayToy(cat, false);
    }
    if (cat.id === 'robo') GameAudio.playRobotBeep();
    else GameAudio.playDash();
    spawnParticles(cat.x, cat.y + 8, cat.id === 'robo' ? '#7ef2f6' : '#fff2d9', 10, 110);
  }

  function releasePlayToy(cat, finishedNaturally) {
    if (!playToy || playToy.holderId !== cat.id) return;
    const tossAngle = cat.angle + (Math.random() - 0.5) * 0.9;
    playToy.holderId = null;
    playToy.lastHolderId = cat.id;
    playToy.cooldown = 4.5;
    playToy.playTimer = 0;
    playToy.vx = Math.cos(tossAngle) * 240;
    playToy.vy = Math.sin(tossAngle) * 240;
    cat.toyPlayTimer = 0;
    if (finishedNaturally) {
      cat.score += 25;
      cat.dashReady = 0;
      cat.turboTimer = 1.5;
      if (playToy.kind === 'mouse') {
        GameAudio.playMouseSqueak();
        addFloatingText(cat.x, cat.y - 26, '+25 Ratinho Feliz! 🐭', '#ff9ecd');
        spawnParticles(playToy.x, playToy.y, '#ff9ecd', 14, 150);
      } else {
        GameAudio.playFishSqueak();
        addFloatingText(cat.x, cat.y - 26, '+25 Peixinho Feliz! 🐟', '#5ce1e6');
        spawnParticles(playToy.x, playToy.y, '#ff9f43', 14, 150);
      }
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
    const padTop = 44;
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

  // Stage 1 only: Lady on the Bed & Wet Food Serving Routine
  function updateLady(dt) {
    const bed = getStage().bed;
    if (!lady || !bed) return;
    if (lady.cooldown > 0) lady.cooldown = Math.max(0, lady.cooldown - dt);

    if (lady.state === 'sleeping') {
      if (lady.cooldown <= 0) {
        for (const cat of cats) {
          const onBed =
            cat.x > bed.x + 12 &&
            cat.x < bed.x + bed.w - 12 &&
            cat.y > bed.y + 8 &&
            cat.y < bed.y + bed.h - 4;
          const nearHer = Math.hypot(cat.x - (lady.x + 18), cat.y - lady.y) < 76;
          if (onBed && nearHer) {
            lady.state = 'waking';
            lady.stateTimer = 0.72;
            lady.wokenBy = cat;
            cat.score += 15;
            GameAudio.playWakeUp();
            playCharVoice(cat);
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

    for (let i = saucers.length - 1; i >= 0; i--) {
      if (!saucers[i].full) {
        saucers[i].fadeTimer -= dt;
        if (saucers[i].fadeTimer <= 0) saucers.splice(i, 1);
      }
    }
  }

  // ==================== REAL GRID BFS PATHFINDING FOR AI ====================
  const GRID_CELL = 30;
  const GRID_COLS = Math.floor(W / GRID_CELL); // 32
  const GRID_ROWS = Math.floor(H / GRID_CELL); // 20
  let navGrid = null;
  let navGridStage = null;

  function buildNavGrid(stageId) {
    const stage = STAGES[stageId];
    const grid = new Uint8Array(GRID_COLS * GRID_ROWS);
    const pad = 21;
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      const cy = gy * GRID_CELL + GRID_CELL / 2;
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const cx = gx * GRID_CELL + GRID_CELL / 2;
        let blocked = cx < 46 || cx > W - 46 || cy < 62 || cy > H - 38;
        if (!blocked) {
          for (const ob of stage.obstacles) {
            if (cx > ob.x - pad && cx < ob.x + ob.w + pad && cy > ob.y - pad && cy < ob.y + ob.h + pad) {
              blocked = true;
              break;
            }
          }
        }
        grid[gy * GRID_COLS + gx] = blocked ? 1 : 0;
      }
    }
    navGrid = grid;
    navGridStage = stageId;
  }

  function findNearestWalkableCell(gx, gy) {
    gx = Math.max(0, Math.min(GRID_COLS - 1, gx));
    gy = Math.max(0, Math.min(GRID_ROWS - 1, gy));
    if (navGrid[gy * GRID_COLS + gx] === 0) return { gx, gy };
    for (let r = 1; r <= 6; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS) {
            if (navGrid[ny * GRID_COLS + nx] === 0) return { gx: nx, gy: ny };
          }
        }
      }
    }
    return { gx, gy };
  }

  function segmentIntersectsRect(x1, y1, x2, y2, rect, pad = 18) {
    const minX = rect.x - pad;
    const maxX = rect.x + rect.w + pad;
    const minY = rect.y - pad;
    const maxY = rect.y + rect.h + pad;
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const checks = [
      [-dx, x1 - minX],
      [dx, maxX - x1],
      [-dy, y1 - minY],
      [dy, maxY - y1],
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-6) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2, obstacles, pad = 18) {
    for (const ob of obstacles) {
      if (segmentIntersectsRect(x1, y1, x2, y2, ob, pad)) return false;
    }
    return true;
  }

  // Shortest path via 8-directional BFS (zero corners clipped!)
  function computeGridPath(sx, sy, gxWorld, gyWorld) {
    if (navGridStage !== currentStageId || !navGrid) {
      buildNavGrid(currentStageId);
    }
    const start = findNearestWalkableCell(Math.floor(sx / GRID_CELL), Math.floor(sy / GRID_CELL));
    const goal = findNearestWalkableCell(Math.floor(gxWorld / GRID_CELL), Math.floor(gyWorld / GRID_CELL));
    const startIdx = start.gy * GRID_COLS + start.gx;
    const goalIdx = goal.gy * GRID_COLS + goal.gx;
    if (startIdx === goalIdx) return [{ x: gxWorld, y: gyWorld }];

    const total = GRID_COLS * GRID_ROWS;
    const visited = new Uint8Array(total);
    const parent = new Int16Array(total);
    parent.fill(-1);
    const queue = new Int16Array(total);
    let head = 0;
    let tail = 0;

    visited[startIdx] = 1;
    queue[tail++] = startIdx;

    // 4 cardinal + 4 diagonal (diagonal only allowed if both adjacent cardinals are open!)
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1],
    ];

    let found = false;
    while (head < tail) {
      const cur = queue[head++];
      if (cur === goalIdx) {
        found = true;
        break;
      }
      const cx = cur % GRID_COLS;
      const cy = (cur / GRID_COLS) | 0;

      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= GRID_COLS || ny < 0 || ny >= GRID_ROWS) continue;
        const nIdx = ny * GRID_COLS + nx;
        if (visited[nIdx] || navGrid[nIdx] === 1) continue;
        if (dx !== 0 && dy !== 0) {
          if (navGrid[cy * GRID_COLS + nx] === 1 || navGrid[ny * GRID_COLS + cx] === 1) continue;
        }
        visited[nIdx] = 1;
        parent[nIdx] = cur;
        queue[tail++] = nIdx;
      }
    }

    if (!found) return [{ x: gxWorld, y: gyWorld }];

    const path = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      const px = (cur % GRID_COLS) * GRID_CELL + GRID_CELL / 2;
      const py = ((cur / GRID_COLS) | 0) * GRID_CELL + GRID_CELL / 2;
      path.push({ x: px, y: py });
      cur = parent[cur];
    }
    path.reverse();
    path.push({ x: gxWorld, y: gyWorld });
    return path;
  }

  function getNextSteerPoint(cat, goalX, goalY, obstacles, dt) {
    // Fast path: direct clear line-of-sight! Immediately cancel any detour and chase directly.
    if (hasLineOfSight(cat.x, cat.y, goalX, goalY, obstacles, cat.radius + 4)) {
      cat.aiPath = [];
      cat.aiCommitTimer = 0;
      return { x: goalX, y: goalY, blocked: false };
    }

    if (cat.aiCommitTimer > 0) cat.aiCommitTimer = Math.max(0, cat.aiCommitTimer - dt);

    // Drop waypoints we've already reached
    while (cat.aiPath && cat.aiPath.length > 1 && Math.hypot(cat.aiPath[0].x - cat.x, cat.aiPath[0].y - cat.y) < 26) {
      cat.aiPath.shift();
    }

    // Check if our committed detour around the obstacle is still valid
    // (Prevents flip-flopping left/right when the player wiggles on the other side of the counter!)
    const pathEnd = cat.aiPath && cat.aiPath.length > 0 ? cat.aiPath[cat.aiPath.length - 1] : null;
    const goalDriftedFar = !pathEnd || Math.hypot(pathEnd.x - goalX, pathEnd.y - goalY) > 280;

    if (!cat.aiPath || cat.aiPath.length <= 1 || cat.aiCommitTimer <= 0 || goalDriftedFar) {
      cat.aiPath = computeGridPath(cat.x, cat.y, goalX, goalY);
      cat.aiCommitTimer = 2.4;
    }

    // String-pull: skip ahead to the farthest waypoint along the committed path with clear LOS
    let target = cat.aiPath[0] || { x: goalX, y: goalY };
    for (let i = Math.min(cat.aiPath.length - 1, 5); i >= 1; i--) {
      const wp = cat.aiPath[i];
      if (hasLineOfSight(cat.x, cat.y, wp.x, wp.y, obstacles, cat.radius + 2)) {
        target = wp;
        break;
      }
    }
    return { x: target.x, y: target.y, blocked: true };
  }

  function getAIInput(cat, other, dt) {
    const stage = getStage();
    const diffMul = difficulty === 'easy' ? 0.78 : difficulty === 'hard' ? 1.04 : 0.92;
    let wantDash = false;
    let goalX = null;
    let goalY = null;

    if (laserDot && laserDot.ownerId !== cat.id) {
      const wp = getNextSteerPoint(cat, laserDot.x, laserDot.y, stage.obstacles, dt);
      const dx = wp.x - cat.x;
      const dy = wp.y - cat.y;
      const dist = Math.hypot(dx, dy) || 1;
      return {
        x: (dx / dist) * diffMul,
        y: (dy / dist) * diffMul,
        dash: !wp.blocked && dist < 130 && Math.random() < 0.05,
      };
    }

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
      goalX = bestSaucer.x;
      goalY = bestSaucer.y;
    } else if (
      playToy &&
      !playToy.holderId &&
      (playToy.cooldown <= 0 || playToy.lastHolderId !== cat.id) &&
      Math.hypot(playToy.x - cat.x, playToy.y - cat.y) < 135 &&
      distToOther > 160 &&
      !cat.isIt
    ) {
      goalX = playToy.x;
      goalY = playToy.y;
    } else if (cat.isIt) {
      if (bestPowerup && bestPDist < 120 && distToOther > 170) {
        goalX = bestPowerup.x;
        goalY = bestPowerup.y;
      } else {
        const lead = difficulty === 'hard' ? 0.22 : difficulty === 'normal' ? 0.12 : 0.0;
        goalX = Math.max(55, Math.min(W - 55, other.x + other.vx * lead));
        goalY = Math.max(65, Math.min(H - 50, other.y + other.vy * lead));
      }
    } else {
      if (bestPowerup && distToOther > 170) {
        goalX = bestPowerup.x;
        goalY = bestPowerup.y;
      } else {
        // Fleeing: pick the farthest open quadrant / corner away from chaser so AI loops cleanly around the room!
        const fleeSpots = [
          { x: 105, y: 195 },
          { x: 520, y: 195 },
          { x: 745, y: 195 },
          { x: 105, y: 350 },
          { x: 745, y: 350 },
          { x: 215, y: 520 },
          { x: 735, y: 520 },
        ];
        let bestSpot = fleeSpots[0];
        let bestScore = -Infinity;
        for (const sp of fleeSpots) {
          const distFromChaser = Math.hypot(sp.x - other.x, sp.y - other.y);
          const distFromSelf = Math.hypot(sp.x - cat.x, sp.y - cat.y);
          // Prefer spots far from chaser that aren't right behind the chaser
          const score = distFromChaser - distFromSelf * 0.28 + Math.sin(globalTime * 0.9 + sp.x) * 35;
          if (score > bestScore) {
            bestScore = score;
            bestSpot = sp;
          }
        }
        goalX = bestSpot.x;
        goalY = bestSpot.y;

        if (distToOther < 130 && cat.dashReady <= 0) {
          wantDash = Math.random() < (difficulty === 'easy' ? 0.03 : 0.12);
        }
      }
    }

    const routed = getNextSteerPoint(cat, goalX, goalY, stage.obstacles, dt);
    const tx = routed.x - cat.x;
    const ty = routed.y - cat.y;

    // Only dash to catch when there is direct clear line-of-sight!
    if (cat.isIt && !routed.blocked && distToOther < 165 && distToOther > 52 && cat.dashReady <= 0) {
      wantDash = Math.random() < (difficulty === 'easy' ? 0.03 : 0.09);
    }

    const len = Math.hypot(tx, ty) || 1;
    return {
      x: (tx / len) * diffMul,
      y: (ty / len) * diffMul,
      dash: wantDash,
    };
  }

  function getPlayerInput(cat, slotIndex) {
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
      if (slotIndex === 0) {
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
    const stage = getStage();
    const kinds = ['catnip', 'treat', 'laser'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];

    for (let tries = 0; tries < 30; tries++) {
      const px = 110 + Math.random() * (W - 220);
      const py = 140 + Math.random() * (H - 210);
      let blocked = false;
      for (const ob of stage.obstacles) {
        if (px > ob.x - 30 && px < ob.x + ob.w + 30 && py > ob.y - 30 && py < ob.y + ob.h + 30) {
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

    const stage = getStage();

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
      laserDot.x = Math.max(165, Math.min(W - 165, laserDot.x));
      laserDot.y = Math.max(155, Math.min(H - 70, laserDot.y));
      if (laserDot.timer <= 0) laserDot = null;
    }

    updateLady(dt);

    for (let i = 0; i < cats.length; i++) {
      const cat = cats[i];
      const other = cats[1 - i];

      if (cat.dashReady > 0) cat.dashReady = Math.max(0, cat.dashReady - dt);
      if (cat.dashActive > 0) cat.dashActive = Math.max(0, cat.dashActive - dt);
      if (cat.stunTimer > 0) cat.stunTimer = Math.max(0, cat.stunTimer - dt);
      if (cat.catnipTimer > 0) cat.catnipTimer = Math.max(0, cat.catnipTimer - dt);
      if (cat.turboTimer > 0) cat.turboTimer = Math.max(0, cat.turboTimer - dt);
      if (cat.turboPadCooldown > 0) cat.turboPadCooldown = Math.max(0, cat.turboPadCooldown - dt);
      if (cat.boxCooldown > 0) cat.boxCooldown = Math.max(0, cat.boxCooldown - dt);
      if (cat.bubbleCooldown > 0) cat.bubbleCooldown = Math.max(0, cat.bubbleCooldown - dt);

      if (!cat.isIt) {
        cat.score += 10 * dt;
      }

      if (cat.stunTimer > 0) {
        cat.vx *= 0.85;
        cat.vy *= 0.85;
      } else {
        const input = cat.isAI ? getAIInput(cat, other, dt) : getPlayerInput(cat, i);
        if (input.dash) {
          triggerDash(cat, input.x, input.y);
        }

        let speedMul = 1;
        if (cat.isIt) speedMul *= 1.05;
        if (cat.catnipTimer > 0) speedMul *= 1.36;
        if (cat.turboTimer > 0) speedMul *= 1.24;
        if (cat.toyPlayTimer > 0) speedMul *= 0.24;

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
      for (const ob of stage.obstacles) {
        resolveCircleRect(cat, ob, false);
      }

      // Trail (paw prints for cats, clean turquoise sparkle trail for Robot Vacuum!)
      const spd = Math.hypot(cat.vx, cat.vy);
      if (spd > 75 && cat.hiddenTimer <= 0) {
        cat.pawTimer -= dt;
        if (cat.pawTimer <= 0) {
          pawPrints.push({
            x: cat.x,
            y: cat.y + 12,
            angle: cat.angle,
            life: 1.3,
            isRobot: cat.id === 'robo',
            color:
              cat.catnipTimer > 0
                ? `hsl(${(globalTime * 300) % 360}, 85%, 60%)`
                : cat.id === 'robo'
                ? 'rgba(56, 200, 216, 0.35)'
                : currentStageId === 'cozinha'
                ? 'rgba(40, 46, 56, 0.22)'
                : 'rgba(65, 38, 20, 0.24)',
          });
          cat.pawTimer = cat.dashActive > 0 ? 0.05 : 0.14;
        }
      }

      // Stage 1: Eating Wet Food from the 2 Saucers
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

      // Cardboard Box Stealth
      const box = stage.cardboardBox;
      const inBox =
        cat.x > box.x &&
        cat.x < box.x + box.w &&
        cat.y > box.y &&
        cat.y < box.y + box.h;
      if (inBox && cat.boxCooldown <= 0 && !cat.isIt) {
        if (cat.hiddenTimer <= 0) {
          cat.hiddenTimer = 2.4;
          say(cat, cat.id === 'robo' ? 'Modo furtivo! 📦' : 'Ninguém me vê! 📦', 1.6);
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

      // Interactive Turbo Pad (Water Fountain in Sala, Charging Dock in Cozinha!)
      const pad = stage.turboPad;
      if (cat.turboPadCooldown <= 0 && Math.hypot(cat.x - pad.x, cat.y - pad.y) < pad.r + cat.radius) {
        cat.turboTimer = 1.9;
        cat.turboPadCooldown = 4.5;
        if (pad.kind === 'dock') {
          GameAudio.playRobotBeep();
          spawnParticles(pad.x, pad.y, '#38c8d8', 12, 130);
          addFloatingText(pad.x - 20, pad.y - 24, 'Carga Turbo! ⚡', '#38c8d8');
        } else {
          GameAudio.playPowerup('treat');
          spawnParticles(pad.x, pad.y, '#88e3eb', 12, 120);
          addFloatingText(pad.x - 16, pad.y - 24, 'Água fresquinha! 💧', '#7ee5f0');
        }
      }

      // Power-ups pickup
      for (let pIdx = powerups.length - 1; pIdx >= 0; pIdx--) {
        const p = powerups[pIdx];
        if (Math.hypot(cat.x - p.x, cat.y - p.y) < cat.radius + p.r + 4) {
          if (p.kind === 'catnip') {
            cat.catnipTimer = 4.8;
            GameAudio.playPowerup('catnip');
            say(cat, cat.id === 'robo' ? 'OVERCLOCK!! ⚡✨' : 'ZOOMIES!! 🌿✨', 1.9);
            addFloatingText(p.x, p.y - 16, cat.id === 'robo' ? 'TURBO MAX! ⚡' : 'CATNIP! +Velocidade', '#4ea885');
            spawnParticles(p.x, p.y, '#6ee7b7', 18, 170);
          } else if (p.kind === 'treat') {
            cat.score += 35;
            cat.dashReady = 0;
            matchStats.treatsEaten++;
            GameAudio.playPowerup('treat');
            say(cat, cat.id === 'robo' ? 'Bateria 100%! 🔋' : 'Delícia! 🐟', 1.5);
            addFloatingText(p.x, p.y - 16, '+35 Bônus!', '#f2994a');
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
            addFloatingText(p.x, p.y - 16, 'Laser Ativado! 🔴', '#ff6b6b');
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
      for (const ob of stage.obstacles) {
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
            say(cat, cat.id === 'robo' ? 'Erro! Enroscou lã! 🧶' : 'Ai! O novelo! 🧶', 1.4);
            addFloatingText(cat.x, cat.y - 26, '+20 Novelo!', '#e5598a');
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

    // Update interactive Plush Toy (Fish in Sala, Toy Mouse in Cozinha!)
    if (playToy) {
      if (playToy.cooldown > 0) playToy.cooldown = Math.max(0, playToy.cooldown - dt);

      if (playToy.holderId) {
        const holder = cats.find((c) => c.id === playToy.holderId);
        if (!holder || holder.stunTimer > 0) {
          if (holder) releasePlayToy(holder, false);
          else playToy.holderId = null;
        } else {
          playToy.playTimer -= dt;
          holder.toyPlayTimer = Math.max(0, playToy.playTimer);
          holder.score += 18 * dt;

          const faceDir = Math.cos(holder.angle) < -0.15 ? -1 : 1;
          const batOffset = Math.sin(globalTime * 22) * 5;
          playToy.x = holder.x + faceDir * (19 + batOffset);
          playToy.y = holder.y + 8 + Math.cos(globalTime * 18) * 3;
          playToy.angle = Math.sin(globalTime * 26) * 0.55;

          playToy.sparkleTimer -= dt;
          if (playToy.sparkleTimer <= 0) {
            const pCol =
              playToy.kind === 'mouse'
                ? Math.random() < 0.5 ? '#ff9ecd' : '#a8b5c6'
                : Math.random() < 0.5 ? '#5ce1e6' : '#ff9f43';
            spawnParticles(playToy.x, playToy.y, pCol, 3, 75);
            playToy.sparkleTimer = 0.24;
          }

          if (playToy.playTimer <= 0) {
            releasePlayToy(holder, true);
          }
        }
      } else {
        playToy.x += playToy.vx * dt;
        playToy.y += playToy.vy * dt;
        playToy.vx *= Math.pow(0.92, dt * 60);
        playToy.vy *= Math.pow(0.92, dt * 60);
        if (Math.hypot(playToy.vx, playToy.vy) > 15) {
          playToy.angle += 0.14;
        }
        keepInsideWalls(playToy, true);
        for (const ob of stage.obstacles) {
          resolveCircleRect(playToy, ob, true);
        }

        for (const cat of cats) {
          if (cat.stunTimer > 0) continue;
          if (playToy.cooldown > 0 && playToy.lastHolderId === cat.id) continue;
          if (Math.hypot(cat.x - playToy.x, cat.y - playToy.y) < cat.radius + playToy.r + 3) {
            playToy.holderId = cat.id;
            playToy.playTimer = 2.4;
            cat.toyPlayTimer = 2.4;
            matchStats.toyPlays++;
            if (playToy.kind === 'mouse') {
              GameAudio.playMouseSqueak();
              const lines =
                cat.id === 'robo'
                  ? ['Ratinho detectado! 🐭🤖', 'Analisando ratinho! 🐭']
                  : ['Ratinho! 🐭💕', 'Peguei o rato! 🐭', 'Squeak squeak! 😻'];
              say(cat, lines[Math.floor(Math.random() * lines.length)], 1.9);
              addFloatingText(cat.x, cat.y - 26, 'Brincando com o ratinho! 🐭', '#ff85be');
              spawnParticles(playToy.x, playToy.y, '#ff9ecd', 12, 130);
            } else {
              GameAudio.playFishSqueak();
              const lines = ['Peixinho! 🐟💕', 'Chuta-chuta! 🐟', 'Meu peixinho! 😻'];
              say(cat, lines[Math.floor(Math.random() * lines.length)], 1.9);
              addFloatingText(cat.x, cat.y - 26, 'Brincando com o peixe! 🐟', '#7ef2f6');
              spawnParticles(playToy.x, playToy.y, '#5ce1e6', 12, 130);
            }
            break;
          }
        }
      }
    }

    // Check TAG collision!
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
      if (runner.toyPlayTimer > 0) releasePlayToy(runner, false);
      if (chaser.toyPlayTimer > 0) releasePlayToy(chaser, false);
      tagCooldown = 1.35;
      matchStats.tags++;
      screenShake = 10;

      const ang = Math.atan2(chaser.y - runner.y, chaser.x - runner.x);
      chaser.vx = Math.cos(ang) * 280;
      chaser.vy = Math.sin(ang) * 280;

      if (chaser.id === 'robo') GameAudio.playRobotBeep();
      GameAudio.playTag();
      spawnParticles((chaser.x + runner.x) / 2, (chaser.y + runner.y) / 2, '#f2b705', 22, 210);
      spawnParticles((chaser.x + runner.x) / 2, (chaser.y + runner.y) / 2, '#e55959', 14, 170);
      addFloatingText(chaser.x, chaser.y - 30, 'TE PEGUEI! +55 🐾', '#ff6b6b');
      say(chaser, chaser.id === 'robo' ? 'Alvo capturado! 🤖' : 'Te peguei! 😸', 1.7);
      say(runner, runner.id === 'robo' ? 'Invertendo rota! 🤖' : 'Agora você vai ver! 😼', 1.7);
      setStatus(`${runner.name} está pegando agora!`);
    } else if (Math.random() < 0.004 && distBetween < 180) {
      const talker = Math.random() < 0.5 ? chaser : runner;
      if (talker.bubbleCooldown <= 0) {
        say(talker, getBanter(talker, talker.isIt), 1.4);
        talker.bubbleCooldown = 5.5;
      }
    }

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
    const p1 = cats[0];
    const p2 = cats[1];

    scoreP1El.textContent = Math.floor(p1.score);
    scoreP2El.textContent = Math.floor(p2.score);

    const p1Pct = Math.max(0, Math.min(100, (1 - p1.dashReady / p1.dashCooldown) * 100));
    const p2Pct = Math.max(0, Math.min(100, (1 - p2.dashReady / p2.dashCooldown) * 100));
    dashP1El.style.width = `${p1Pct}%`;
    dashP2El.style.width = `${p2Pct}%`;

    badgeP1.textContent = p1.isIt ? '🐾 PEGANDO' : '💨 FUGINDO';
    badgeP1.className = `role-badge ${p1.isIt ? 'pegando' : 'fugindo'}`;
    hudP1.className = `hud-card hud-p1 ${p1.isIt ? 'is-it' : 'is-runner'}`;

    badgeP2.textContent = p2.isIt ? '🐾 PEGANDO' : '💨 FUGINDO';
    badgeP2.className = `role-badge ${p2.isIt ? 'pegando' : 'fugindo'}`;
    hudP2.className = `hud-card hud-p2 ${p2.isIt ? 'is-it' : 'is-runner'}`;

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

    const p1 = cats[0];
    const p2 = cats[1];
    const s1 = Math.floor(p1.score);
    const s2 = Math.floor(p2.score);
    const tie = s1 === s2;
    const winner = s1 >= s2 ? p1 : p2;
    winnerId = winner.id;

    document.getElementById('final-p1').textContent = s1;
    document.getElementById('final-p2').textContent = s2;

    const titleEl = document.getElementById('gameover-title');
    const subEl = document.getElementById('gameover-subtitle');
    if (tie) {
      titleEl.textContent = 'Empate! 🐾';
      subEl.textContent = `${p1.name} e ${p2.name} empataram na disputa!`;
    } else {
      titleEl.textContent = `${winner.name} venceu! 👑`;
      subEl.textContent = winner.winSub;
    }

    if (currentStageId === 'sala') {
      document.getElementById('match-highlights').textContent =
        `🐾 ${matchStats.tags} pegadas • 🥫 ${matchStats.wetFoodEaten} pires de sachê • 🐟 ${matchStats.toyPlays} peixinhos • 🧶 ${matchStats.yarnBonks} noveladas`;
    } else {
      document.getElementById('match-highlights').textContent =
        `🐾 ${matchStats.tags} pegadas • 🐭 ${matchStats.toyPlays} ratinhos • 🧶 ${matchStats.yarnBonks} noveladas • 🐟 ${matchStats.treatsEaten} bônus`;
    }

    screenGameover.classList.remove('hidden');
  }

  // ==================== RENDERING ====================
  function drawStage() {
    if (currentStageId === 'cozinha') {
      drawKitchenStage();
    } else {
      drawLivingRoomStage();
    }
  }

  function drawPawPrints() {
    for (const p of pawPrints) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      if (p.isRobot) {
        // Clean little vacuum shimmer dots
        ctx.beginPath();
        ctx.arc(0, -5, 2.2, 0, Math.PI * 2);
        ctx.arc(0, 5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.arc(5, -3.5, 1.8, 0, Math.PI * 2);
        ctx.arc(6.5, 0, 1.8, 0, Math.PI * 2);
        ctx.arc(5, 3.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawCardboardBox(b) {
    ctx.save();
    ctx.fillStyle = 'rgba(35, 20, 10, 0.18)';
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
  }

  // -------------------- STAGE 1: A SALA (ORIGINAL PHOTO) --------------------
  function drawLivingRoomStage() {
    const stage = STAGES.sala;
    ctx.fillStyle = salaFloorPattern || '#c88d5c';
    ctx.fillRect(0, 0, W, H);

    const vig = ctx.createRadialGradient(W / 2, H / 2 + 20, 140, W / 2, H / 2, 620);
    vig.addColorStop(0, 'rgba(255, 244, 224, 0.04)');
    vig.addColorStop(1, 'rgba(32, 16, 10, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Walls
    ctx.fillStyle = '#d8d4da';
    ctx.fillRect(0, 0, W, 42);
    ctx.fillRect(0, 0, 26, H);
    ctx.fillRect(W - 26, 0, 26, H);
    ctx.fillRect(0, H - 18, W, 18);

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

    // Outlet & wooden-framed mirror
    ctx.fillStyle = '#ece8df';
    ctx.strokeStyle = '#b4ada2';
    ctx.lineWidth = 1.2;
    ctx.fillRect(320, 14, 10, 15);
    ctx.strokeRect(320, 14, 10, 15);

    ctx.save();
    ctx.fillStyle = '#7b533b';
    ctx.fillRect(458, 4, 62, 33);
    ctx.fillStyle = '#cad2d9';
    ctx.fillRect(463, 8, 52, 25);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.moveTo(468, 8);
    ctx.lineTo(484, 8);
    ctx.lineTo(472, 33);
    ctx.lineTo(463, 33);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Left window + daylight
    ctx.save();
    ctx.fillStyle = '#606865';
    ctx.fillRect(2, 52, 22, 134);
    ctx.fillStyle = '#eef7d4';
    ctx.fillRect(6, 58, 16, 122);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let wy = 72; wy < 176; wy += 20) {
      ctx.beginPath();
      ctx.moveTo(6, wy);
      ctx.lineTo(22, wy);
      ctx.stroke();
    }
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

    // Wall-mounted TV
    ctx.save();
    ctx.fillStyle = '#1d1e22';
    ctx.beginPath();
    ctx.roundRect(W - 22, 138, 16, 168, 4);
    ctx.fill();
    ctx.fillStyle = '#363942';
    ctx.fillRect(W - 20, 146, 5, 152);
    ctx.strokeStyle = '#2d2d30';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(W - 18, 290);
    ctx.quadraticCurveTo(W - 34, 345, W - 26, 405);
    ctx.stroke();
    ctx.restore();

    drawBed(stage.bed);
    drawPawPrints();
    drawWaterFountain(stage.turboPad);
    drawCardboardBox(stage.cardboardBox);
    for (const ob of stage.obstacles) drawFurniture(ob);
    drawSaucers();
  }

  // -------------------- STAGE 2: A COZINHA (WHITE FLOOR!) --------------------
  function drawKitchenStage() {
    const stage = STAGES.cozinha;

    // 1. Clean glossy WHITE tile floor!
    ctx.fillStyle = cozinhaFloorPattern || '#f7f9fb';
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp kitchen lighting
    const vig = ctx.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 640);
    vig.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    vig.addColorStop(1, 'rgba(130, 145, 165, 0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 2. Clean tiled kitchen walls (soft pale ice-white & light tile border)
    ctx.fillStyle = '#e5ebf1';
    ctx.fillRect(0, 0, W, 42);
    ctx.fillRect(0, 0, 26, H);
    ctx.fillRect(W - 26, 0, 26, H);
    ctx.fillRect(0, H - 18, W, 18);

    // Subtle kitchen wall backsplash tiles on top wall
    ctx.strokeStyle = '#cfd8e2';
    ctx.lineWidth = 1.2;
    for (let x = 26; x < W - 26; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 42);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(26, 21);
    ctx.lineTo(W - 26, 21);
    ctx.stroke();

    // Baseboard trim
    ctx.strokeStyle = '#b4c0ce';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, 42);
    ctx.lineTo(W - 26, 42);
    ctx.moveTo(26, 42);
    ctx.lineTo(26, H - 18);
    ctx.moveTo(W - 26, 42);
    ctx.lineTo(W - 26, H - 18);
    ctx.stroke();

    // Kitchen wall clock above the cooking area
    ctx.save();
    ctx.beginPath();
    ctx.arc(385, 21, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#4a5568';
    ctx.stroke();
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(385, 21);
    ctx.lineTo(385, 12);
    ctx.moveTo(385, 21);
    ctx.lineTo(392, 23);
    ctx.stroke();
    ctx.restore();

    drawPawPrints();
    drawRobotDock(stage.turboPad);
    drawCardboardBox(stage.cardboardBox);
    for (const ob of stage.obstacles) drawKitchenFurniture(ob);
  }

  function drawRobotDock(dock) {
    ctx.save();
    ctx.translate(dock.x, dock.y);
    ctx.beginPath();
    ctx.arc(2, 4, dock.r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 40, 52, 0.16)';
    ctx.fill();

    // Sleek dark charging dock pad against the lower-right wall
    ctx.fillStyle = '#2b323d';
    ctx.beginPath();
    ctx.roundRect(-24, -26, 48, 52, 12);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#181c23';
    ctx.stroke();

    // Glowing cyan charging contacts & pulsing ring
    const pulse = 0.55 + Math.sin(globalTime * 5) * 0.35;
    ctx.fillStyle = `rgba(56, 200, 216, ${pulse})`;
    ctx.beginPath();
    ctx.arc(-4, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡', -4, 1);

    ctx.font = '800 9px Nunito, sans-serif';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2.6;
    ctx.strokeText('BASE ⚡', 0, dock.r + 14);
    ctx.fillStyle = '#fffbf4';
    ctx.fillText('BASE ⚡', 0, dock.r + 14);
    ctx.restore();
  }

  function drawKitchenFurniture(ob) {
    ctx.save();
    // Crisp floor shadow on white tiles
    ctx.fillStyle = 'rgba(40, 52, 68, 0.18)';
    ctx.beginPath();
    ctx.roundRect(ob.x + 5, ob.y + 7, ob.w, ob.h, 10);
    ctx.fill();

    if (ob.type === 'fridge') {
      // GELADEIRA (Top-Left Stainless Steel / Inox Fridge)
      const grad = ctx.createLinearGradient(ob.x, ob.y, ob.x + ob.w, ob.y + ob.h);
      grad.addColorStop(0, '#dde4ec');
      grad.addColorStop(0.5, '#c4cfd9');
      grad.addColorStop(1, '#aebac7');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 10);
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#687687';
      ctx.stroke();

      // Top glossy sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.roundRect(ob.x + 8, ob.y + 8, ob.w - 16, 20, 5);
      ctx.fill();

      // Front door seam & stainless steel handle
      ctx.strokeStyle = '#738294';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ob.x + 4, ob.y + ob.h - 16);
      ctx.lineTo(ob.x + ob.w - 4, ob.y + ob.h - 16);
      ctx.stroke();

      ctx.fillStyle = '#5a6778';
      ctx.beginPath();
      ctx.roundRect(ob.x + ob.w - 34, ob.y + ob.h - 10, 24, 6, 3);
      ctx.fill();

      // Cute colorful fridge magnets on top!
      ctx.fillStyle = '#f2b705';
      ctx.fillRect(ob.x + 18, ob.y + 38, 22, 18);
      ctx.fillStyle = '#e55959';
      ctx.beginPath();
      ctx.arc(ob.x + 29, ob.y + 41, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '800 10px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'center';
      ctx.fillText('GELADEIRA', ob.x + ob.w / 2, ob.y + 78);
    } else if (ob.type === 'stove') {
      // FOGÃO 4 BOCAS (Top-Right against upper wall)
      ctx.fillStyle = '#f3f5f8';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 8);
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#6c7785';
      ctx.stroke();

      // Stainless cooktop plate
      ctx.fillStyle = '#d2dae2';
      ctx.beginPath();
      ctx.roundRect(ob.x + 8, ob.y + 8, ob.w - 16, ob.h - 26, 6);
      ctx.fill();
      ctx.strokeStyle = '#9aa6b4';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // 4 Gas Burners & Grates ("bocas do fogão")
      const burners = [
        { x: ob.x + 40, y: ob.y + 28, r: 14 },
        { x: ob.x + 106, y: ob.y + 28, r: 16 },
        { x: ob.x + 40, y: ob.y + 62, r: 15 },
        { x: ob.x + 106, y: ob.y + 62, r: 13 },
      ];
      burners.forEach((b, idx) => {
        // Black grate cross
        ctx.strokeStyle = '#2b3038';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(b.x - b.r, b.y);
        ctx.lineTo(b.x + b.r, b.y);
        ctx.moveTo(b.x, b.y - b.r);
        ctx.lineTo(b.x, b.y + b.r);
        ctx.stroke();

        // Burner ring
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.58, 0, Math.PI * 2);
        ctx.fillStyle = '#252930';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = '#525b68';
        ctx.fill();

        // Cute red saucepan sitting on top-right burner!
        if (idx === 1) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 15, 0, Math.PI * 2);
          ctx.fillStyle = '#d94b4b';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#7f1d1d';
          ctx.stroke();
          // Pan handle
          ctx.strokeStyle = '#252930';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(b.x - 14, b.y + 6);
          ctx.lineTo(b.x - 28, b.y + 12);
          ctx.stroke();
          // Lid knob
          ctx.beginPath();
          ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#252930';
          ctx.fill();
        }
      });

      // Front control panel & knobs
      ctx.fillStyle = '#2d333d';
      ctx.fillRect(ob.x + 8, ob.y + ob.h - 14, ob.w - 16, 10);
      ctx.fillStyle = '#e2e8f0';
      for (let kx = ob.x + 24; kx <= ob.x + ob.w - 24; kx += 24) {
        ctx.beginPath();
        ctx.arc(kx, ob.y + ob.h - 9, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ob.type === 'kitchen_sink') {
      // PIA E ARMÁRIOS DE COZINHA (Right side!)
      // Granite countertop over kitchen cabinets
      ctx.fillStyle = '#cfd6de';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 8);
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#748292';
      ctx.stroke();

      // Subtle granite speckles
      ctx.fillStyle = 'rgba(90, 102, 118, 0.26)';
      for (let sy = ob.y + 14; sy < ob.y + ob.h - 12; sy += 22) {
        ctx.fillRect(ob.x + 14, sy, 4, 3);
        ctx.fillRect(ob.x + 88, sy + 7, 4, 3);
      }

      // Warm wood cabinet trim along left facing edge
      ctx.fillStyle = '#b98956';
      ctx.fillRect(ob.x, ob.y + 4, 8, ob.h - 8);

      // Dish drying rack ("escorredor") at top of counter
      ctx.fillStyle = '#e8eef3';
      ctx.strokeStyle = '#9aa8b8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(ob.x + 20, ob.y + 16, 76, 62, 6);
      ctx.fill();
      ctx.stroke();
      // Little white plates in rack
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      for (let py = ob.y + 26; py <= ob.y + 66; py += 13) {
        ctx.beginPath();
        ctx.moveTo(ob.x + 28, py);
        ctx.lineTo(ob.x + 86, py);
        ctx.stroke();
      }

      // Shiny Stainless Steel Sink Basin ("Pia Inox")
      ctx.fillStyle = '#adb9c7';
      ctx.beginPath();
      ctx.roundRect(ob.x + 18, ob.y + 98, 76, 84, 10);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#6c7a89';
      ctx.stroke();

      // Inner sink basin gradient
      ctx.fillStyle = '#c5d1de';
      ctx.beginPath();
      ctx.roundRect(ob.x + 25, ob.y + 105, 62, 70, 7);
      ctx.fill();

      // Drain
      ctx.beginPath();
      ctx.arc(ob.x + 56, ob.y + 140, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#515d6b';
      ctx.fill();

      // Curved chrome faucet ("torneira") from right edge
      ctx.strokeStyle = '#e8eff5';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ob.x + 96, ob.y + 140);
      ctx.lineTo(ob.x + 70, ob.y + 140);
      ctx.stroke();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Little yellow/green sponge & soap bottle below sink
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(ob.x + 26, ob.y + 196, 18, 12);
      ctx.fillStyle = '#4ea885';
      ctx.fillRect(ob.x + 26, ob.y + 196, 18, 4);
      ctx.beginPath();
      ctx.arc(ob.x + 68, ob.y + 206, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#56ccf2';
      ctx.fill();
      ctx.strokeStyle = '#2d9cdb';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '800 10px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'center';
      ctx.fillText('PIA / ARMÁRIO', ob.x + ob.w / 2 + 2, ob.y + ob.h - 14);
    } else if (ob.type === 'counter') {
      // BALCÃO DIVISÓRIA (Horizontal pass-through kitchen counter separating cooking & dining!)
      // Subtle bar stools tucked neatly under the lower edge
      for (const sx of [ob.x + 110, ob.x + 255, ob.x + 395]) {
        ctx.beginPath();
        ctx.arc(sx, ob.y + ob.h + 4, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#8b6240';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#543820';
        ctx.stroke();
      }

      // Polished stone/granite counter top
      ctx.fillStyle = '#d7dde4';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 10);
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#6d7b8c';
      ctx.stroke();

      // Warm wooden front accent trim
      ctx.fillStyle = '#c49563';
      ctx.fillRect(ob.x + 4, ob.y + ob.h - 10, ob.w - 8, 7);

      // Cute fruit bowl ("fruteira") on the counter!
      const fx = ob.x + 92;
      const fy = ob.y + 24;
      ctx.beginPath();
      ctx.arc(fx, fy, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbf4';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#9aa6b4';
      ctx.stroke();
      // Little apples & banana
      ctx.fillStyle = '#e55959';
      ctx.beginPath();
      ctx.arc(fx - 5, fy - 3, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6fcf97';
      ctx.beginPath();
      ctx.arc(fx + 6, fy - 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(fx, fy + 6, 8, 3.8, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Coffee cup & napkin on right side of counter
      ctx.beginPath();
      ctx.arc(ob.x + ob.w - 64, ob.y + 24, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ob.x + ob.w - 64, ob.y + 24, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#5c3a21';
      ctx.fill();

      ctx.font = '800 11px Nunito, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'center';
      ctx.fillText('BALCÃO', ob.x + ob.w / 2, ob.y + 28);
    } else if (ob.type === 'dining_table') {
      // MESA DE 4 CADEIRAS (After the counter!)
      // 4 Chairs tucked neatly: 2 on top, 2 on bottom!
      const chairXs = [ob.x + 62, ob.x + ob.w - 62];
      for (const cx of chairXs) {
        // Top chair
        ctx.fillStyle = '#8b5e3c';
        ctx.strokeStyle = '#52341c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(cx - 24, ob.y - 16, 48, 22, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a8744d';
        ctx.fillRect(cx - 20, ob.y - 14, 40, 7);

        // Bottom chair
        ctx.fillStyle = '#8b5e3c';
        ctx.beginPath();
        ctx.roundRect(cx - 24, ob.y + ob.h - 6, 48, 22, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#a8744d';
        ctx.fillRect(cx - 20, ob.y + ob.h + 7, 40, 7);
      }

      // Warm wooden dining tabletop
      ctx.fillStyle = '#b9824f';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 14);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#6c4422';
      ctx.stroke();

      // Cozy cream table runner down the middle
      ctx.fillStyle = '#f8f2e6';
      ctx.beginPath();
      ctx.roundRect(ob.x + 14, ob.y + ob.h / 2 - 16, ob.w - 28, 32, 6);
      ctx.fill();
      ctx.strokeStyle = '#dfd0b8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 4 little placemats for the 4 seats
      ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
      for (const cx of chairXs) {
        ctx.beginPath();
        ctx.roundRect(cx - 24, ob.y + 10, 48, 24, 5);
        ctx.roundRect(cx - 24, ob.y + ob.h - 34, 48, 24, 5);
        ctx.fill();
      }

      // Cute flower centerpiece vase
      const vx = ob.x + ob.w / 2;
      const vy = ob.y + ob.h / 2;
      ctx.beginPath();
      ctx.arc(vx, vy, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#4ea885';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(vx - 4, vy - 3, 4.5, 0, Math.PI * 2);
      ctx.arc(vx + 5, vy + 2, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ff9aa2';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(vx + 2, vy - 4, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c94c';
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBed(bed) {
    ctx.save();
    ctx.fillStyle = 'rgba(35, 20, 14, 0.25)';
    ctx.beginPath();
    ctx.roundRect(bed.x + 4, bed.y + 8, bed.w, bed.h + 4, 10);
    ctx.fill();

    ctx.fillStyle = '#eaece7';
    ctx.beginPath();
    ctx.roundRect(bed.x, bed.y, bed.w, bed.h, 8);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#a8aea6';
    ctx.stroke();

    ctx.fillStyle = 'rgba(155, 190, 165, 0.32)';
    for (let bx = bed.x + 95; bx < bed.x + bed.w - 18; bx += 38) {
      for (let by = bed.y + 22; by < bed.y + bed.h - 14; by += 34) {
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

    ctx.fillStyle = '#dcdfda';
    ctx.fillRect(bed.x + 4, bed.y + bed.h - 12, bed.w - 8, 12);

    ctx.fillStyle = '#737672';
    ctx.beginPath();
    ctx.roundRect(bed.x + 36, bed.y + 6, 62, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#e5e3de';
    ctx.beginPath();
    ctx.roundRect(bed.x + 88, bed.y + 10, 46, 26, 8);
    ctx.fill();

    ctx.fillStyle = '#9bb683';
    ctx.beginPath();
    ctx.roundRect(bed.x + 12, bed.y + 28, 78, 62, 16);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#6c8556';
    ctx.stroke();
    ctx.fillStyle = 'rgba(244, 248, 238, 0.72)';
    for (const [px, py] of [[28, 46], [52, 42], [40, 62], [68, 66], [28, 74]]) {
      ctx.beginPath();
      ctx.ellipse(bed.x + px, bed.y + py, 6, 3.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWaterFountain(f) {
    ctx.save();
    ctx.fillStyle = 'rgba(35, 20, 12, 0.25)';
    ctx.fillRect(f.x - 66, f.y - 20, 36, 46);
    ctx.fillStyle = '#775948';
    ctx.strokeStyle = '#4c362a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(f.x - 68, f.y - 22, 34, 44, 4);
    ctx.fill();
    ctx.stroke();

    ctx.translate(f.x, f.y);
    ctx.beginPath();
    ctx.arc(2, 4, f.r + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 20, 12, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, f.r, 0, Math.PI * 2);
    ctx.fillStyle = '#89cdd3';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#4e8f96';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, f.r - 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c4f1f5';
    ctx.fill();

    const ripple = (globalTime * 12) % 16;
    ctx.strokeStyle = `rgba(255, 255, 255, ${1 - ripple / 16})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5 + ripple, 0, Math.PI * 2);
    ctx.stroke();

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
    ctx.strokeText('FONTE 💧', 0, f.r + 14);
    ctx.fillText('FONTE 💧', 0, f.r + 14);
    ctx.restore();
  }

  function drawSaucers() {
    for (const s of saucers) {
      ctx.save();
      ctx.translate(s.x, s.y);
      if (!s.full) {
        ctx.globalAlpha = Math.max(0.2, Math.min(1, s.fadeTimer / 1.5));
      }

      ctx.beginPath();
      ctx.ellipse(1, 4, s.r + 1, s.r * 0.78, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 16, 10, 0.25)';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(0, 0, s.r, s.r * 0.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f7f3';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#b9b4aa';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 0.68, s.r * 0.54, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#dedad0';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      if (s.full) {
        ctx.beginPath();
        ctx.ellipse(0, 0, s.r * 0.58, s.r * 0.44, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#7a4424';
        ctx.fill();

        const chunks = [[-5, -2], [4, -3], [0, 3], [-4, 4], [5, 2]];
        for (const [cx, cy] of chunks) {
          ctx.beginPath();
          ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#9e5d34';
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255, 232, 195, 0.6)';
        ctx.beginPath();
        ctx.arc(-3, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();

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
    ctx.fillStyle = 'rgba(32, 18, 12, 0.28)';
    ctx.beginPath();
    ctx.roundRect(ob.x + 6, ob.y + 8, ob.w, ob.h, 16);
    ctx.fill();

    if (ob.type === 'leather_sofa') {
      ctx.fillStyle = '#9c523c';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 22);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#602c1d';
      ctx.stroke();

      ctx.fillStyle = '#ad6048';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 12, 48, ob.h - 24, 16);
      ctx.fill();
      ctx.strokeStyle = '#733826';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#6b3220';
      for (const by of [ob.y + 46, ob.y + 82, ob.y + 132, ob.y + 168]) {
        ctx.beginPath();
        ctx.arc(ob.x + 28, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#1b6fe8';
      ctx.beginPath();
      ctx.roundRect(ob.x + 52, ob.y + 22, ob.w - 58, ob.h - 44, 14);
      ctx.fill();
      ctx.strokeStyle = '#114aa1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130, 190, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ob.x + 68, ob.y + 38);
      ctx.quadraticCurveTo(ob.x + 95, ob.y + 100, ob.x + 76, ob.y + 162);
      ctx.stroke();

      ctx.fillStyle = '#ea572e';
      ctx.beginPath();
      ctx.roundRect(ob.x + 60, ob.y + 18, 48, 46, 8);
      ctx.fill();
      ctx.strokeStyle = '#f5ded0';
      ctx.lineWidth = 2.4;
      ctx.stroke();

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
      ctx.fillStyle = '#24262b';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 20);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#111216';
      ctx.stroke();

      ctx.fillStyle = '#32363e';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 8, 36, ob.h - 16, 14);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(ob.x + 12, ob.y + 6, ob.w - 22, 34, 12);
      ctx.fill();

      ctx.fillStyle = '#ece9e4';
      ctx.beginPath();
      ctx.roundRect(ob.x + 36, ob.y + 10, 68, 34, 8);
      ctx.fill();
      ctx.strokeStyle = '#c4bfb7';
      ctx.lineWidth = 1.6;
      ctx.stroke();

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

      ctx.fillStyle = '#e5542d';
      ctx.beginPath();
      ctx.roundRect(ob.x + 8, ob.y + 10, 44, 38, 10);
      ctx.fill();
      ctx.strokeStyle = '#9c3216';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (ob.type === 'wood_cabinet') {
      ctx.fillStyle = '#bf8e48';
      ctx.beginPath();
      ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 8);
      ctx.fill();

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
    ctx.fillStyle = 'rgba(35, 20, 12, 0.22)';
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

  // Draw Plush Fish (Stage 1) OR Plush Toy Mouse (Stage 2)!
  function drawPlayToy() {
    if (!playToy) return;
    const isPlaying = Boolean(playToy.holderId);
    const isMouse = playToy.kind === 'mouse';
    const tailWag = isPlaying
      ? Math.sin(globalTime * 34) * 0.55
      : Math.sin(globalTime * 4) * 0.14;

    ctx.save();
    ctx.translate(playToy.x, playToy.y);

    if (isPlaying) {
      const pct = Math.max(0, Math.min(1, playToy.playTimer / 2.4));
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.strokeStyle = isMouse ? '#ff85be' : '#5ce1e6';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.ellipse(0, 9, 17, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(35, 20, 12, 0.22)';
    ctx.fill();

    ctx.rotate(playToy.angle);

    if (isMouse) {
      // RATINHO DE BRINQUEDO (Cute plush toy mouse with pink ears, whiskers, wiggling pink tail & wind-up key!)
      // Curly wiggling pink tail
      ctx.save();
      ctx.translate(-13, 0);
      ctx.rotate(tailWag);
      ctx.strokeStyle = '#f28eb8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-9, -8, -14, 9, -21, 1);
      ctx.stroke();
      ctx.restore();

      // Plump soft-grey plush teardrop mouse body
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.quadraticCurveTo(10, -11, -6, -10);
      ctx.quadraticCurveTo(-16, -8, -15, 0);
      ctx.quadraticCurveTo(-16, 8, -6, 10);
      ctx.quadraticCurveTo(10, 11, 16, 0);
      ctx.closePath();
      ctx.fillStyle = '#aeb6c2';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#4e5663';
      ctx.stroke();

      // Cute round grey ears with pink centers
      for (const ey of [-8, 8]) {
        ctx.beginPath();
        ctx.arc(4, ey, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#aeb6c2';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#4e5663';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4.5, ey, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f7a6c8';
        ctx.fill();
      }

      // Little wind-up key on its back (spins when played with!)
      ctx.save();
      ctx.translate(-5, 0);
      ctx.rotate(isPlaying ? globalTime * 18 : 0.4);
      ctx.strokeStyle = '#f2b705';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(0, 4, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Cute beady eyes
      ctx.fillStyle = '#1e2228';
      ctx.beginPath();
      ctx.arc(10, -3.5, 1.8, 0, Math.PI * 2);
      ctx.arc(10, 3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Pink button nose
      ctx.beginPath();
      ctx.arc(16, 0, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#f06c9b';
      ctx.fill();

      // Tiny whiskers
      ctx.strokeStyle = '#4e5663';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.lineTo(18, -7);
      ctx.moveTo(14, 2);
      ctx.lineTo(18, 7);
      ctx.stroke();
    } else {
      // PEIXINHO DE PELÚCIA (Stage 1)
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

      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.quadraticCurveTo(2, -16, 8, -8);
      ctx.closePath();
      ctx.fillStyle = '#38b6ba';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#1b5f63';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ff9f43';
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(-6, -12, 5, 24);
      ctx.fillStyle = '#4ecdc4';
      ctx.fillRect(3, -12, 4.5, 24);
      ctx.restore();

      ctx.beginPath();
      ctx.ellipse(2, 0, 16, 10, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#7a340e';
      ctx.stroke();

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
    }

    ctx.restore();

    if (!isPlaying) {
      ctx.save();
      ctx.font = '800 9px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = isMouse ? '#334155' : '#3a2212';
      ctx.lineWidth = 2.4;
      const lbl = isMouse ? 'RATINHO 🐭' : 'PEIXE 🐟';
      ctx.strokeText(lbl, playToy.x, playToy.y + 22);
      ctx.fillStyle = '#fffbf4';
      ctx.fillText(lbl, playToy.x, playToy.y + 22);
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

    drawStage();
    drawPowerups();
    drawYarn();
    if (playToy && !playToy.holderId) {
      drawPlayToy();
    }

    if (lady && lady.state === 'sleeping') {
      CatArt.drawLady(ctx, lady, globalTime);
    }

    const actors = cats.map((c) => ({ kind: 'cat', y: c.y, ref: c }));
    if (lady && lady.state !== 'sleeping') {
      actors.push({ kind: 'lady', y: lady.y + 6, ref: lady });
    }
    actors.sort((a, b) => a.y - b.y);

    for (const item of actors) {
      if (item.kind === 'cat') CatArt.drawCatSprite(ctx, item.ref, globalTime);
      else CatArt.drawLady(ctx, item.ref, globalTime);
    }

    if (playToy && playToy.holderId) {
      drawPlayToy();
    }

    drawFX();
    ctx.restore();

    const stage = getStage();
    if (state === 'menu') {
      CatArt.drawCatPortrait(portraitP1Ctx, stage.chars[0], 160, 150, globalTime);
      CatArt.drawCatPortrait(portraitP2Ctx, stage.chars[1], 160, 150, globalTime);
    } else if (state === 'playing' || state === 'paused') {
      CatArt.drawCatPortrait(hudAvatarP1Ctx, stage.chars[0], 54, 54, globalTime);
      CatArt.drawCatPortrait(hudAvatarP2Ctx, stage.chars[1], 54, 54, globalTime);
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

  // Multi-touch joystick support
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
  document.querySelectorAll('#stage-toggle .stage-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentStageId = btn.dataset.stage;
      document.querySelectorAll('#stage-toggle .stage-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      syncMenuUI();
      GameAudio.ensureContext();
      playCharVoice(CHAR_SPECS[getStage().chars[selectedSlot]]);
    });
  });

  document.querySelectorAll('.cat-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectedSlot = Number(card.dataset.slot);
      document.querySelectorAll('.cat-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      GameAudio.ensureContext();
      playCharVoice(CHAR_SPECS[getStage().chars[selectedSlot]]);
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
    playCharVoice(CHAR_SPECS[getStage().chars[selectedSlot]]);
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

  // Initial menu & living room preview
  syncMenuUI();
  state = 'menu';
  requestAnimationFrame(loop);
})();
