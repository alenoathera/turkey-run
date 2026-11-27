// Autopilot and deterministic scene staging for real browser screenshots.
// Staged scenes produce byte-identical renders under headless Chromium for each required shot.

import {
  FIELD,
  HAZARDS,
  LIVES,
  STAGES,
  TOTAL_DISTANCE,
  TURKEY,
} from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  if (name === 'title' || name === 'start' || name === '1-title') {
    // Title Screen Shot: Grand autumn backdrop with Tom the turkey and farmer silhouette
    state.worldX = 120;
    state.distanceTraveled = 0;
    state.distanceRemaining = TOTAL_DISTANCE;
    return {
      screen: SCREEN_TITLE,
      best: 2850,
    };
  }

  if (name === 'play' || name === '2-play') {
    // Farmyard Mid-run Shot: Turkey leaping over a wooden fence, farmer pursuing, corn ahead, HUD lit
    state.stage = STAGES.FARMYARD;
    state.distanceTraveled = 220;
    state.distanceRemaining = TOTAL_DISTANCE - state.distanceTraveled;
    state.worldX = 480;
    state.score = 550;
    state.cornCount = 7;
    state.closeCalls = 2;
    state.lives = 3;

    // Turkey mid-jump
    state.turkey.x = TURKEY.baseX;
    state.turkey.y = FIELD.groundY - TURKEY.height - 78;
    state.turkey.vy = -120;
    state.turkey.onGround = false;
    state.turkey.animTime = 2.4;

    // Wooden fence directly under the jump
    state.obstacles = [
      {
        id: 101,
        kind: HAZARDS.FENCE,
        x: TURKEY.baseX + 16,
        y: FIELD.groundY - 52,
        width: 34,
        height: 52,
      },
      {
        id: 102,
        kind: HAZARDS.HAYSTACK,
        x: TURKEY.baseX + 340,
        y: FIELD.groundY - 78,
        width: 95,
        height: 78,
      },
    ];

    // Corn cob floating ahead to catch
    state.collectibles = [
      {
        id: 201,
        x: TURKEY.baseX + 140,
        y: FIELD.groundY - 95,
        width: 24,
        height: 32,
        collected: false,
      },
    ];

    // Farmer actively chasing at left with alert
    state.farmer.distance = 250;
    state.farmer.x = state.turkey.x - 250;
    state.farmer.state = 'CHASING';
    state.farmer.alertType = '!';
    state.farmer.alertTimer = 1.0;
    state.farmer.animTime = 3.6;

    // Popups
    state.popups = [
      {
        x: TURKEY.baseX + 20,
        y: state.turkey.y - 20,
        text: 'JUMP!',
        color: '#ffca28',
        life: 0.8,
        maxLife: 0.8,
      },
    ];

    return {
      screen: SCREEN_PLAY,
      best: 1950,
    };
  }

  if (name === 'kitchen' || name === '3-kitchen') {
    // Kitchen Stage Shot: Glowing OVEN doorway ahead, falling carving knife with shadow, farmer close behind
    state.stage = STAGES.KITCHEN;
    state.distanceTraveled = 880;
    state.distanceRemaining = TOTAL_DISTANCE - state.distanceTraveled;
    state.worldX = 1450;
    state.score = 2150;
    state.cornCount = 26;
    state.closeCalls = 6;
    state.lives = 2; // Lost 1 feather in intense kitchen

    // Turkey running forward urgently
    state.turkey.x = TURKEY.baseX;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.onGround = true;
    state.turkey.animTime = 7.8;

    // Massive glowing oven doorway ahead
    state.obstacles = [
      {
        id: 301,
        kind: HAZARDS.OVEN,
        x: 940,
        y: FIELD.groundY - 170,
        width: 140,
        height: 170,
        active: true,
      },
      // Falling carving knife telegraphed right between turkey and oven
      {
        id: 302,
        kind: HAZARDS.KNIFE,
        x: TURKEY.baseX + 180,
        y: FIELD.groundY - 180,
        width: 28,
        height: 64,
        vy: 560,
        targetY: FIELD.groundY,
        state: 'FALLING',
        warningTimer: 0,
        impact: false,
      },
    ];

    // Farmer close behind brandishing net
    state.farmer.distance = 180;
    state.farmer.x = state.turkey.x - 180;
    state.farmer.state = 'CHASING';
    state.farmer.alertType = '!';
    state.farmer.alertTimer = 1.0;
    state.farmer.animTime = 8.5;

    // Popups
    state.popups = [
      {
        x: TURKEY.baseX + 180,
        y: FIELD.groundY - 120,
        text: 'DODGE!',
        color: '#ff5722',
        life: 0.8,
        maxLife: 0.8,
      },
    ];

    return {
      screen: SCREEN_PLAY,
      best: 2150,
    };
  }

  // End Screen Shot (Default)
  state.stage = STAGES.KITCHEN;
  state.distanceTraveled = TOTAL_DISTANCE;
  state.distanceRemaining = 0;
  state.worldX = 1800;
  state.score = 2950;
  state.cornCount = 38;
  state.closeCalls = 9;
  state.lives = 3;
  state.isEscaped = true;

  return {
    screen: SCREEN_OVER,
    best: 2950,
  };
}
