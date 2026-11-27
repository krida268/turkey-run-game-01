// Turkey Run: Thanksgiving Escape — tuning and stage table.
//
// Every number the game balances on lives here, so a play-tester can tune
// the run without hunting through the update code. Distances are metres,
// speeds are pixels per second, sizes are canvas pixels (1280 x 800).

export const VIEW = { width: 1280, height: 800, groundY: 660 };

export const TURKEY = {
  x: 300,
  width: 86,
  height: 92,
  duckHeight: 56,
  jumpVelocity: -1150,
  gravity: 3200,
  maxFall: 1400,
};

export const RUN = {
  startSpeed: 380,
  topSpeed: 640,
  speedRampPerMetre: 0.16,
  escapeDistance: 1500,
  stumbleCost: 74,
  farmerStartGap: 210,
  farmerCatchGap: 46,
};

export const SCORE = { corn: 10, pie: 50, nearMiss: 25 };

// The run crosses four places on its way to the forest. Each stage sets the
// palette, how often things spawn, and which hazards are in play.
export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    sky: ['#ffd9a0', '#ff9e5e'],
    hill: '#c98a4b',
    grass: '#7da05c',
    spawnEvery: 620,
    hazards: ['fence', 'hay'],
  },
  {
    name: 'Barnyard',
    from: 400,
    sky: ['#ffc98f', '#e8784a'],
    hill: '#a86f3e',
    grass: '#6d8f4e',
    spawnEvery: 540,
    hazards: ['fence', 'hay', 'knife'],
  },
  {
    name: 'Kitchen Yard',
    from: 800,
    sky: ['#ffb27a', '#d95f3d'],
    hill: '#8a5a34',
    grass: '#5f7f45',
    spawnEvery: 470,
    hazards: ['fence', 'hay', 'knife', 'oven'],
  },
  {
    name: 'Forest Edge',
    from: 1200,
    sky: ['#e8b07e', '#b85c38'],
    hill: '#5e4630',
    grass: '#4d6b38',
    spawnEvery: 420,
    hazards: ['fence', 'hay', 'knife', 'oven'],
  },
];

export function stageAt(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}
