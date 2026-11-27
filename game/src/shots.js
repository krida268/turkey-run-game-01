// Deterministic screenshot scenes, driven by `?shot=` in the page URL.
// A real player never sees these: they stage one fixed frame of the game
// so its screenshots are real renders of the game's own code.
//
//   ?shot=title    the title screen
//   ?shot=play     mid-run: turkey jumping a fence, corn in the air
//   ?shot=chase    the farmer close behind, oven and knife ahead
//   ?shot=caught   the caught end screen
//   ?shot=escaped  the escaped end screen

import { RUN, TURKEY, VIEW } from './config.js';
import { createWorld } from './world.js';

const SEED = 20261127;
const DT = 1 / 60;

function freshRun(game) {
  game.world = createWorld(SEED);
  game.turkey = { x: TURKEY.x, y: VIEW.groundY - TURKEY.height, vy: 0, onGround: true, ducking: false };
  game.farmerGap = RUN.farmerStartGap;
  game.score = 0;
  game.lives = 3;
  game.lastMetres = 0;
  game.state = 'playing';
  game.paused = false;
  game.time = 0;
  game.runPhase = 0;
  game.scrollX = 0;
}

function simulate(game, step, frames, jumpAt) {
  for (let i = 0; i < frames; i++) {
    if (jumpAt && jumpAt.includes(i) && game.turkey.onGround) {
      game.turkey.vy = TURKEY.jumpVelocity;
      game.turkey.onGround = false;
    }
    step(DT);
    if (game.state !== 'playing') break;
  }
}

export function runShotScene(game, name, step, render) {
  if (name === 'title') {
    game.state = 'title';
    game.best = 812;
    render();
    return;
  }

  freshRun(game);

  if (name === 'play') {
    simulate(game, step, 230, [55, 150]);
    game.score += 120;
  } else if (name === 'chase') {
    // The farmer right up behind the turkey, an oven and a falling knife ahead.
    game.farmerGap = 96;
    game.lives = 3;
    game.world.obstacles.push({ kind: 'oven', x: 1080, w: 110, h: 118, y: VIEW.groundY - 118, state: 'solid', t: 0 });
    game.world.obstacles.push({ kind: 'knife', x: 1180, w: 34, h: 120, y: -140, vy: 0, state: 'falling', t: 0 });
    game.world.pickups.push({ kind: 'corn', x: 760, y: VIEW.groundY - 150, taken: false });
    game.world.pickups.push({ kind: 'corn', x: 804, y: VIEW.groundY - 150, taken: false });
    simulate(game, step, 70, [30]);
    game.score += 340;
  } else if (name === 'caught') {
    // Run a while first, so the end screen shows a real run's score.
    simulate(game, step, 150, [55, 120]);
    game.farmerGap = RUN.farmerCatchGap + 0.5;
    step(DT);
  } else if (name === 'escaped') {
    game.world.distance = RUN.escapeDistance - 2;
    simulate(game, step, 30, []);
  } else {
    // Unknown shot name: show the title rather than a blank frame.
    game.state = 'title';
  }
  render();
}
