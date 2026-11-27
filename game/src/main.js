// Main game loop, state machine, audio triggers, and DOM binding for The Great Gobble Escape.

import { createAudio } from './audio.js';
import { BEST_KEY, STEP } from './config.js';
import {
  ACTION_CONFIRM,
  ACTION_DUCK,
  ACTION_JUMP,
  ACTION_PAUSE,
  createInput,
} from './input.js';
import { createRandom } from './random.js';
import {
  createRenderer,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';
import {
  createWorld,
  EVENT_CAUGHT,
  EVENT_CORN,
  EVENT_DUCK,
  EVENT_ESCAPED,
  EVENT_HIDE,
  EVENT_HIT,
  EVENT_JUMP,
  EVENT_NEAR_MISS,
  EVENT_OVEN,
  EVENT_SPOTTED,
} from './world.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusElem = document.getElementById('status');

const random = createRandom(seed);
const world = createWorld(random);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBestScore() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(val) {
  try {
    window.localStorage.setItem(BEST_KEY, String(val));
  } catch {}
}

function announce(msg) {
  if (statusElem) statusElem.textContent = msg;
}

if (shotName) {
  // Deterministic Shot Staging Mode
  const scene = stageShot(shotName, world);
  let framesPainted = 0;

  function renderShotFrame() {
    renderer.draw(world.state, scene.screen, scene.best);
    framesPainted += 1;
    if (framesPainted < 2) {
      requestAnimationFrame(renderShotFrame);
    } else {
      window.__shotReady = true;
    }
  }

  requestAnimationFrame(renderShotFrame);
} else {
  // Interactive Gameplay Loop
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let bestScore = readBestScore();
  let accumulator = 0;
  let lastTime = performance.now();

  function startGame() {
    audio.init();
    audio.gobble();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Game started! Tom is running from the farmer. Jump and duck to survive!');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > bestScore) {
      bestScore = world.state.score;
      saveBestScore(bestScore);
    }
    if (world.state.isEscaped) {
      audio.escape();
      announce(`Freedom achieved! Final score ${world.state.score}. Best record ${bestScore}.`);
    } else {
      audio.caught();
      announce(`Caught by farmer! Final score ${world.state.score}. Best record ${bestScore}.`);
    }
  }

  function handleInputActions() {
    const actions = input.takeActions();

    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
        return;
      }
    }

    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Game paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Game resumed.');
      }
    }
  }

  function loop(now) {
    const delta = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    accumulator += delta;

    handleInputActions();

    while (accumulator >= STEP) {
      if (screen === SCREEN_PLAY) {
        let inputAction = 0;
        if (input.isJumpHeld()) inputAction |= 1;
        if (input.isDuckHeld()) inputAction |= 2;

        const events = world.step(STEP, inputAction, false);

        // Audio Triggers
        if (events & EVENT_JUMP) audio.jump();
        if (events & EVENT_DUCK) audio.duck();
        if (events & EVENT_CORN) audio.corn();
        if (events & EVENT_HIT) audio.stumble();
        if (events & EVENT_HIDE) audio.hide();
        if (events & EVENT_SPOTTED) audio.spotted();
        if (events & EVENT_OVEN) audio.oven();
        if (events & EVENT_NEAR_MISS) audio.knife();

        if ((events & EVENT_CAUGHT) || (events & EVENT_ESCAPED)) {
          endGame();
        }
      } else if (screen === SCREEN_TITLE) {
        world.step(STEP, 0, true);
      }
      accumulator -= STEP;
    }

    renderer.draw(world.state, screen, bestScore);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
