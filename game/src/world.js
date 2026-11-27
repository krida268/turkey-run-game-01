// The world: everything that scrolls past the turkey — fences, hay bales,
// ovens, falling carving knives, corn, pie, bushes — plus the farmer who
// chases it all. Pure state and update rules; drawing lives in render.js.

import { RUN, SCORE, TURKEY, VIEW, stageAt } from './config.js';
import { mulberry32, pick, range } from './random.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    distance: 0,
    speed: RUN.startSpeed,
    obstacles: [], // {kind, x, w, h, y, state, t}
    pickups: [], // {kind, x, y, taken}
    bushes: [], // {x, w}
    leaves: [], // {x, y, vy, sway, size, rot}
    sinceSpawn: 0,
    knifeTimer: 2.2,
    hidden: false,
    hiddenTimer: 0,
    stumbleFlash: 0,
    nearMissAt: -9999,
  };
}

function spawnPattern(world, stage) {
  const kind = pick(world.rng, stage.hazards);
  const x = VIEW.width + 60;
  if (kind === 'fence') {
    world.obstacles.push({ kind, x, w: 46, h: 74, y: VIEW.groundY - 74, state: 'solid', t: 0 });
  } else if (kind === 'hay') {
    world.obstacles.push({ kind, x, w: 92, h: 96, y: VIEW.groundY - 96, state: 'solid', t: 0 });
  } else if (kind === 'oven') {
    world.obstacles.push({ kind, x, w: 110, h: 118, y: VIEW.groundY - 118, state: 'solid', t: 0 });
  } else if (kind === 'knife') {
    // A knife is telegraphed first: it hangs in the air, whistles, then
    // drops and sticks in the ground, where it must be jumped.
    const targetX = x + range(world.rng, 0, 160);
    world.obstacles.push({ kind, x: targetX, w: 34, h: 120, y: -140, vy: 0, state: 'falling', t: 0 });
  }
  // Corn often trails an obstacle so a good jump pays twice.
  if (world.rng() < 0.55) {
    const n = 2 + Math.floor(world.rng() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({ kind: 'corn', x: x + 90 + i * 44, y: VIEW.groundY - 150 - (i % 2) * 40, taken: false });
    }
  }
  if (world.rng() < 0.14) {
    world.pickups.push({ kind: 'pie', x: x + 200, y: VIEW.groundY - 170, taken: false });
  }
  if (world.rng() < 0.3) {
    world.bushes.push({ x: x + range(world.rng, 160, 420), w: 150 });
  }
}

// AABB overlap with a little forgiveness on the sides, so a graze is a graze.
function overlaps(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax + 10 < bx + bw && ax + aw - 10 > bx && ay + 8 < by + bh && ay + ah > by;
}

export function updateWorld(world, turkey, dt, events) {
  const stage = stageAt(world.distance);
  world.speed = Math.min(RUN.topSpeed, RUN.startSpeed + world.distance * RUN.speedRampPerMetre);
  const scroll = world.speed * dt;
  // Ten scrolled pixels are one metre of escape: the forest gate waits at
  // 1500 m, roughly a 40-second run at full speed.
  world.distance += scroll / 10;

  // Spawn rhythm follows the stage.
  world.sinceSpawn += scroll;
  if (world.sinceSpawn >= stage.spawnEvery) {
    world.sinceSpawn = 0;
    spawnPattern(world, stage);
  }

  // Falling leaves for autumn atmosphere.
  if (world.rng() < 0.25) {
    world.leaves.push({
      x: range(world.rng, 0, VIEW.width),
      y: -12,
      vy: range(world.rng, 30, 70),
      sway: range(world.rng, 20, 60),
      size: range(world.rng, 6, 12),
      rot: range(world.rng, 0, Math.PI * 2),
      phase: range(world.rng, 0, Math.PI * 2),
    });
  }
  for (const leaf of world.leaves) {
    leaf.y += leaf.vy * dt;
    leaf.x += Math.sin(leaf.phase + leaf.y / 60) * leaf.sway * dt;
    leaf.rot += dt * 2;
  }
  world.leaves = world.leaves.filter((l) => l.y < VIEW.height + 20);
  if (world.leaves.length > 90) world.leaves.splice(0, world.leaves.length - 90);

  // Move everything left with the world.
  for (const o of world.obstacles) {
    o.x -= scroll;
    if (o.kind === 'knife' && o.state === 'falling') {
      // Accelerating fall: it sticks the moment it reaches the ground.
      o.t += dt;
      o.vy = (o.vy || 0) + 5200 * dt;
      o.y += o.vy * dt;
      if (o.y >= VIEW.groundY - 96) {
        o.state = 'stuck';
        o.y = VIEW.groundY - 96;
        events.push('knife-land');
      }
    }
    if (o.kind === 'knife' && o.state === 'stuck') {
      o.t += dt;
      if (o.t > 2.2) o.gone = true;
    }
  }
  for (const p of world.pickups) p.x -= scroll;
  for (const b of world.bushes) b.x -= scroll;
  world.obstacles = world.obstacles.filter((o) => !o.gone && o.x + o.w > -80);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -40);
  world.bushes = world.bushes.filter((b) => b.x + b.w > -80);

  // Hiding: ducking inside a bush freezes the farmer's advance.
  const inBush = world.bushes.some((b) => turkey.x + TURKEY.width > b.x && turkey.x < b.x + b.w);
  world.hidden = turkey.ducking && inBush && turkey.onGround;
  if (world.hidden) world.hiddenTimer += dt;
  else world.hiddenTimer = 0;

  // Collisions with solid obstacles.
  const tBox = { x: turkey.x, y: turkey.y, w: TURKEY.width, h: turkey.ducking ? TURKEY.duckHeight : TURKEY.height };
  for (const o of world.obstacles) {
    if (o.state === 'falling') continue;
    if (overlaps(tBox.x, tBox.y, tBox.w, tBox.h, o.x, o.y, o.w, o.h)) {
      if (o.hit) continue;
      o.hit = true;
      events.push(o.kind === 'oven' ? 'burn' : 'hit');
    }
  }

  // Pickups.
  for (const p of world.pickups) {
    if (!p.taken && overlaps(tBox.x, tBox.y, tBox.w, tBox.h, p.x - 16, p.y - 16, 32, 32)) {
      p.taken = true;
      events.push(p.kind === 'corn' ? 'corn' : 'pie');
    }
  }

  // Near miss: a knife that lands just behind the turkey.
  for (const o of world.obstacles) {
    if (o.kind === 'knife' && o.state === 'stuck' && !o.scored && o.x + o.w < turkey.x && turkey.x - (o.x + o.w) < 120) {
      o.scored = true;
      if (world.distance - world.nearMissAt > 5) {
        world.nearMissAt = world.distance;
        events.push('near-miss');
      }
    }
  }

  if (world.stumbleFlash > 0) world.stumbleFlash -= dt;
  return stage;
}

export function scoreFor(events) {
  let score = 0;
  for (const e of events) {
    if (e === 'corn') score += SCORE.corn;
    if (e === 'pie') score += SCORE.pie;
    if (e === 'near-miss') score += SCORE.nearMiss;
  }
  return score;
}
