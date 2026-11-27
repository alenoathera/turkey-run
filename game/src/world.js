// World physics simulation, obstacle generation, farmer chase AI, and stage progression.

import {
  CORN_POINTS,
  CLOSE_CALL_POINTS,
  FARMER,
  FIELD,
  HAZARDS,
  LIVES,
  PALETTE,
  STAGES,
  STEP,
  TOTAL_DISTANCE,
  TURKEY,
} from './config.js';

export const EVENT_JUMP = 1;
export const EVENT_DUCK = 2;
export const EVENT_CORN = 4;
export const EVENT_HIT = 8;
export const EVENT_HIDE = 16;
export const EVENT_SPOTTED = 32;
export const EVENT_NEAR_MISS = 64;
export const EVENT_OVEN = 128;
export const EVENT_CAUGHT = 256;
export const EVENT_ESCAPED = 512;

function rectOverlap(r1, r2) {
  return (
    r1.x < r2.x + r2.width &&
    r1.x + r1.width > r2.x &&
    r1.y < r2.y + r2.height &&
    r1.y + r1.height > r2.y
  );
}

export function createWorld(random) {
  let nextId = 1;

  const turkey = {
    x: TURKEY.baseX,
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    ducking: false,
    hidden: false,
    onGround: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    invulnerable: 0,
    stumbleTimer: 0,
    animTime: 0,
  };

  const farmer = {
    distance: FARMER.nominalDistance,
    x: TURKEY.baseX - FARMER.nominalDistance,
    y: FIELD.groundY - 84,
    state: 'CHASING', // 'CHASING' | 'SEARCHING' | 'LURCHING'
    searchTimer: 0,
    alertTimer: 0,
    alertType: null, // '?' | '!'
    animTime: 0,
  };

  const state = {
    turkey,
    farmer,
    stage: STAGES.FARMYARD,
    distanceRemaining: TOTAL_DISTANCE,
    distanceTraveled: 0,
    worldX: 0,
    score: 0,
    cornCount: 0,
    closeCalls: 0,
    lives: LIVES,
    elapsed: 0,
    isEscaped: false,
    isCaught: false,
    speedMultiplier: 1.0,
    obstacles: [],
    collectibles: [],
    particles: [],
    popups: [],
    spawnTimer: 0,
    knifeTimer: 0,
    cornTimer: 0,
    ovenSpawned: false,
  };

  function reset() {
    turkey.x = TURKEY.baseX;
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0;
    turkey.width = TURKEY.width;
    turkey.height = TURKEY.height;
    turkey.ducking = false;
    turkey.hidden = false;
    turkey.onGround = true;
    turkey.coyoteTimer = 0;
    turkey.jumpBufferTimer = 0;
    turkey.invulnerable = 0;
    turkey.stumbleTimer = 0;
    turkey.animTime = 0;

    farmer.distance = FARMER.nominalDistance;
    farmer.x = TURKEY.baseX - FARMER.nominalDistance;
    farmer.state = 'CHASING';
    farmer.searchTimer = 0;
    farmer.alertTimer = 0;
    farmer.alertType = null;
    farmer.animTime = 0;

    state.stage = STAGES.FARMYARD;
    state.distanceRemaining = TOTAL_DISTANCE;
    state.distanceTraveled = 0;
    state.worldX = 0;
    state.score = 0;
    state.cornCount = 0;
    state.closeCalls = 0;
    state.lives = LIVES;
    state.elapsed = 0;
    state.isEscaped = false;
    state.isCaught = false;
    state.speedMultiplier = 1.0;
    state.obstacles = [];
    state.collectibles = [];
    state.particles = [];
    state.popups = [];
    state.spawnTimer = 1.2;
    state.knifeTimer = 2.0;
    state.cornTimer = 1.0;
    state.ovenSpawned = false;
  }

  function addPopup(x, y, text, color) {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  function addDust(x, y, count = 5) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        x: x + (random() - 0.5) * 20,
        y: y + (random() - 0.5) * 10,
        vx: -60 - random() * 80,
        vy: -20 - random() * 50,
        life: 0.45,
        maxLife: 0.45,
        color: PALETTE.groundGrass,
        size: 3 + random() * 4,
      });
    }
  }

  function spawnObstacle() {
    const stageId = state.stage.id;
    const spawnX = FIELD.width + 60;
    const r = random();

    if (stageId === 1) {
      // Farmyard: Fences, Haystacks, Mud
      if (r < 0.45) {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.FENCE,
          x: spawnX,
          y: FIELD.groundY - 52,
          width: 34,
          height: 52,
        });
      } else if (r < 0.8) {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.HAYSTACK,
          x: spawnX,
          y: FIELD.groundY - 78,
          width: 95,
          height: 78,
        });
      } else {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.MUD,
          x: spawnX,
          y: FIELD.groundY - 14,
          width: 80,
          height: 14,
        });
      }
    } else if (stageId === 2) {
      // Barnyard: Barrels, Fences, Haystacks
      if (r < 0.45) {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.BARREL,
          x: spawnX,
          y: FIELD.groundY - 44,
          width: 44,
          height: 44,
          vx: -130,
          rotation: 0,
        });
      } else if (r < 0.75) {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.FENCE,
          x: spawnX,
          y: FIELD.groundY - 52,
          width: 34,
          height: 52,
        });
      } else {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.HAYSTACK,
          x: spawnX,
          y: FIELD.groundY - 78,
          width: 95,
          height: 78,
        });
      }
    } else {
      // Kitchen: Barrels, Fences, Mud
      if (r < 0.5) {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.BARREL,
          x: spawnX,
          y: FIELD.groundY - 44,
          width: 44,
          height: 44,
          vx: -160,
          rotation: 0,
        });
      } else {
        state.obstacles.push({
          id: nextId++,
          kind: HAZARDS.FENCE,
          x: spawnX,
          y: FIELD.groundY - 52,
          width: 34,
          height: 52,
        });
      }
    }
  }

  function spawnKnife() {
    const targetX = TURKEY.baseX - 40 + random() * 240;
    state.obstacles.push({
      id: nextId++,
      kind: HAZARDS.KNIFE,
      x: targetX,
      y: -80,
      width: 28,
      height: 64,
      vy: 580 + random() * 120,
      targetY: FIELD.groundY,
      state: 'FALLING',
      warningTimer: 0.5,
      impact: false,
      closeCallChecked: false,
    });
  }

  function spawnCorn() {
    const spawnX = FIELD.width + 40;
    const inAir = random() < 0.45;
    state.collectibles.push({
      id: nextId++,
      x: spawnX,
      y: inAir ? FIELD.groundY - 110 : FIELD.groundY - 35,
      width: 24,
      height: 32,
      collected: false,
    });
  }

  function updateStage() {
    if (state.distanceTraveled < STAGES.FARMYARD.distanceEnd) {
      state.stage = STAGES.FARMYARD;
    } else if (state.distanceTraveled < STAGES.BARNYARD.distanceEnd) {
      state.stage = STAGES.BARNYARD;
    } else {
      state.stage = STAGES.KITCHEN;
    }
    state.speedMultiplier = state.stage.speedMultiplier;
  }

  function step(dt, inputAction, harmless = false) {
    let events = 0;
    state.elapsed += dt;

    if (state.isEscaped || state.isCaught) {
      return events;
    }

    // Input processing
    const wantsJump = !!(inputAction & 1);
    const wantsDuck = !!(inputAction & 2);

    if (wantsJump) {
      turkey.jumpBufferTimer = TURKEY.jumpBufferTime;
    } else if (turkey.jumpBufferTimer > 0) {
      turkey.jumpBufferTimer -= dt;
    }

    // Ground & Coyote time
    if (turkey.onGround) {
      turkey.coyoteTimer = TURKEY.coyoteTime;
    } else if (turkey.coyoteTimer > 0) {
      turkey.coyoteTimer -= dt;
    }

    // Execute Jump
    if (turkey.jumpBufferTimer > 0 && turkey.coyoteTimer > 0) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.onGround = false;
      turkey.coyoteTimer = 0;
      turkey.jumpBufferTimer = 0;
      events |= EVENT_JUMP;
      addDust(turkey.x + 20, FIELD.groundY, 6);
    }

    // Ducking / Sliding
    turkey.ducking = wantsDuck;
    if (turkey.ducking) {
      turkey.height = TURKEY.duckHeight;
      events |= EVENT_DUCK;
    } else {
      turkey.height = TURKEY.height;
    }

    // Physics
    if (!turkey.onGround) {
      turkey.vy += TURKEY.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY - turkey.height) {
        turkey.y = FIELD.groundY - turkey.height;
        turkey.vy = 0;
        turkey.onGround = true;
        addDust(turkey.x + 20, FIELD.groundY, 4);
      }
    } else {
      turkey.y = FIELD.groundY - turkey.height;
    }

    // Run scrolling speed
    let scrollSpeed = TURKEY.runSpeed * state.speedMultiplier;
    if (turkey.stumbleTimer > 0) {
      turkey.stumbleTimer -= dt;
      scrollSpeed *= 0.55;
    }
    if (turkey.invulnerable > 0) {
      turkey.invulnerable -= dt;
    }

    state.worldX += scrollSpeed * dt;
    const distanceGain = (scrollSpeed * dt) / 36;
    state.distanceTraveled += distanceGain;
    state.distanceRemaining = Math.max(0, TOTAL_DISTANCE - state.distanceTraveled);
    updateStage();

    // Check Escape condition
    if (state.distanceRemaining <= 0 && !state.isEscaped) {
      state.isEscaped = true;
      events |= EVENT_ESCAPED;
      addPopup(turkey.x + 20, turkey.y - 40, 'FREEDOM ACHIEVED!', PALETTE.textGold);
      return events;
    }

    // Spawn kitchen oven obstacle when near the end of stage 3
    if (state.stage.id === 3 && state.distanceRemaining < 220 && !state.ovenSpawned) {
      state.ovenSpawned = true;
      state.obstacles.push({
        id: nextId++,
        kind: HAZARDS.OVEN,
        x: FIELD.width + 100,
        y: FIELD.groundY - 170,
        width: 140,
        height: 170,
        active: true,
      });
      events |= EVENT_OVEN;
    }

    // Spawner timers
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      state.spawnTimer = 1.35 + random() * 0.9;
    }

    // Gentle floating autumn breeze leaf
    if (state.stage.id !== 3 && random() < 0.05) {
      state.particles.push({
        x: FIELD.width + 20,
        y: random() * (FIELD.groundY - 100),
        vx: -120 - random() * 60,
        vy: 20 + Math.sin(state.elapsed * 4) * 30,
        life: 3.5,
        maxLife: 3.5,
        color: random() < 0.5 ? '#d97d25' : '#b85d19',
        size: 3 + random() * 3,
      });
    }

    if (state.stage.knifeRate > 0) {
      state.knifeTimer -= dt;
      if (state.knifeTimer <= 0) {
        spawnKnife();
        state.knifeTimer = (1.8 / state.stage.knifeRate) + random() * 0.7;
      }
    }

    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCorn();
      state.cornTimer = 1.2 + random() * 1.0;
    }

    // Check Hiding in Haystack
    let isInsideHaystack = false;
    for (const ob of state.obstacles) {
      if (ob.kind === HAZARDS.HAYSTACK) {
        const turkeyCenterX = turkey.x + turkey.width * 0.5;
        if (turkeyCenterX >= ob.x && turkeyCenterX <= ob.x + ob.width) {
          isInsideHaystack = true;
          break;
        }
      }
    }

    if (isInsideHaystack && turkey.ducking) {
      if (!turkey.hidden) {
        turkey.hidden = true;
        events |= EVENT_HIDE;
        addPopup(turkey.x + 20, turkey.y - 20, 'HIDDEN...', PALETTE.textGold);
      }
    } else {
      if (turkey.hidden) {
        turkey.hidden = false;
        if (farmer.state === 'SEARCHING') {
          farmer.state = 'CHASING';
          farmer.alertType = '!';
          farmer.alertTimer = 1.0;
          farmer.distance = Math.max(FARMER.minDistance, farmer.distance - 40);
          events |= EVENT_SPOTTED;
          addPopup(turkey.x + 20, turkey.y - 30, 'SPOTTED!', PALETTE.dangerRed);
        }
      }
    }

    // Farmer AI & Threat dynamics
    if (turkey.hidden) {
      if (farmer.state !== 'SEARCHING') {
        farmer.state = 'SEARCHING';
        farmer.searchTimer = FARMER.searchDuration;
        farmer.alertType = '?';
        farmer.alertTimer = FARMER.searchDuration;
      } else {
        farmer.searchTimer -= dt;
        farmer.distance = Math.min(FARMER.maxDistance, farmer.distance + FARMER.recoveryRate * 1.5 * dt);
        if (farmer.searchTimer <= 0) {
          farmer.state = 'CHASING';
          farmer.alertType = null;
        }
      }
    } else {
      if (farmer.state === 'SEARCHING') {
        farmer.state = 'CHASING';
        farmer.alertType = '!';
        farmer.alertTimer = 0.8;
      } else {
        // Farmer gradually drops back during clean runs
        if (turkey.stumbleTimer <= 0) {
          farmer.distance = Math.min(FARMER.maxDistance, farmer.distance + FARMER.recoveryRate * dt);
        }
      }
    }

    if (farmer.alertTimer > 0) {
      farmer.alertTimer -= dt;
      if (farmer.alertTimer <= 0) farmer.alertType = null;
    }

    farmer.x = turkey.x - farmer.distance;

    // Check Farmer Catch
    if (farmer.distance <= FARMER.catchDistance && !harmless && !turkey.hidden) {
      state.isCaught = true;
      events |= EVENT_CAUGHT;
      addPopup(turkey.x + 20, turkey.y - 30, 'CAUGHT!', PALETTE.dangerRed);
      return events;
    }

    // Update Obstacles
    const turkeyBox = {
      x: turkey.x + 10,
      y: turkey.y + 6,
      width: turkey.width - 20,
      height: turkey.height - 10,
    };

    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const ob = state.obstacles[i];

      if (ob.kind === HAZARDS.BARREL) {
        ob.x += (ob.vx - scrollSpeed) * dt;
        ob.rotation += 8 * dt;
      } else if (ob.kind === HAZARDS.KNIFE) {
        if (ob.warningTimer > 0) {
          ob.warningTimer -= dt;
          ob.x -= scrollSpeed * dt;
        } else {
          ob.y += ob.vy * dt;
          ob.x -= scrollSpeed * dt;
          if (ob.y + ob.height >= ob.targetY) {
            ob.y = ob.targetY - ob.height;
            ob.impact = true;
          }
        }
      } else {
        ob.x -= scrollSpeed * dt;
      }

      // Check collisions with turkey
      if (!harmless && turkey.invulnerable <= 0 && !turkey.hidden) {
        let collides = false;

        if (ob.kind === HAZARDS.FENCE) {
          collides = rectOverlap(turkeyBox, ob);
        } else if (ob.kind === HAZARDS.BARREL) {
          collides = rectOverlap(turkeyBox, ob);
        } else if (ob.kind === HAZARDS.MUD) {
          if (rectOverlap(turkeyBox, ob) && turkey.onGround) {
            turkey.stumbleTimer = 0.5;
            farmer.distance = Math.max(FARMER.minDistance, farmer.distance - 20 * dt);
          }
        } else if (ob.kind === HAZARDS.KNIFE) {
          if (ob.state === 'FALLING' && ob.warningTimer <= 0) {
            collides = rectOverlap(turkeyBox, ob);
            // Near-miss style reward
            if (!collides && !ob.closeCallChecked) {
              const distX = Math.abs((ob.x + ob.width / 2) - (turkey.x + turkey.width / 2));
              const distY = Math.abs((ob.y + ob.height / 2) - (turkey.y + turkey.height / 2));
              if (distX < 65 && distY < 65) {
                ob.closeCallChecked = true;
                state.score += CLOSE_CALL_POINTS;
                state.closeCalls += 1;
                events |= EVENT_NEAR_MISS;
                addPopup(turkey.x + 20, turkey.y - 30, '+25 CLOSE!', PALETTE.textGold);
              }
            }
          }
        } else if (ob.kind === HAZARDS.OVEN) {
          if (rectOverlap(turkeyBox, ob)) {
            state.isCaught = true;
            events |= EVENT_CAUGHT;
            addPopup(turkey.x + 20, turkey.y - 30, 'ROASTED!', PALETTE.dangerRed);
            return events;
          }
        }

        if (collides) {
          state.lives -= 1;
          turkey.invulnerable = TURKEY.invulnerableTime;
          turkey.stumbleTimer = 0.8;
          farmer.distance = Math.max(FARMER.minDistance, farmer.distance - FARMER.stumbleCatchRate);
          farmer.alertType = '!';
          farmer.alertTimer = 1.0;
          events |= EVENT_HIT;
          addDust(turkey.x + 20, turkey.y + turkey.height, 8);
          addPopup(turkey.x + 20, turkey.y - 30, '-1 FEATHER!', PALETTE.dangerRed);

          if (state.lives <= 0) {
            state.isCaught = true;
            events |= EVENT_CAUGHT;
            addPopup(turkey.x + 20, turkey.y - 40, 'CAUGHT FOR DINNER!', PALETTE.dangerRed);
            return events;
          }
        }
      }

      // Cleanup offscreen obstacles
      if (ob.x < -200) {
        state.obstacles.splice(i, 1);
      }
    }

    // Update Collectibles
    for (let i = state.collectibles.length - 1; i >= 0; i -= 1) {
      const c = state.collectibles[i];
      c.x -= scrollSpeed * dt;

      if (!c.collected && rectOverlap(turkeyBox, c)) {
        c.collected = true;
        state.score += CORN_POINTS;
        state.cornCount += 1;
        events |= EVENT_CORN;
        addPopup(c.x, c.y - 20, '+50 CORN!', PALETTE.textGold);
      }

      if (c.x < -80 || c.collected) {
        state.collectibles.splice(i, 1);
      }
    }

    // Update Particles
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      }
    }

    // Update Popups
    for (let i = state.popups.length - 1; i >= 0; i -= 1) {
      const pop = state.popups[i];
      pop.y -= 35 * dt;
      pop.life -= dt;
      if (pop.life <= 0) {
        state.popups.splice(i, 1);
      }
    }

    // Animation timers
    turkey.animTime += dt * (scrollSpeed / TURKEY.runSpeed);
    farmer.animTime += dt * 4.5;

    return events;
  }

  return {
    state,
    reset,
    step,
  };
}
