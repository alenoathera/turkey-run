// Canvas 2D renderer for The Great Gobble Escape.
// Renders autumn parallax scenery, animated characters, stage-specific hazards, kitchen oven, and HUD.

import {
  FIELD,
  FONT,
  HAZARDS,
  LIVES,
  PALETTE,
  STAGES,
  TOTAL_DISTANCE,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio);
    const h = Math.round(window.innerHeight * ratio);
    canvas.width = w;
    canvas.height = h;
    view.scale = Math.min(w / FIELD.width, h / FIELD.height);
    view.x = (w - FIELD.width * view.scale) / 2;
    view.y = (h - FIELD.height * view.scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  function drawBackground(state) {
    const isKitchen = state.stage.id === 3;
    const wx = state.worldX;

    if (!isKitchen) {
      // Outdoor Autumn Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
      skyGrad.addColorStop(0, PALETTE.skyTop);
      skyGrad.addColorStop(1, PALETTE.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

      // Distant Autumn Sun
      ctx.fillStyle = PALETTE.sunGlow;
      ctx.beginPath();
      ctx.arc(1020, 160, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.sun;
      ctx.beginPath();
      ctx.arc(1020, 160, 48, 0, Math.PI * 2);
      ctx.fill();

      // Far Mountains Layer (0.08x scroll)
      ctx.fillStyle = PALETTE.mountains;
      ctx.beginPath();
      ctx.moveTo(0, FIELD.groundY);
      for (let x = 0; x <= FIELD.width; x += 160) {
        const offset = ((x + wx * 0.08) % 640) - 320;
        const my = 330 + Math.sin(offset * 0.015) * 60;
        ctx.lineTo(x, my);
      }
      ctx.lineTo(FIELD.width, FIELD.groundY);
      ctx.closePath();
      ctx.fill();

      // Rolling Hills Layer (0.2x scroll)
      ctx.fillStyle = PALETTE.hills;
      ctx.beginPath();
      ctx.moveTo(0, FIELD.groundY);
      for (let x = 0; x <= FIELD.width; x += 120) {
        const offset = ((x + wx * 0.2) % 480) - 240;
        const hy = 420 + Math.sin(offset * 0.02) * 45;
        ctx.lineTo(x, hy);
      }
      ctx.lineTo(FIELD.width, FIELD.groundY);
      ctx.closePath();
      ctx.fill();

      // Midground Silos & Pine Trees (0.45x scroll)
      ctx.fillStyle = PALETTE.treesMid;
      const treeSpacing = 220;
      const startTree = Math.floor((wx * 0.45) / treeSpacing) * treeSpacing - (wx * 0.45);
      for (let tx = startTree - 100; tx < FIELD.width + 100; tx += treeSpacing) {
        // Red Barn / Silo occasionally
        if (Math.abs(Math.sin(tx * 0.05)) > 0.7) {
          ctx.fillStyle = '#8a2d1d';
          ctx.fillRect(tx, FIELD.groundY - 110, 60, 110);
          ctx.beginPath();
          ctx.arc(tx + 30, FIELD.groundY - 110, 30, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = PALETTE.treesMid;
        } else {
          // Pine tree
          ctx.beginPath();
          ctx.moveTo(tx + 25, FIELD.groundY - 130);
          ctx.lineTo(tx + 50, FIELD.groundY);
          ctx.lineTo(tx, FIELD.groundY);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Ground & Track
      ctx.fillStyle = PALETTE.ground;
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);

      ctx.fillStyle = PALETTE.groundGrass;
      ctx.fillRect(0, FIELD.groundY, FIELD.width, 14);

      // Running dirt path texture
      ctx.fillStyle = PALETTE.groundTrack;
      ctx.fillRect(0, FIELD.groundY + 14, FIELD.width, 36);
      ctx.fillStyle = '#42240e';
      const markOffset = (wx * 1.0) % 50;
      for (let mx = -markOffset; mx < FIELD.width; mx += 50) {
        ctx.fillRect(mx, FIELD.groundY + 28, 18, 4);
      }
    } else {
      // Kitchen Approach Interior
      const kitchenGrad = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
      kitchenGrad.addColorStop(0, PALETTE.skyKitchenTop);
      kitchenGrad.addColorStop(1, PALETTE.skyKitchenBottom);
      ctx.fillStyle = kitchenGrad;
      ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

      // Wooden beams on ceiling
      ctx.fillStyle = '#1c0f12';
      ctx.fillRect(0, 0, FIELD.width, 40);
      const beamOffset = (wx * 0.4) % 180;
      for (let bx = -beamOffset; bx < FIELD.width; bx += 180) {
        ctx.fillRect(bx, 0, 32, 70);
      }

      // Brick wall background
      ctx.fillStyle = '#3a1b18';
      ctx.fillRect(0, 70, FIELD.width, FIELD.groundY - 70);
      ctx.strokeStyle = '#220d0b';
      ctx.lineWidth = 2;
      for (let by = 90; by < FIELD.groundY; by += 28) {
        ctx.beginPath();
        ctx.moveTo(0, by);
        ctx.lineTo(FIELD.width, by);
        ctx.stroke();
      }

      // Hanging copper cookware
      const panOffset = (wx * 0.5) % 240;
      for (let px = -panOffset; px < FIELD.width; px += 240) {
        ctx.fillStyle = '#b85d19';
        ctx.beginPath();
        ctx.arc(px + 40, 110, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px + 38, 70, 4, 30);
      }

      // Kitchen tiled ground
      ctx.fillStyle = PALETTE.groundKitchen;
      ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);

      // Tile grout pattern
      ctx.strokeStyle = PALETTE.tileBorder;
      ctx.lineWidth = 3;
      const tileOffset = (wx * 1.0) % 60;
      for (let tx = -tileOffset; tx < FIELD.width; tx += 60) {
        ctx.beginPath();
        ctx.moveTo(tx, FIELD.groundY);
        ctx.lineTo(tx, FIELD.height);
        ctx.stroke();
      }
      for (let ty = FIELD.groundY; ty < FIELD.height; ty += 40) {
        ctx.beginPath();
        ctx.moveTo(0, ty);
        ctx.lineTo(FIELD.width, ty);
        ctx.stroke();
      }
    }
  }

  function drawTurkey(turkey, wx) {
    if (turkey.invulnerable > 0 && Math.floor(turkey.invulnerable * 14) % 2 === 0) {
      return; // Flash effect
    }

    if (turkey.hidden) {
      // Tom peeking from haystack
      ctx.save();
      ctx.translate(turkey.x + 35, FIELD.groundY - 25);
      // Small head peeking out
      ctx.fillStyle = PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      // Scared eyes
      ctx.fillStyle = PALETTE.turkeyEye;
      ctx.beginPath();
      ctx.arc(5, -4, 5, 0, Math.PI * 2);
      ctx.arc(-5, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyPupil;
      ctx.beginPath();
      ctx.arc(6, -4, 2, 0, Math.PI * 2);
      ctx.arc(-4, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      // Beak & Wattle
      ctx.fillStyle = PALETTE.turkeyBeak;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(8, 3);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyWattle;
      ctx.fillRect(1, 5, 4, 8);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(turkey.x, turkey.y);

    const isDucking = turkey.ducking;
    const isAirborne = !turkey.onGround;
    const runCycle = Math.sin(turkey.animTime * 12);

    // Turkey Tail Feathers fan
    const tailColors = PALETTE.tailFeathers;
    const numFeathers = 6;
    for (let i = 0; i < numFeathers; i += 1) {
      const angle = (-Math.PI * 0.75) + (i / (numFeathers - 1)) * (Math.PI * 0.55) + (isAirborne ? 0.15 : runCycle * 0.08);
      ctx.fillStyle = tailColors[i % tailColors.length];
      ctx.save();
      ctx.translate(16, isDucking ? 24 : 34);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, -26, isDucking ? 7 : 10, isDucking ? 22 : 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Turkey Body
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    if (isDucking) {
      ctx.ellipse(36, 22, 34, 15, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(36, 32, 28, 22, -0.15, 0, Math.PI * 2);
    }
    ctx.fill();

    // Chest & Wing
    ctx.fillStyle = PALETTE.turkeyChest;
    ctx.beginPath();
    if (isDucking) {
      ctx.ellipse(38, 20, 20, 10, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(38, 32, 18, 14, 0.2, 0, Math.PI * 2);
    }
    ctx.fill();

    // Neck & Head
    const headX = isDucking ? 62 : 56;
    const headY = isDucking ? 14 : 15;
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(headX, headY, isDucking ? 12 : 15, 0, Math.PI * 2);
    ctx.fill();

    // Eye (looking backwards towards farmer!)
    ctx.fillStyle = PALETTE.turkeyEye;
    ctx.beginPath();
    ctx.arc(headX - 4, headY - 3, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyPupil;
    ctx.beginPath();
    ctx.arc(headX - 6, headY - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 22, headY + 3);
    ctx.lineTo(headX + 8, headY + 8);
    ctx.closePath();
    ctx.fill();

    // Red Wattle
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(headX + 8, headY + 9 + (runCycle * 2), 4, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = PALETTE.turkeyLeg;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (isAirborne) {
      // Tucked jump legs
      ctx.beginPath();
      ctx.moveTo(26, turkey.height - 12);
      ctx.lineTo(20, turkey.height - 4);
      ctx.moveTo(42, turkey.height - 12);
      ctx.lineTo(46, turkey.height - 6);
      ctx.stroke();
    } else if (isDucking) {
      // Sliding crouch legs
      ctx.beginPath();
      ctx.moveTo(20, turkey.height - 4);
      ctx.lineTo(10, turkey.height);
      ctx.stroke();
    } else {
      // Running legs
      const leg1Angle = runCycle * 0.7;
      const leg2Angle = -runCycle * 0.7;
      // Leg 1
      ctx.beginPath();
      ctx.moveTo(28, 48);
      ctx.lineTo(28 + Math.sin(leg1Angle) * 16, 48 + Math.cos(leg1Angle) * 16);
      ctx.stroke();
      // Leg 2
      ctx.beginPath();
      ctx.moveTo(42, 48);
      ctx.lineTo(42 + Math.sin(leg2Angle) * 16, 48 + Math.cos(leg2Angle) * 16);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFarmer(farmer) {
    ctx.save();
    ctx.translate(farmer.x, farmer.y);

    const runCycle = Math.sin(farmer.animTime);
    const isSearching = farmer.state === 'SEARCHING';

    // Farmer Body / Flannel shirt
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(18, 22, 28, 30);

    // Overalls
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(18, 36, 28, 24);
    // Overalls straps
    ctx.fillRect(20, 22, 6, 14);
    ctx.fillRect(38, 22, 6, 14);

    // Head
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(32, 14, 12, 0, Math.PI * 2);
    ctx.fill();

    // Nose & Angry Eyes
    ctx.fillStyle = '#d48865';
    ctx.fillRect(38, 12, 6, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(34, 10, 4, 3);
    ctx.fillStyle = '#111111';
    ctx.fillRect(35, 10, 2, 2);

    // Straw Hat
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.fillRect(14, 4, 36, 5); // Brim
    ctx.fillRect(22, -6, 20, 10); // Crown
    ctx.fillStyle = PALETTE.farmerHatBand;
    ctx.fillRect(22, 1, 20, 3);

    // Arms & Catch Net / Fork
    ctx.strokeStyle = PALETTE.farmerSkin;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isSearching) {
      // Puzzled scratching head
      ctx.moveTo(22, 28);
      ctx.lineTo(10, 20);
      ctx.lineTo(24, 6);
      ctx.moveTo(42, 28);
      ctx.lineTo(52, 40);
    } else {
      // Reaching forward aggressively
      ctx.moveTo(22, 28);
      ctx.lineTo(48, 26 + runCycle * 6);
      ctx.moveTo(38, 28);
      ctx.lineTo(60, 24 - runCycle * 6);
    }
    ctx.stroke();

    // Farmer Net
    if (!isSearching) {
      ctx.strokeStyle = PALETTE.farmerNetHandle;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(46, 26 + runCycle * 6);
      ctx.lineTo(92, 18);
      ctx.stroke();

      // Net ring & mesh
      ctx.strokeStyle = '#b8c2cc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(92, 18, 12, 22, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.beginPath();
      ctx.ellipse(104, 20, 16, 18, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 8;
    ctx.beginPath();
    if (isSearching) {
      ctx.moveTo(24, 60);
      ctx.lineTo(24, 82);
      ctx.moveTo(40, 60);
      ctx.lineTo(40, 82);
    } else {
      ctx.moveTo(24, 60);
      ctx.lineTo(24 + runCycle * 14, 82);
      ctx.moveTo(40, 60);
      ctx.lineTo(40 - runCycle * 14, 82);
    }
    ctx.stroke();

    // Alert Speech Bubble
    if (farmer.alertType) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32, -26, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = farmer.alertType === '!' ? PALETTE.dangerRed : '#ff9800';
      ctx.font = `bold 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(farmer.alertType, 32, -25);
    }

    ctx.restore();
  }

  function drawObstacle(ob) {
    if (ob.kind === HAZARDS.FENCE) {
      // Wooden Split-rail Fence
      ctx.fillStyle = PALETTE.fencePost;
      ctx.fillRect(ob.x + 2, ob.y, 8, ob.height);
      ctx.fillRect(ob.x + ob.width - 10, ob.y, 8, ob.height);
      ctx.fillStyle = PALETTE.fenceWood;
      ctx.fillRect(ob.x, ob.y + 8, ob.width, 10);
      ctx.fillRect(ob.x, ob.y + 28, ob.width, 10);
    } else if (ob.kind === HAZARDS.HAYSTACK) {
      // Golden Haystack with hide hollow
      ctx.fillStyle = PALETTE.haystackBody;
      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y + ob.height);
      ctx.quadraticCurveTo(ob.x + 10, ob.y + 10, ob.x + ob.width * 0.5, ob.y);
      ctx.quadraticCurveTo(ob.x + ob.width - 10, ob.y + 10, ob.x + ob.width, ob.y + ob.height);
      ctx.closePath();
      ctx.fill();

      // Straw detail strokes
      ctx.strokeStyle = PALETTE.haystackDark;
      ctx.lineWidth = 2;
      for (let s = 10; s < ob.width - 10; s += 16) {
        ctx.beginPath();
        ctx.moveTo(ob.x + s, ob.y + 20);
        ctx.lineTo(ob.x + s + 6, ob.y + 45);
        ctx.stroke();
      }

      // Hidey-hole hollow in the center
      ctx.fillStyle = PALETTE.haystackHole;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width * 0.5, ob.y + ob.height - 24, 20, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === HAZARDS.MUD) {
      // Mud puddle
      ctx.fillStyle = PALETTE.mud;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width * 0.5, ob.y + ob.height * 0.5, ob.width * 0.5, ob.height * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === HAZARDS.BARREL) {
      // Rolling Barrel
      ctx.save();
      ctx.translate(ob.x + ob.width * 0.5, ob.y + ob.height * 0.5);
      ctx.rotate(ob.rotation);
      ctx.fillStyle = PALETTE.barrelWood;
      ctx.beginPath();
      ctx.arc(0, 0, ob.width * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.barrelHoop;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-ob.width * 0.5, 0);
      ctx.lineTo(ob.width * 0.5, 0);
      ctx.moveTo(0, -ob.height * 0.5);
      ctx.lineTo(0, ob.height * 0.5);
      ctx.stroke();
      ctx.restore();
    } else if (ob.kind === HAZARDS.KNIFE) {
      // Telegraphed Shadow on ground
      const progress = Math.min(1, Math.max(0, ob.y / (ob.targetY - ob.height)));
      const shadowRadius = 8 + progress * 16;
      ctx.fillStyle = PALETTE.shadow;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width * 0.5, ob.targetY - 4, shadowRadius, shadowRadius * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Falling Carving Knife (point down)
      ctx.save();
      ctx.translate(ob.x, ob.y);
      // Handle
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(8, 0, 12, 18);
      ctx.fillStyle = '#f5a623';
      ctx.fillRect(12, 6, 4, 4); // Brass rivet
      // Blade
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(8, 18);
      ctx.lineTo(20, 18);
      ctx.lineTo(14, ob.height);
      ctx.closePath();
      ctx.fill();
      // Blade Glint
      ctx.fillStyle = PALETTE.knifeGlint;
      ctx.beginPath();
      ctx.moveTo(11, 20);
      ctx.lineTo(14, 20);
      ctx.lineTo(14, ob.height - 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (ob.kind === HAZARDS.OVEN) {
      // Massive Roaring Brick Oven
      ctx.save();
      ctx.translate(ob.x, ob.y);

      // Brick Structure
      ctx.fillStyle = PALETTE.ovenBrick;
      ctx.fillRect(0, 0, ob.width, ob.height);
      ctx.strokeStyle = PALETTE.ovenMortar;
      ctx.lineWidth = 3;
      for (let oy = 20; oy < ob.height; oy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, oy);
        ctx.lineTo(ob.width, oy);
        ctx.stroke();
      }

      // Arched Fiery Doorway with Heat Shimmer
      ctx.fillStyle = '#140502';
      ctx.beginPath();
      ctx.arc(ob.width * 0.5, 90, 48, Math.PI, 0);
      ctx.rect(ob.width * 0.5 - 48, 90, 96, ob.height - 90);
      ctx.fill();

      // Heat shimmer waves above the oven arch
      ctx.strokeStyle = 'rgba(255, 150, 50, 0.4)';
      ctx.lineWidth = 2;
      for (let w = 0; w < 3; w += 1) {
        ctx.beginPath();
        const waveY = 30 + w * 12;
        ctx.moveTo(ob.width * 0.2, waveY);
        ctx.quadraticCurveTo(ob.width * 0.5, waveY + Math.sin((ob.x + w * 30) * 0.05) * 8, ob.width * 0.8, waveY);
        ctx.stroke();
      }

      // Intense Fire Inside
      const fireGrad = ctx.createRadialGradient(
        ob.width * 0.5,
        ob.height - 20,
        10,
        ob.width * 0.5,
        ob.height - 20,
        60,
      );
      fireGrad.addColorStop(0, PALETTE.ovenFire);
      fireGrad.addColorStop(0.6, PALETTE.ovenGlow);
      fireGrad.addColorStop(1, '#941505');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(ob.width * 0.5, 96, 42, Math.PI, 0);
      ctx.rect(ob.width * 0.5 - 42, 96, 84, ob.height - 96);
      ctx.fill();

      // Sign on top
      ctx.fillStyle = PALETTE.ovenSign;
      ctx.fillRect(10, -22, ob.width - 20, 26);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, -22, ob.width - 20, 26);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OVEN: ROAST TURKEY', ob.width * 0.5, -9);

      ctx.restore();
    }
  }

  function drawCollectible(c) {
    // Golden Corn Cob
    ctx.save();
    ctx.translate(c.x, c.y);

    // Green Husk
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.ellipse(6, 18, 5, 14, -0.3, 0, Math.PI * 2);
    ctx.ellipse(18, 18, 5, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Yellow Kernel Cob
    ctx.fillStyle = PALETTE.cornKernel;
    ctx.beginPath();
    ctx.ellipse(12, 14, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shine
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, 8, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawParticles(particles) {
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
  }

  function drawPopups(popups) {
    for (const pop of popups) {
      const alpha = Math.max(0, pop.life / pop.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pop.color;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.font = `bold 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function drawHUD(state, bestScore) {
    // Top Left: Feathers / Lives
    ctx.fillStyle = PALETTE.hudBg;
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 2;
    ctx.fillRect(20, 16, 170, 54);
    ctx.strokeRect(20, 16, 170, 54);

    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('FEATHERS (LIVES)', 32, 32);

    for (let i = 0; i < LIVES; i += 1) {
      const active = i < state.lives;
      ctx.fillStyle = active ? PALETTE.featherLive : PALETTE.featherLost;
      ctx.save();
      ctx.translate(44 + i * 44, 52);
      ctx.rotate(0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Top Center: Stage & Freedom Distance
    ctx.fillStyle = PALETTE.hudBg;
    ctx.fillRect(FIELD.width * 0.5 - 190, 16, 380, 54);
    ctx.strokeRect(FIELD.width * 0.5 - 190, 16, 380, 54);

    ctx.fillStyle = PALETTE.textGold;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${state.stage.name} — FREEDOM: ${Math.round(state.distanceRemaining)}m`, FIELD.width * 0.5, 34);

    // Progress Bar
    const progress = Math.min(1, Math.max(0, state.distanceTraveled / TOTAL_DISTANCE));
    ctx.fillStyle = '#2d1f33';
    ctx.fillRect(FIELD.width * 0.5 - 160, 44, 320, 14);
    ctx.fillStyle = PALETTE.safeGreen;
    ctx.fillRect(FIELD.width * 0.5 - 160, 44, 320 * progress, 14);
    ctx.strokeStyle = '#5a3d6b';
    ctx.strokeRect(FIELD.width * 0.5 - 160, 44, 320, 14);

    // Top Right: Score & Best
    ctx.fillStyle = PALETTE.hudBg;
    ctx.fillRect(FIELD.width - 240, 16, 220, 54);
    ctx.strokeRect(FIELD.width - 240, 16, 220, 54);

    ctx.fillStyle = PALETTE.textGold;
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE: ${state.score}`, FIELD.width - 32, 40);

    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`BEST: ${Math.max(state.score, bestScore)}`, FIELD.width - 32, 58);

    // Bottom Left: Farmer Threat Gauge
    const threatWidth = 220;
    ctx.fillStyle = PALETTE.hudBg;
    ctx.fillRect(20, FIELD.height - 48, threatWidth, 34);
    ctx.strokeRect(20, FIELD.height - 48, threatWidth, 34);

    const farmerDist = state.farmer.distance;
    const threatRatio = Math.max(0, Math.min(1, (360 - farmerDist) / 260));
    ctx.fillStyle = threatRatio > 0.65 ? PALETTE.dangerRed : (threatRatio > 0.35 ? '#ffb300' : PALETTE.safeGreen);
    ctx.fillRect(24, FIELD.height - 44, (threatWidth - 8) * threatRatio, 26);

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`FARMER THREAT: ${Math.round(threatRatio * 100)}%`, 30, FIELD.height - 27);
  }

  function drawTitleScreen() {
    // Backdrop Tint
    ctx.fillStyle = 'rgba(18, 12, 22, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Centerpiece Plaque
    const boxW = 820;
    const boxH = 530;
    const bx = (FIELD.width - boxW) / 2;
    const by = (FIELD.height - boxH) / 2 - 10;

    ctx.fillStyle = '#241416';
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 4;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeRect(bx, by, boxW, boxH);

    // Title Header
    ctx.fillStyle = PALETTE.textGold;
    ctx.font = `bold 48px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE GREAT GOBBLE ESCAPE', FIELD.width * 0.5, by + 68);

    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = `italic 20px ${FONT}`;
    ctx.fillText('Flee the Thanksgiving Dinner Table! Reach Freedom Forest!', FIELD.width * 0.5, by + 104);

    // Hero Illustration: Big Turkey & Farmer Silhouette
    ctx.save();
    ctx.translate(FIELD.width * 0.5 - 60, by + 175);
    // Silhouette of chasing farmer behind
    ctx.fillStyle = 'rgba(20, 10, 15, 0.65)';
    ctx.beginPath();
    ctx.arc(-80, 20, 28, 0, Math.PI * 2);
    ctx.rect(-95, 45, 30, 45);
    ctx.fill();
    // Big Turkey
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(30, 40, 52, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(70, 15, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(85, 10);
    ctx.lineTo(110, 20);
    ctx.lineTo(85, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(82, 35, 7, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(65, 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(67, 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Instructions Box
    ctx.fillStyle = '#180d12';
    ctx.fillRect(bx + 40, by + 290, boxW - 80, 120);
    ctx.strokeStyle = '#4a2522';
    ctx.strokeRect(bx + 40, by + 290, boxW - 80, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 18px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('HOW TO SURVIVE:', bx + 60, by + 322);

    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.textMuted;
    ctx.fillText('• [SPACE / W / UP / TAP TOP] — Jump over fences, puddles & knives', bx + 60, by + 352);
    ctx.fillText('• [S / DOWN / TAP BOTTOM] — Duck & slide under hazards', bx + 60, by + 376);
    ctx.fillText('• [HOLD DOWN NEAR HAYSTACK] — HIDE from the farmer until he gives up!', bx + 60, by + 400);

    // Call to Action Button
    ctx.fillStyle = PALETTE.hudBorder;
    ctx.fillRect(FIELD.width * 0.5 - 180, by + 438, 360, 52);
    ctx.fillStyle = '#111111';
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLICK OR PRESS SPACE TO RUN!', FIELD.width * 0.5, by + 464);
  }

  function drawEndScreen(state, bestScore) {
    ctx.fillStyle = 'rgba(16, 8, 18, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    const boxW = 760;
    const boxH = 490;
    const bx = (FIELD.width - boxW) / 2;
    const by = (FIELD.height - boxH) / 2;

    ctx.fillStyle = '#221217';
    ctx.strokeStyle = state.isEscaped ? PALETTE.safeGreen : PALETTE.dangerRed;
    ctx.lineWidth = 4;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.textAlign = 'center';
    if (state.isEscaped) {
      ctx.fillStyle = PALETTE.textGold;
      ctx.font = `bold 42px ${FONT}`;
      ctx.fillText('FREEDOM ACHIEVED! TOM SURVIVES!', FIELD.width * 0.5, by + 68);
      ctx.fillStyle = '#81c784';
      ctx.font = `18px ${FONT}`;
      ctx.fillText('Tom escaped into Freedom Forest! No Thanksgiving dinner today!', FIELD.width * 0.5, by + 104);
    } else {
      ctx.fillStyle = PALETTE.dangerRed;
      ctx.font = `bold 42px ${FONT}`;
      ctx.fillText('CAUGHT FOR THANKSGIVING DINNER!', FIELD.width * 0.5, by + 68);
      ctx.fillStyle = '#ef9a9a';
      ctx.font = `18px ${FONT}`;
      ctx.fillText('Chef Special Tonight: Roast Turkey with Herb Stuffing...', FIELD.width * 0.5, by + 104);
    }

    // Stats Table
    ctx.fillStyle = '#180d12';
    ctx.fillRect(bx + 40, by + 130, boxW - 80, 230);
    ctx.strokeStyle = '#4a2522';
    ctx.strokeRect(bx + 40, by + 130, boxW - 80, 230);

    const stats = [
      ['FINAL SCORE', String(state.score)],
      ['BEST RECORD', String(Math.max(state.score, bestScore))],
      ['DISTANCE REACHED', `${Math.round(state.distanceTraveled)}m / ${TOTAL_DISTANCE}m`],
      ['CORN COLLECTED', `${state.cornCount} cobs`],
      ['CLOSE CALLS DODGED', `${state.closeCalls} near-misses`],
    ];

    stats.forEach(([label, val], idx) => {
      const sy = by + 168 + idx * 36;
      ctx.fillStyle = PALETTE.textMuted;
      ctx.font = `18px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(label, bx + 70, sy);
      ctx.fillStyle = PALETTE.textGold;
      ctx.font = `bold 20px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(val, bx + boxW - 70, sy);
    });

    // Play Again Button
    ctx.fillStyle = state.isEscaped ? PALETTE.safeGreen : PALETTE.hudBorder;
    ctx.fillRect(FIELD.width * 0.5 - 190, by + 390, 380, 56);
    ctx.fillStyle = '#111111';
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PLAY AGAIN (PRESS SPACE)', FIELD.width * 0.5, by + 418);
  }

  function drawPausedScreen() {
    ctx.fillStyle = 'rgba(12, 6, 14, 0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.fillStyle = PALETTE.textGold;
    ctx.font = `bold 46px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME PAUSED', FIELD.width * 0.5, FIELD.height * 0.5 - 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = `20px ${FONT}`;
    ctx.fillText('Press P or click anywhere to Resume Running', FIELD.width * 0.5, FIELD.height * 0.5 + 24);
  }

  function draw(state, screen, bestScore = 0) {
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Black letterbox background
    ctx.fillStyle = '#0c070f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center and scale to playfield
    ctx.translate(view.x, view.y);
    ctx.scale(view.scale, view.scale);

    // Draw Parallax World
    drawBackground(state);

    // Draw Obstacles
    for (const ob of state.obstacles) {
      drawObstacle(ob);
    }

    // Draw Collectibles
    for (const c of state.collectibles) {
      if (!c.collected) drawCollectible(c);
    }

    // Draw Particles
    drawParticles(state.particles);

    // Draw Entities
    drawFarmer(state.farmer);
    drawTurkey(state.turkey, state.worldX);

    // Draw Floating Popups
    drawPopups(state.popups);

    // Draw HUD
    drawHUD(state, bestScore);

    // Overlay Screen state
    if (screen === SCREEN_TITLE) {
      drawTitleScreen();
    } else if (screen === SCREEN_PAUSED) {
      drawPausedScreen();
    } else if (screen === SCREEN_OVER) {
      drawEndScreen(state, bestScore);
    }

    ctx.restore();
  }

  return {
    draw,
    resize,
  };
}
