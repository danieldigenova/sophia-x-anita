// Faithful, expressive Canvas 2D renderer for Sophia Loren (Tricolor) & Anita (Frajola)

(function (global) {
  const PALETTE = {
    sophia: {
      dark: '#252620',
      brown: '#694322',
      orange: '#d98234',
      cream: '#f2e1c4',
      earPink: '#cc9086',
      eye: '#dbd88c',
      nose: '#d68a8a',
      outline: '#1a1815',
    },
    anita: {
      dark: '#222423',
      cream: '#f4e8d4',
      earPink: '#cc9086',
      eye: '#d8d486',
      nose: '#d68a8a',
      outline: '#151615',
    },
    banguela: {
      dark: '#18191c',
      sheen: '#2f333c',
      earPink: '#554952',
      eye: '#c6eb57',
      nose: '#363236',
      outline: '#0d0e10',
    },
    robo: {
      body: '#f2f5f8',
      ring: '#2d333d',
      accent: '#38c8d8',
      outline: '#1b1f26',
    },
  };

  function drawWhiskers(ctx, cx, cy, scale, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, 1.4 * scale);
    ctx.lineCap = 'round';
    // Left whiskers
    ctx.beginPath();
    ctx.moveTo(cx - 12 * scale, cy + 1 * scale);
    ctx.quadraticCurveTo(cx - 26 * scale, cy - 1 * scale, cx - 34 * scale, cy - 4 * scale);
    ctx.moveTo(cx - 12 * scale, cy + 4 * scale);
    ctx.quadraticCurveTo(cx - 25 * scale, cy + 5 * scale, cx - 35 * scale, cy + 6 * scale);
    // Right whiskers
    ctx.moveTo(cx + 12 * scale, cy + 1 * scale);
    ctx.quadraticCurveTo(cx + 26 * scale, cy - 1 * scale, cx + 34 * scale, cy - 4 * scale);
    ctx.moveTo(cx + 12 * scale, cy + 4 * scale);
    ctx.quadraticCurveTo(cx + 25 * scale, cy + 5 * scale, cx + 35 * scale, cy + 6 * scale);
    ctx.stroke();
    ctx.restore();
  }

  function drawEar(ctx, x, y, angle, size, darkColor, pinkColor, outline) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, size * 0.25);
    ctx.quadraticCurveTo(-size * 0.35, -size * 0.85, 0, -size);
    ctx.quadraticCurveTo(size * 0.45, -size * 0.75, size * 0.55, size * 0.25);
    ctx.closePath();
    ctx.fillStyle = darkColor;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, size * 0.08);
    ctx.strokeStyle = outline;
    ctx.stroke();

    // Inner ear
    ctx.beginPath();
    ctx.moveTo(-size * 0.28, size * 0.12);
    ctx.quadraticCurveTo(-size * 0.12, -size * 0.52, 0, -size * 0.65);
    ctx.quadraticCurveTo(size * 0.22, -size * 0.48, size * 0.28, size * 0.12);
    ctx.closePath();
    ctx.fillStyle = pinkColor;
    ctx.fill();
    ctx.restore();
  }

  function drawEyes(ctx, cx, cy, scale, eyeColor, blink, excited, dizzy, t) {
    const offsets = [-10.5 * scale, 10.5 * scale];
    for (let i = 0; i < 2; i++) {
      const ex = cx + offsets[i];
      const ey = cy;
      if (dizzy) {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(t * 7 * (i === 0 ? 1 : -1));
        ctx.strokeStyle = '#1b1917';
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.arc(0, 0, 4.5 * scale, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.restore();
      } else if (blink) {
        ctx.strokeStyle = '#1b1917';
        ctx.lineWidth = 2.2 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey + 1 * scale, 5.2 * scale, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        // Sclera/Iris
        ctx.beginPath();
        ctx.ellipse(ex, ey, 6.2 * scale, 6.8 * scale, 0, 0, Math.PI * 2);
        ctx.fillStyle = eyeColor;
        ctx.fill();
        ctx.lineWidth = 1.6 * scale;
        ctx.strokeStyle = '#191715';
        ctx.stroke();

        // Pupil (dilated when excited/chasing!)
        const prx = (excited ? 4.2 : 2.8) * scale;
        const pry = (excited ? 4.8 : 4.6) * scale;
        ctx.beginPath();
        ctx.ellipse(ex, ey, prx, pry, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#171514';
        ctx.fill();

        // Catchlight
        ctx.beginPath();
        ctx.arc(ex - 2 * scale, ey - 2.2 * scale, 1.8 * scale, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    }
  }

  // Animated Portrait for Menu, HUD & Winner Modal
  function drawCatPortrait(ctx, catId, w, h, t) {
    ctx.clearRect(0, 0, w, h);
    const p = PALETTE[catId];
    const scale = Math.min(w, h) / 140;
    const cx = w / 2;
    const cy = h * 0.56;
    const bob = Math.sin(t * 3 + (catId === 'sophia' ? 0 : 1.7)) * 2.2 * scale;
    const blink = (t + (catId === 'sophia' ? 0.4 : 2.1)) % 4.2 < 0.14;

    ctx.save();
    // Soft warm backdrop circle
    ctx.beginPath();
    ctx.arc(cx, cy + 2 * scale, 56 * scale, 0, Math.PI * 2);
    ctx.fillStyle =
      catId === 'sophia'
        ? '#f7e6cc'
        : catId === 'anita'
        ? '#e4e8ec'
        : catId === 'banguela'
        ? '#dce8e0'
        : '#dff0f6';
    ctx.fill();

    ctx.translate(cx, cy + bob);

    if (catId === 'robo') {
      // ROBOT VACUUM PORTRAIT
      const spin = t * 10;
      // Spinning side sweeper brushes
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 34 * scale, 22 * scale);
        ctx.rotate(spin * side);
        ctx.strokeStyle = '#38c8d8';
        ctx.lineWidth = 2.4 * scale;
        ctx.lineCap = 'round';
        for (let b = 0; b < 3; b++) {
          const a = (b * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 14 * scale, Math.sin(a) * 14 * scale);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Main circular bumper rim
      ctx.beginPath();
      ctx.arc(0, 2 * scale, 40 * scale, 0, Math.PI * 2);
      ctx.fillStyle = p.ring;
      ctx.fill();
      ctx.lineWidth = 2.4 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Glossy white top shell
      ctx.beginPath();
      ctx.arc(0, 0, 34 * scale, 0, Math.PI * 2);
      ctx.fillStyle = p.body;
      ctx.fill();
      ctx.lineWidth = 2 * scale;
      ctx.strokeStyle = '#b9c2ce';
      ctx.stroke();

      // Glowing cyan LED ring
      ctx.beginPath();
      ctx.arc(0, 0, 24 * scale, 0, Math.PI * 2);
      ctx.strokeStyle = '#38c8d8';
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      // Dark visor screen with cute digital eyes
      ctx.fillStyle = '#1b222c';
      ctx.beginPath();
      ctx.roundRect(-19 * scale, -11 * scale, 38 * scale, 20 * scale, 9 * scale);
      ctx.fill();

      // Expressive glowing cyan LED eyes (^ ^)
      ctx.strokeStyle = '#6cf4ff';
      ctx.lineWidth = 2.8 * scale;
      ctx.lineCap = 'round';
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(-12 * scale, -1 * scale);
        ctx.lineTo(-5 * scale, -1 * scale);
        ctx.moveTo(5 * scale, -1 * scale);
        ctx.lineTo(12 * scale, -1 * scale);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-8.5 * scale, 1 * scale, 4.5 * scale, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8.5 * scale, 1 * scale, 4.5 * scale, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }

      // Little LiDAR dome sensor button at bottom
      ctx.beginPath();
      ctx.arc(0, 17 * scale, 5.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#38c8d8';
      ctx.fill();
      ctx.strokeStyle = '#1b222c';
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
    } else if (catId === 'banguela') {
      // BANGUELA (Chubby All-Black Cat!)
      // Extra-round fluffy black chubby body/shoulders
      ctx.beginPath();
      ctx.ellipse(0, 34 * scale, 44 * scale, 29 * scale, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Subtle glossy sheen on round chest
      ctx.beginPath();
      ctx.ellipse(-8 * scale, 27 * scale, 18 * scale, 10 * scale, -0.15, 0, Math.PI * 2);
      ctx.fillStyle = p.sheen;
      ctx.fill();

      // Cute plump black paws peeking at bottom
      for (const px of [-20, 20]) {
        ctx.beginPath();
        ctx.ellipse(px * scale, 35 * scale, 11.5 * scale, 7.5 * scale, 0, 0, Math.PI * 2);
        ctx.fillStyle = p.dark;
        ctx.fill();
        ctx.lineWidth = 1.8 * scale;
        ctx.strokeStyle = '#383d46';
        ctx.stroke();
      }

      // Ears (wide expressive Toothless-like black ears)
      drawEar(ctx, -25 * scale, -25 * scale, -0.38, 23 * scale, p.dark, p.earPink, p.outline);
      drawEar(ctx, 25 * scale, -25 * scale, 0.38, 23 * scale, p.dark, p.earPink, p.outline);

      // Chubby round black head
      ctx.beginPath();
      ctx.ellipse(0, -2 * scale, 36 * scale, 29 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Soft forehead sheen
      ctx.beginPath();
      ctx.ellipse(-9 * scale, -18 * scale, 11 * scale, 4.5 * scale, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = p.sheen;
      ctx.fill();

      // Huge bright yellow-green Banguela eyes!
      drawEyes(ctx, 0, -4 * scale, scale * 1.18, p.eye, blink, true, false, t);

      // Little dark nose
      ctx.beginPath();
      ctx.moveTo(-3.8 * scale, 6 * scale);
      ctx.lineTo(3.8 * scale, 6 * scale);
      ctx.lineTo(0, 10 * scale);
      ctx.closePath();
      ctx.fillStyle = p.nose;
      ctx.fill();

      // Cute subtle cat smile
      ctx.beginPath();
      ctx.moveTo(0, 10 * scale);
      ctx.quadraticCurveTo(-5 * scale, 15 * scale, -10 * scale, 12 * scale);
      ctx.moveTo(0, 10 * scale);
      ctx.quadraticCurveTo(5 * scale, 15 * scale, 10 * scale, 12 * scale);
      ctx.strokeStyle = '#5c626e';
      ctx.lineWidth = 1.6 * scale;
      ctx.lineCap = 'round';
      ctx.stroke();

      drawWhiskers(ctx, 0, 9 * scale, scale * 1.02, '#4a4f59');
    } else if (catId === 'sophia') {
      // Fluffy shoulders & cream chest
      ctx.beginPath();
      ctx.ellipse(0, 34 * scale, 40 * scale, 26 * scale, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Chestnut & orange shoulder patches
      ctx.beginPath();
      ctx.ellipse(22 * scale, 26 * scale, 13 * scale, 11 * scale, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = p.orange;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-24 * scale, 28 * scale, 11 * scale, 9 * scale, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = p.brown;
      ctx.fill();

      // Fluffy cream chest bib
      ctx.beginPath();
      ctx.ellipse(-4 * scale, 30 * scale, 22 * scale, 18 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.cream;
      ctx.fill();

      // Ears
      drawEar(ctx, -23 * scale, -26 * scale, -0.32, 22 * scale, p.dark, p.earPink, p.outline);
      drawEar(ctx, 23 * scale, -26 * scale, 0.32, 22 * scale, p.dark, p.earPink, p.outline);

      // Head base
      ctx.beginPath();
      ctx.ellipse(0, -4 * scale, 33 * scale, 28 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();

      // Orange forehead blaze & cheek patch (like the photo!)
      ctx.beginPath();
      ctx.moveTo(-4 * scale, -26 * scale);
      ctx.quadraticCurveTo(3 * scale, -18 * scale, 8 * scale, -12 * scale);
      ctx.lineTo(-9 * scale, -10 * scale);
      ctx.closePath();
      ctx.fillStyle = p.orange;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(22 * scale, 2 * scale, 10 * scale, 7 * scale, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = p.orange;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-22 * scale, -4 * scale, 8 * scale, 6 * scale, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = p.brown;
      ctx.fill();

      // Cream muzzle + nose bridge
      ctx.beginPath();
      ctx.ellipse(0, 10 * scale, 21 * scale, 13 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.cream;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -14 * scale);
      ctx.lineTo(7 * scale, 4 * scale);
      ctx.lineTo(-7 * scale, 4 * scale);
      ctx.closePath();
      ctx.fillStyle = p.cream;
      ctx.fill();

      // Head outline
      ctx.beginPath();
      ctx.ellipse(0, -4 * scale, 33 * scale, 28 * scale, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Eyes, nose, smile
      drawEyes(ctx, 0, -5 * scale, scale * 1.08, p.eye, blink, false, false, t);
      ctx.beginPath();
      ctx.moveTo(-4 * scale, 4 * scale);
      ctx.lineTo(4 * scale, 4 * scale);
      ctx.lineTo(0, 8.5 * scale);
      ctx.closePath();
      ctx.fillStyle = p.nose;
      ctx.fill();
      ctx.strokeStyle = p.outline;
      ctx.lineWidth = 1.2 * scale;
      ctx.stroke();

      // Cute cat smile
      ctx.beginPath();
      ctx.moveTo(0, 8.5 * scale);
      ctx.quadraticCurveTo(-5 * scale, 13.5 * scale, -10 * scale, 10.5 * scale);
      ctx.moveTo(0, 8.5 * scale);
      ctx.quadraticCurveTo(5 * scale, 13.5 * scale, 10 * scale, 10.5 * scale);
      ctx.strokeStyle = p.outline;
      ctx.lineWidth = 1.6 * scale;
      ctx.lineCap = 'round';
      ctx.stroke();

      drawWhiskers(ctx, 0, 8 * scale, scale, '#2b2623');
    } else {
      // ANITA (Frajola / Tuxedo)
      // Sleek black shoulders
      ctx.beginPath();
      ctx.ellipse(0, 35 * scale, 36 * scale, 24 * scale, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Cute white paws peeking at bottom (like the photo!)
      for (const px of [-18, 18]) {
        ctx.beginPath();
        ctx.ellipse(px * scale, 34 * scale, 11 * scale, 7.5 * scale, 0, 0, Math.PI * 2);
        ctx.fillStyle = p.cream;
        ctx.fill();
        ctx.lineWidth = 1.8 * scale;
        ctx.strokeStyle = p.outline;
        ctx.stroke();
      }

      // Ears
      drawEar(ctx, -21 * scale, -24 * scale, -0.28, 22 * scale, p.dark, p.earPink, p.outline);
      drawEar(ctx, 21 * scale, -24 * scale, 0.28, 22 * scale, p.dark, p.earPink, p.outline);

      // Head base (sleek black)
      ctx.beginPath();
      ctx.ellipse(0, -2 * scale, 30 * scale, 26 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.dark;
      ctx.fill();

      // Signature Frajola white triangle blaze from forehead to muzzle!
      ctx.beginPath();
      ctx.moveTo(0, -20 * scale);
      ctx.quadraticCurveTo(6 * scale, -4 * scale, 16 * scale, 10 * scale);
      ctx.quadraticCurveTo(0, 22 * scale, -16 * scale, 10 * scale);
      ctx.quadraticCurveTo(-6 * scale, -4 * scale, 0, -20 * scale);
      ctx.closePath();
      ctx.fillStyle = p.cream;
      ctx.fill();

      // Head outline
      ctx.beginPath();
      ctx.ellipse(0, -2 * scale, 30 * scale, 26 * scale, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2.2 * scale;
      ctx.strokeStyle = p.outline;
      ctx.stroke();

      // Big mischievous eyes
      drawEyes(ctx, 0, -3 * scale, scale * 1.05, p.eye, blink, false, false, t);

      // Pink nose
      ctx.beginPath();
      ctx.moveTo(-3.6 * scale, 6 * scale);
      ctx.lineTo(3.6 * scale, 6 * scale);
      ctx.lineTo(0, 10 * scale);
      ctx.closePath();
      ctx.fillStyle = p.nose;
      ctx.fill();
      ctx.strokeStyle = p.outline;
      ctx.lineWidth = 1.2 * scale;
      ctx.stroke();

      // Playful smile
      ctx.beginPath();
      ctx.moveTo(0, 10 * scale);
      ctx.quadraticCurveTo(-4.5 * scale, 14.5 * scale, -8.5 * scale, 12 * scale);
      ctx.moveTo(0, 10 * scale);
      ctx.quadraticCurveTo(4.5 * scale, 14.5 * scale, 8.5 * scale, 12 * scale);
      ctx.strokeStyle = p.outline;
      ctx.lineWidth = 1.5 * scale;
      ctx.lineCap = 'round';
      ctx.stroke();

      drawWhiskers(ctx, 0, 9 * scale, scale * 0.95, '#2b2623');
    }

    ctx.restore();
  }

  // In-game Top-Down / 3/4 Animated Sprite (Cats + Robot Vacuum!)
  function drawCatSprite(ctx, cat, t) {
    if (cat.id === 'robo') {
      drawRobotSprite(ctx, cat, t);
      return;
    }

    const p = PALETTE[cat.id];
    const speed = Math.hypot(cat.vx, cat.vy);
    const moving = speed > 15;
    const facingLeft = Math.cos(cat.angle) < -0.15;
    const isSophia = cat.id === 'sophia';
    const isBanguela = cat.id === 'banguela';
    const scale = isBanguela ? 1.16 : isSophia ? 1.06 : 0.96;

    ctx.save();
    ctx.translate(cat.x, cat.y);

    // Hidden in cardboard box: semi-transparent
    if (cat.hiddenTimer > 0) {
      ctx.globalAlpha = 0.35;
    }

    // Catnip rainbow aura
    if (cat.catnipTimer > 0) {
      ctx.save();
      const hue = (t * 280) % 360;
      ctx.beginPath();
      ctx.arc(0, 0, 34 * scale + Math.sin(t * 16) * 3, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 90%, 65%, 0.25)`;
      ctx.fill();
      ctx.strokeStyle = `hsla(${(hue + 60) % 360}, 95%, 60%, 0.85)`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Tagging ring ("PEGANDO!")
    if (cat.isIt) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 10) * 0.08;
      ctx.beginPath();
      ctx.ellipse(0, 10, 29 * scale * pulse, 17 * scale * pulse, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229, 89, 89, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 32;
      ctx.stroke();
      ctx.restore();
    }

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(0, 14 * scale, 22 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40, 28, 18, 0.24)';
    ctx.fill();

    // Squash & stretch when dashing or running
    const dashStretch = cat.dashActive > 0 ? 1.18 : 1;
    const runBounce = moving ? Math.abs(Math.sin(t * 17)) * 4.5 : Math.sin(t * 3) * 1;
    ctx.translate(0, -runBounce);
    ctx.scale(
      (facingLeft ? -1 : 1) * scale * dashStretch,
      scale * (2 - dashStretch)
    );

    // Swishing tail (behind body)
    const tailWag = Math.sin(t * (moving ? 13 : 4) + (isSophia ? 0 : 2)) * 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.bezierCurveTo(-30, 4 + tailWag * 0.4, -34, -14 + tailWag, -24, -19 + tailWag);
    ctx.strokeStyle = p.outline;
    ctx.lineWidth = isSophia ? 11.5 : 9.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = isSophia ? 8 : 6.5;
    ctx.stroke();
    ctx.restore();

    // Animated little paws
    const stride = moving ? Math.sin(t * 18) * 6 : 0;
    const paws = [
      { x: -11 - stride, y: 12 },
      { x: 11 + stride, y: 12 },
      { x: -5 + stride * 0.7, y: 14 },
      { x: 15 - stride * 0.7, y: 13 },
    ];
    for (const paw of paws) {
      ctx.beginPath();
      ctx.ellipse(paw.x, paw.y, 5.2, 3.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = isBanguela ? p.dark : p.cream;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isBanguela ? '#3d424c' : p.outline;
      ctx.stroke();
    }

    // Body oval (extra plump for Banguela!)
    ctx.beginPath();
    ctx.ellipse(-2, 4, isBanguela ? 22 : 20, isBanguela ? 16.5 : 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.dark;
    ctx.fill();

    if (isSophia) {
      // Tortoiseshell chestnut & orange patches on back
      ctx.beginPath();
      ctx.ellipse(-10, 0, 8, 5.5, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = p.brown;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-2, -3, 6.5, 4.5, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = p.orange;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7, 5, 6, 4.5, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = p.orange;
      ctx.fill();
      // Cream chest fluff
      ctx.beginPath();
      ctx.ellipse(12, 7, 7, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.cream;
      ctx.fill();
    } else if (isBanguela) {
      // Subtle glossy sheen on Banguela's plump all-black back
      ctx.beginPath();
      ctx.ellipse(-5, -2, 11, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = p.sheen;
      ctx.fill();
    } else {
      // Anita white chest bib peek
      ctx.beginPath();
      ctx.ellipse(12, 8, 5, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.cream;
      ctx.fill();
    }

    // Body outline
    ctx.beginPath();
    ctx.ellipse(-2, 4, isBanguela ? 22 : 20, isBanguela ? 16.5 : 14, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = p.outline;
    ctx.stroke();

    // Head (positioned forward-right in local space)
    ctx.save();
    ctx.translate(11, -8);

    // Ears
    drawEar(ctx, -10, -11, -0.32, 11, p.dark, p.earPink, p.outline);
    drawEar(ctx, 10, -11, 0.32, 11, p.dark, p.earPink, p.outline);

    // Head circle
    ctx.beginPath();
    ctx.ellipse(0, 0, isBanguela ? 16.5 : 15.5, isBanguela ? 14 : 13.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.dark;
    ctx.fill();

    if (isSophia) {
      // Forehead orange blaze
      ctx.beginPath();
      ctx.moveTo(-2, -12);
      ctx.lineTo(4, -4);
      ctx.lineTo(-4, -4);
      ctx.closePath();
      ctx.fillStyle = p.orange;
      ctx.fill();

      // Cheek orange spot
      ctx.beginPath();
      ctx.ellipse(10, 2, 4.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.orange;
      ctx.fill();

      // Cream muzzle
      ctx.beginPath();
      ctx.ellipse(1, 6, 10, 6.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.cream;
      ctx.fill();
    } else if (isBanguela) {
      // Subtle glossy highlight on black forehead
      ctx.beginPath();
      ctx.ellipse(-4, -7, 5, 2.2, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = p.sheen;
      ctx.fill();
    } else {
      // Anita white nose-bridge triangle
      ctx.beginPath();
      ctx.moveTo(1, -9);
      ctx.lineTo(8, 6);
      ctx.quadraticCurveTo(1, 11, -6, 6);
      ctx.closePath();
      ctx.fillStyle = p.cream;
      ctx.fill();
    }

    // Head outline
    ctx.beginPath();
    ctx.ellipse(0, 0, isBanguela ? 16.5 : 15.5, isBanguela ? 14 : 13.5, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.outline;
    ctx.stroke();

    const blink = (t + (isSophia ? 0.5 : 2.2)) % 4.5 < 0.12 && !cat.isIt;
    const excited = cat.isIt || cat.catnipTimer > 0 || cat.dashActive > 0 || isBanguela;
    drawEyes(ctx, 1, -1, isBanguela ? 0.56 : 0.5, p.eye, blink, excited, cat.stunTimer > 0, t);

    // Tiny nose
    ctx.beginPath();
    ctx.moveTo(-1, 3.5);
    ctx.lineTo(3, 3.5);
    ctx.lineTo(1, 6);
    ctx.closePath();
    ctx.fillStyle = p.nose;
    ctx.fill();

    drawWhiskers(ctx, 1, 4.5, 0.48, isBanguela ? '#4c515c' : '#26211e');
    ctx.restore(); // end head
    ctx.restore(); // end sprite transform

    // Dizzy stars if stunned by yarn or just tagged
    if (cat.stunTimer > 0) {
      ctx.save();
      ctx.translate(cat.x, cat.y - 30);
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 16;
        const sy = Math.sin(a) * 6;
        ctx.fillStyle = '#f2b705';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Name & player indicator tag underneath
    ctx.save();
    ctx.font = '700 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    const label = cat.controlLabel ? `${cat.name} (${cat.controlLabel})` : cat.name;
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = cat.isIt ? 'rgba(229, 89, 89, 0.9)' : 'rgba(44, 36, 32, 0.72)';
    ctx.beginPath();
    ctx.roundRect(cat.x - tw / 2, cat.y + 22, tw, 17, 9);
    ctx.fill();
    ctx.fillStyle = '#fffbf4';
    ctx.fillText(label, cat.x, cat.y + 34);
    ctx.restore();
  }

  // Expressive Top-Down Robot Vacuum Sprite ("Aspirador Robô")
  function drawRobotSprite(ctx, robo, t) {
    const p = PALETTE.robo;
    const speed = Math.hypot(robo.vx, robo.vy);
    const spinRate = speed > 20 ? 18 : 6;
    const ledColor =
      robo.catnipTimer > 0
        ? `hsl(${(t * 280) % 360}, 95%, 58%)`
        : robo.isIt
        ? '#ff4d4d'
        : '#38c8d8';

    ctx.save();
    ctx.translate(robo.x, robo.y);

    if (robo.hiddenTimer > 0) ctx.globalAlpha = 0.35;

    // Turbo / Catnip glow aura
    if (robo.catnipTimer > 0) {
      ctx.save();
      const hue = (t * 280) % 360;
      ctx.beginPath();
      ctx.arc(0, 0, 32 + Math.sin(t * 16) * 3, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 90%, 60%, 0.22)`;
      ctx.fill();
      ctx.strokeStyle = `hsla(${(hue + 60) % 360}, 95%, 55%, 0.85)`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // Tagging ring ("PEGANDO!")
    if (robo.isIt) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 10) * 0.08;
      ctx.beginPath();
      ctx.ellipse(0, 8, 29 * pulse, 21 * pulse, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229, 89, 89, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 32;
      ctx.stroke();
      ctx.restore();
    }

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(0, 10, 23, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30, 36, 44, 0.24)';
    ctx.fill();

    // Rotate vacuum toward travel angle
    ctx.save();
    ctx.rotate(robo.angle);

    // Spinning front-side sweeper brushes!
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(14, side * 16);
      ctx.rotate(t * spinRate * side);
      ctx.strokeStyle = '#38c8d8';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let b = 0; b < 3; b++) {
        const a = (b * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Outer bumper chassis
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fillStyle = p.ring;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.outline;
    ctx.stroke();

    // Front bumper arc highlight
    ctx.beginPath();
    ctx.arc(0, 0, 20, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.strokeStyle = '#535c6b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // White top disc
    ctx.beginPath();
    ctx.arc(-1, 0, 17, 0, Math.PI * 2);
    ctx.fillStyle = p.body;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#bcc5d1';
    ctx.stroke();

    // Glowing LED ring
    ctx.beginPath();
    ctx.arc(-1, 0, 12, 0, Math.PI * 2);
    ctx.strokeStyle = ledColor;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // LiDAR turret / cute digital face on top
    ctx.beginPath();
    ctx.arc(-2, 0, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#222832';
    ctx.fill();
    ctx.fillStyle = ledColor;
    ctx.beginPath();
    ctx.arc(2, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(2, 3, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Dizzy stars if stunned
    if (robo.stunTimer > 0) {
      ctx.save();
      ctx.translate(0, -28);
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#f2b705';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16, Math.sin(a) * 6, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Name tag underneath
    ctx.save();
    ctx.font = '700 11px Nunito, sans-serif';
    ctx.textAlign = 'center';
    const label = robo.controlLabel ? `${robo.name} (${robo.controlLabel})` : robo.name;
    const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = robo.isIt ? 'rgba(229, 89, 89, 0.9)' : 'rgba(34, 42, 52, 0.8)';
    ctx.beginPath();
    ctx.roundRect(-tw / 2, 22, tw, 17, 9);
    ctx.fill();
    ctx.fillStyle = '#fffbf4';
    ctx.fillText(label, 0, 34);
    ctx.restore();

    ctx.restore();
  }

  // Cozy Chubby Dark-Blonde Lady ("Senhora na Cama")
  function drawLady(ctx, lady, t) {
    const hairDark = '#785525';
    const hairMain = '#9a7138';
    const hairLight = '#bd9454';
    const skin = '#f2c6a6';
    const cheek = '#e69488';
    const dress = '#a96882';
    const dressTrim = '#e8c7d4';
    const outline = '#2c201b';

    ctx.save();
    ctx.translate(lady.x, lady.y);

    if (lady.state === 'sleeping') {
      // Lying comfortably horizontally on the bed (head on the left pillow, body extending right)
      const breathe = Math.sin(t * 2.2) * 1.8;

      // Subtle cozy shadow on mattress
      ctx.beginPath();
      ctx.ellipse(26, 12, 74, 30, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40, 30, 35, 0.14)';
      ctx.fill();

      // Plump body resting under a cozy light throw blanket
      ctx.beginPath();
      ctx.ellipse(38, 4, 58, 28 + breathe * 0.45, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#c8dff0';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#5c7a94';
      ctx.stroke();

      // Folded blanket cuff near chest
      ctx.beginPath();
      ctx.roundRect(-8, -22, 18, 52, 8);
      ctx.fillStyle = '#e7f2fa';
      ctx.fill();
      ctx.strokeStyle = '#5c7a94';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Upper torso / shoulders in cozy mauve house dress peeking above blanket
      ctx.beginPath();
      ctx.ellipse(-14, 4, 24, 24 + breathe * 0.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = dress;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Cozy arms resting near blanket
      ctx.beginPath();
      ctx.ellipse(-4, 21, 13, 8, 0.25, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Feet/slippers peeking out right end
      for (const fy of [-10, 14]) {
        ctx.beginPath();
        ctx.ellipse(98, fy, 11, 7, 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#d98a7c';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }

      // Dark-blonde wavy hair spread softly on the pillow
      ctx.beginPath();
      ctx.ellipse(-48, 2, 27, 25, 0, 0, Math.PI * 2);
      ctx.fillStyle = hairMain;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Hair waves & golden-brown highlights
      ctx.fillStyle = hairLight;
      ctx.beginPath();
      ctx.ellipse(-55, -10, 11, 6, -0.4, 0, Math.PI * 2);
      ctx.ellipse(-56, 12, 10, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Chubby round face resting on pillow
      ctx.beginPath();
      ctx.ellipse(-40, 2, 19, 17, 0, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Soft dark-blonde bangs framing forehead
      ctx.beginPath();
      ctx.arc(-43, 2, 18, Math.PI * 0.68, Math.PI * 1.42);
      ctx.quadraticCurveTo(-44, 0, -49, 16);
      ctx.fillStyle = hairMain;
      ctx.fill();
      ctx.strokeStyle = hairDark;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Rosy cheeks
      ctx.fillStyle = cheek;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse(-34, -8, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(-34, 12, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Peaceful closed eyes
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-39, -5, 4, -0.6, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-39, 9, 4, -0.7, 0.6);
      ctx.stroke();

      // Gentle sleeping smile
      ctx.beginPath();
      ctx.arc(-28, 2, 4.5, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();

      // Floating "Zzz" bubbles when resting (and ready to be woken!)
      const zPhase = (t * 0.75) % 1;
      ctx.save();
      ctx.font = '700 13px Fredoka, sans-serif';
      ctx.fillStyle = `rgba(74, 96, 122, ${Math.sin(zPhase * Math.PI) * 0.9})`;
      ctx.fillText('Zzz', -48 + zPhase * 16, -24 - zPhase * 22);
      ctx.restore();

      // Subtle prompt if ready to serve wet food
      if (lady.cooldown <= 0) {
        ctx.save();
        const bob = Math.sin(t * 4) * 2;
        ctx.font = '800 10px Nunito, sans-serif';
        ctx.textAlign = 'center';
        const hint = '🐾 Suba aqui p/ sachê!';
        const hw = ctx.measureText(hint).width + 12;
        ctx.fillStyle = 'rgba(255, 251, 244, 0.88)';
        ctx.strokeStyle = '#a96882';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(14 - hw / 2, -44 + bob, hw, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5c3145';
        ctx.fillText(hint, 14, -32 + bob);
        ctx.restore();
      }
    } else {
      // Standing / Walking / Waking / Serving (3/4 top-down view)
      const isWalking = lady.state === 'walking_to_plates' || lady.state === 'walking_back';
      const isServing = lady.state === 'serving';
      const isWaking = lady.state === 'waking';
      const step = isWalking ? Math.sin(t * 11) * 4.5 : 0;
      const bounce = isWalking ? Math.abs(Math.sin(t * 11)) * 3 : isWaking ? Math.sin(t * 20) * 2.5 : 0;
      const bendY = isServing ? 6 : 0;

      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(0, 22, 26, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40, 28, 18, 0.24)';
      ctx.fill();

      ctx.translate(0, -bounce + bendY);

      // Comfy slippers stepping
      for (let i = 0; i < 2; i++) {
        const sx = i === 0 ? -10 : 10;
        const sy = 19 + (i === 0 ? step : -step);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 7.5, 5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#d98a7c';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }

      // Plump cozy body in floral home dress
      ctx.beginPath();
      ctx.ellipse(0, 4, 25, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = dress;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Pretty subtle floral dots on dress
      ctx.fillStyle = dressTrim;
      for (const [fx, fy] of [[-11, 2], [9, 6], [-4, 13], [12, -4], [-10, 12]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Arms (extended forward when holding cat food sachet or serving!)
      const armReach = isServing ? 14 : lady.carryingFood ? 10 : 0;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 22, 2 + armReach * 0.4, 7.5, 6, side * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = skin;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }

      // Cat food sachet / tin held in hands when walking to serve!
      if (lady.carryingFood || isServing) {
        ctx.save();
        ctx.translate(0, 16 + (isServing ? 5 : 0));
        ctx.fillStyle = '#e07a3c';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-11, -7, 22, 14, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff5e0';
        ctx.font = '800 8px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SACHÊ', 0, 3);
        ctx.restore();
      }

      // Fluffy dark-blonde hair back/sides
      ctx.beginPath();
      ctx.ellipse(0, -18, 22, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = hairMain;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Golden highlights in dark-blonde hair
      ctx.fillStyle = hairLight;
      ctx.beginPath();
      ctx.ellipse(-11, -24, 7, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(10, -24, 7, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Round warm face
      ctx.beginPath();
      ctx.ellipse(0, -15, 15.5, 14.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = skin;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = outline;
      ctx.stroke();

      // Dark-blonde bangs across top of forehead
      ctx.beginPath();
      ctx.arc(0, -18, 16, Math.PI * 1.05, Math.PI * 1.95);
      ctx.quadraticCurveTo(5, -20, 0, -23);
      ctx.quadraticCurveTo(-6, -19, -15.5, -19);
      ctx.closePath();
      ctx.fillStyle = hairMain;
      ctx.fill();
      ctx.strokeStyle = hairDark;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Rosy cheeks
      ctx.fillStyle = cheek;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse(-9, -11, 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.ellipse(9, -11, 3.6, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Eyes
      ctx.fillStyle = outline;
      const eyeR = isWaking ? 2.6 : 2.1;
      ctx.beginPath();
      ctx.arc(-5.5, -15, eyeR, 0, Math.PI * 2);
      ctx.arc(5.5, -15, eyeR, 0, Math.PI * 2);
      ctx.fill();

      // Mouth (surprised 'o' when waking, warm smile otherwise)
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      if (isWaking) {
        ctx.beginPath();
        ctx.arc(0, -8.5, 3, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, -10.5, 4.5, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }

      // Exclamation mark when waking up
      if (isWaking) {
        ctx.font = '700 20px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e55959';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.strokeText('!', 0, -42);
        ctx.fillText('!', 0, -42);
      }
    }

    ctx.restore();
  }

  global.CatArt = {
    drawCatPortrait,
    drawCatSprite,
    drawLady,
  };
})(window);
