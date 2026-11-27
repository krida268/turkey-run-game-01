// Turkey Run: Thanksgiving Escape — the game loop and state machine.
//
// States: title -> playing -> caught | escaped, then back to playing.
// The farmer starts behind the turkey and gains on every stumble; reach the
// forest gate at 1500 m to escape. A `?shot=` URL parameter renders one
// fixed scene for screenshots instead of starting the loop.

import { RUN, TURKEY, VIEW } from './config.js';
import { createWorld, scoreFor, updateWorld } from './world.js';
import { createInput } from './input.js';
import {
  ensureAudio,
  isMuted,
  sfxCaught,
  sfxCorn,
  sfxEscape,
  sfxGobble,
  sfxJump,
  sfxKnife,
  sfxPie,
  sfxStumble,
  toggleMute,
} from './audio.js';
import * as draw from './render.js';
import { runShotScene } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  state: 'title',
  score: 0,
  lastMetres: 0,
  lives: 3,
  best: 0,
  paused: false,
  muted: false,
  time: 0,
  runPhase: 0,
  scrollX: 0,
  turkey: { x: TURKEY.x, y: VIEW.groundY - TURKEY.height, vy: 0, onGround: true, ducking: false },
  farmerGap: RUN.farmerStartGap,
  world: createWorld((Math.random() * 1e9) | 0),
  stage: null,
};

try {
  game.best = Number(localStorage.getItem('turkey-run-best') || 0) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    localStorage.setItem('turkey-run-best', String(game.best));
  } catch {
    // Private mode or headless: best distance is nice, never required.
  }
}

function startRun(seed) {
  game.world = createWorld(seed ?? ((Math.random() * 1e9) | 0));
  game.turkey = { x: TURKEY.x, y: VIEW.groundY - TURKEY.height, vy: 0, onGround: true, ducking: false };
  game.farmerGap = RUN.farmerStartGap;
  game.score = 0;
  game.lives = 3;
  game.lastMetres = 0;
  game.state = 'playing';
  game.paused = false;
  game.time = 0;
  ensureAudio();
  sfxGobble();
}

function endRun(kind) {
  game.state = kind;
  if (game.world.distance > game.best) {
    game.best = Math.floor(game.world.distance);
    saveBest();
  }
  if (kind === 'caught') sfxCaught();
  else sfxEscape();
}

function onJump() {
  ensureAudio();
  if (game.state === 'title') {
    startRun();
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    startRun();
    return;
  }
  if (game.state !== 'playing' || game.paused) return;
  const t = game.turkey;
  if (t.onGround) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    sfxJump();
  }
}

const input = createInput(
  onJump,
  () => {
    if (game.state === 'caught' || game.state === 'escaped') startRun();
  },
  () => {
    game.muted = toggleMute();
  },
  () => {
    if (game.state === 'playing') game.paused = !game.paused;
  },
);

function step(dt) {
  game.time += dt;
  if (game.state !== 'playing' || game.paused) return;
  const t = game.turkey;
  const world = game.world;

  t.ducking = input.isDucking();
  // Gravity and landing.
  t.vy = Math.min(TURKEY.maxFall, t.vy + TURKEY.gravity * dt);
  t.y += t.vy * dt;
  const floorY = VIEW.groundY - (t.ducking ? TURKEY.duckHeight : TURKEY.height);
  if (t.y >= floorY) {
    t.y = floorY;
    t.vy = 0;
    t.onGround = true;
  } else {
    t.onGround = false;
  }
  game.runPhase += dt * (6 + world.speed / 90);
  game.scrollX += world.speed * dt;

  const events = [];
  game.stage = updateWorld(world, t, dt, events);
  // Points for pickups and near misses, plus one point per metre run.
  game.score += scoreFor(events);
  const metres = Math.floor(world.distance);
  game.score += metres - (game.lastMetres || 0);
  game.lastMetres = metres;

  for (const e of events) {
    if (e === 'corn') sfxCorn();
    if (e === 'pie') {
      sfxPie();
      game.lives = Math.min(3, game.lives + 1);
    }
    if (e === 'knife-land') sfxKnife();
    if (e === 'hit' || e === 'burn') {
      game.lives -= 1;
      game.farmerGap = Math.max(RUN.farmerCatchGap, game.farmerGap - RUN.stumbleCost);
      world.stumbleFlash = 0.35;
      sfxStumble();
      if (game.lives <= 0) {
        endRun('caught');
        return;
      }
    }
  }

  // The farmer gains slowly when the turkey hides, and closes in whenever
  // the turkey dawdles; hiding freezes him while he searches.
  if (!world.hidden) game.farmerGap = Math.max(RUN.farmerCatchGap, game.farmerGap - 6 * dt);
  if (game.farmerGap <= RUN.farmerCatchGap + 1) {
    endRun('caught');
    return;
  }

  if (world.distance >= RUN.escapeDistance) {
    endRun('escaped');
  }
}

function render() {
  const world = game.world;
  const stage = game.stage || { sky: ['#ffd9a0', '#ff9e5e'], hill: '#c98a4b', grass: '#7da05c', name: 'Farmyard' };
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  draw.drawSky(ctx, stage, game.time);
  draw.drawHills(ctx, stage, game.scrollX);
  draw.drawGround(ctx, stage, game.scrollX);
  for (const b of world.bushes) draw.drawBush(ctx, b);
  for (const p of world.pickups) {
    if (p.kind === 'corn') draw.drawCorn(ctx, p, game.time);
    else draw.drawPie(ctx, p, game.time);
  }
  for (const o of world.obstacles) {
    if (o.kind === 'fence') draw.drawFence(ctx, o);
    else if (o.kind === 'hay') draw.drawHay(ctx, o);
    else if (o.kind === 'oven') draw.drawOven(ctx, o, game.time);
    else if (o.kind === 'knife') draw.drawKnife(ctx, o);
  }
  draw.drawLeaves(ctx, world.leaves);
  // Forest gate at the end of the run.
  const gateX = VIEW.width + 80 - (world.distance - RUN.escapeDistance + 40) * 10;
  if (world.distance > RUN.escapeDistance - 60) draw.drawGate(ctx, gateX);
  // Farmer, then turkey (turkey in front).
  const farmerX = game.turkey.x - game.farmerGap;
  draw.drawFarmer(ctx, farmerX, VIEW.groundY, game.runPhase, world.hidden);
  draw.drawTurkey(ctx, game.turkey.x, game.turkey.y + (game.turkey.ducking ? TURKEY.duckHeight : TURKEY.height), game.turkey.ducking, game.runPhase, world.hidden);
  if (world.hidden) draw.drawHiddenHint(ctx, game.turkey.x + 40, game.turkey.y - 120);
  if (world.stumbleFlash > 0) {
    ctx.fillStyle = `rgba(255, 60, 30, ${world.stumbleFlash * 0.9})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  draw.drawHud(ctx, {
    score: game.score,
    distance: world.distance,
    lives: game.lives,
    stage: stage.name,
    muted: game.muted,
  });
  if (game.state === 'title') draw.drawTitle(ctx, game.best);
  if (game.state === 'caught') draw.drawEnd(ctx, 'caught', game.score, world.distance, game.best);
  if (game.state === 'escaped') draw.drawEnd(ctx, 'escaped', game.score, world.distance, game.best);
  if (game.paused && game.state === 'playing') draw.drawPaused(ctx);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  render();
  requestAnimationFrame(loop);
}

if (shot) {
  // Screenshot mode: build one fixed scene and paint it once, no loop.
  runShotScene(game, shot, step, render);
} else {
  requestAnimationFrame(loop);
}
