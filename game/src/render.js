// All drawing: every sprite is vector art drawn on the canvas, so the game
// ships no image files at all. One function per thing, so the dossier's
// outline reads like a cast list.

import { TURKEY, VIEW } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSky(ctx, stage, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(0.62, stage.sky[1]);
  g.addColorStop(1, '#8a5a34');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
  circle(ctx, 1080, 120, 52);
  ctx.fillStyle = 'rgba(255, 214, 130, 0.55)';
  circle(ctx, 1080, 120, 72);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 244, 224, 0.75)';
  for (const [cx, cy, s] of [[220, 110, 1], [640, 80, 0.7], [980, 180, 0.85]]) {
    const x = ((cx + t * 12) % (VIEW.width + 240)) - 120;
    ellipse(ctx, x, cy, 70 * s, 20 * s);
    ellipse(ctx, x + 40 * s, cy + 8, 50 * s, 16 * s);
    ellipse(ctx, x - 44 * s, cy + 10, 46 * s, 14 * s);
  }
}

export function drawHills(ctx, stage, scrollX) {
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.groundY - 60);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const y = VIEW.groundY - 60 - Math.sin((x + scrollX * 0.3) / 260) * 42 - 20;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.groundY);
  ctx.lineTo(0, VIEW.groundY);
  ctx.closePath();
  ctx.fill();
  // Barn silhouette on the horizon.
  const bx = VIEW.width - 260 - ((scrollX * 0.3) % (VIEW.width + 500));
  ctx.fillStyle = 'rgba(122, 58, 32, 0.85)';
  ctx.fillRect(bx, VIEW.groundY - 150, 150, 110);
  ctx.beginPath();
  ctx.moveTo(bx - 12, VIEW.groundY - 150);
  ctx.lineTo(bx + 75, VIEW.groundY - 205);
  ctx.lineTo(bx + 162, VIEW.groundY - 150);
  ctx.closePath();
  ctx.fill();
}

export function drawGround(ctx, stage, scrollX) {
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 6);
  // Dirt path the turkey runs on.
  ctx.fillStyle = '#b98d5a';
  ctx.fillRect(0, VIEW.groundY + 34, VIEW.width, 64);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let x = -((scrollX | 0) % 90); x < VIEW.width; x += 90) {
    ellipse(ctx, x, VIEW.groundY + 66, 26, 7);
  }
  // Fence posts marching past.
  ctx.fillStyle = '#7a5230';
  for (let x = -((scrollX | 0) % 140); x < VIEW.width; x += 140) {
    ctx.fillRect(x, VIEW.groundY - 52, 10, 52);
  }
  ctx.fillRect(0, VIEW.groundY - 46, VIEW.width, 7);
}

export function drawBush(ctx, b) {
  ctx.fillStyle = '#3f6b2e';
  ellipse(ctx, b.x + b.w / 2, VIEW.groundY - 26, b.w / 2, 34);
  ellipse(ctx, b.x + b.w / 2 - 40, VIEW.groundY - 16, 44, 26);
  ellipse(ctx, b.x + b.w / 2 + 42, VIEW.groundY - 14, 40, 24);
  ctx.fillStyle = '#548c3a';
  ellipse(ctx, b.x + b.w / 2, VIEW.groundY - 34, b.w / 3, 22);
}

export function drawLeaves(ctx, leaves) {
  for (const l of leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.fillStyle = ['#d97b2f', '#e8a13a', '#b8512a'][Math.floor(l.size) % 3];
    ctx.fillRect(-l.size / 2, -l.size / 4, l.size, l.size / 2);
    ctx.restore();
  }
}

export function drawTurkey(ctx, x, y, ducking, runPhase, hidden) {
  ctx.save();
  ctx.translate(x, y);
  if (hidden) ctx.globalAlpha = 0.45;
  const bob = Math.sin(runPhase * 2) * 3;
  // Tail feathers, fanned.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ellipse(ctx, -34, -26 + bob * 0.4, 12, 30);
    ctx.restore();
  }
  ctx.fillStyle = '#c98a4b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ellipse(ctx, -34, -30 + bob * 0.4, 7, 22);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, 0, -34 + bob, 42, ducking ? 26 : 36);
  // Wing.
  ctx.fillStyle = '#5e3a1a';
  ellipse(ctx, -6, -32 + bob, 22, 15);
  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(28, -72 + bob, 12, 44);
  ctx.fillStyle = '#a06a35';
  circle(ctx, 36, -76 + bob, 15);
  // Beak and wattle.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(48, -78 + bob);
  ctx.lineTo(64, -72 + bob);
  ctx.lineTo(48, -68 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ellipse(ctx, 44, -64 + bob, 5, 9);
  // Eye.
  ctx.fillStyle = '#1c1410';
  circle(ctx, 40, -80 + bob, 3);
  // Legs, scissoring as it runs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const swing = Math.sin(runPhase) * 14;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(10, -6);
  ctx.lineTo(10 - swing, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, runPhase, searching) {
  ctx.save();
  ctx.translate(x, y);
  // Legs.
  ctx.strokeStyle = '#3a3f5c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = Math.sin(runPhase) * 18;
  ctx.beginPath();
  ctx.moveTo(-10, -52);
  ctx.lineTo(-10 + swing, 0);
  ctx.moveTo(10, -52);
  ctx.lineTo(10 - swing, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#4a5a8a';
  ctx.fillRect(-20, -108, 40, 58);
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(-20, -108, 40, 26);
  // Arms reaching forward.
  ctx.strokeStyle = '#c96f3f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(8, -96);
  ctx.lineTo(38, -78 + Math.sin(runPhase * 2) * 4);
  ctx.moveTo(8, -88);
  ctx.lineTo(34, -62);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -122, 16);
  ctx.fillStyle = '#d9b25f';
  ellipse(ctx, 0, -134, 30, 8);
  ctx.fillRect(-12, -152, 24, 18);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(-12, -138, 24, 5);
  // Angry eyes.
  ctx.fillStyle = '#1c1410';
  circle(ctx, 8, -124, 2.5);
  ctx.restore();
  if (searching) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', x - 6, y - 168);
  }
}

export function drawFence(ctx, o) {
  // The obstacle fence is painted a warning red, so it never melts into
  // the background fence posts the turkey runs past.
  ctx.fillStyle = '#8a2f1e';
  ctx.fillRect(o.x, o.y, 8, o.h);
  ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
  ctx.fillStyle = '#c94a2e';
  ctx.fillRect(o.x, o.y + 8, o.w, 9);
  ctx.fillRect(o.x, o.y + 34, o.w, 9);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 4, o.y - 22);
  ctx.lineTo(o.x + o.w / 2 + 12, o.y - 14);
  ctx.lineTo(o.x + o.w / 2 - 4, o.y - 6);
  ctx.closePath();
  ctx.fill();
}

export function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a83f';
  ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
  ctx.strokeStyle = '#a87f2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 8, o.h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 4, o.h / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawOven(ctx, o, t) {
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(o.x + 8, o.y + 8, o.w - 16, 22);
  // Glowing door: do not land here.
  const glow = 0.6 + Math.sin(t * 6) * 0.3;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 80)}, 30, 0.95)`;
  ctx.fillRect(o.x + 18, o.y + 44, o.w - 36, 52);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.strokeRect(o.x + 18, o.y + 44, o.w - 36, 52);
  // Chimney smoke.
  ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
  for (let i = 0; i < 3; i++) {
    const sy = o.y - 12 - ((t * 30 + i * 26) % 78);
    circle(ctx, o.x + 22 + i * 8, sy, 9 - i * 2);
  }
}

export function drawKnife(ctx, o) {
  if (o.state === 'falling') {
    // Telegraph shadow where it will land.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ellipse(ctx, o.x + o.w / 2, VIEW.groundY + 6, 30, 8);
    ctx.fillStyle = 'rgba(220, 230, 240, 0.9)';
  } else {
    ctx.fillStyle = '#c8d2dc';
  }
  // Blade.
  ctx.beginPath();
  ctx.moveTo(o.x + 4, o.y);
  ctx.lineTo(o.x + o.w - 4, o.y);
  ctx.lineTo(o.x + o.w / 2 + 6, o.y + o.h - 26);
  ctx.lineTo(o.x + o.w / 2 - 6, o.y + o.h - 26);
  ctx.closePath();
  ctx.fill();
  // Handle.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(o.x + o.w / 2 - 7, o.y + o.h - 30, 14, 30);
  // Glint.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(o.x + 8, o.y + 12, 4, o.h - 60);
}

export function drawCorn(ctx, p, t) {
  const bobY = Math.sin(t * 4 + p.x / 40) * 4;
  ctx.fillStyle = '#f2c230';
  ellipse(ctx, p.x, p.y + bobY, 13, 18);
  ctx.strokeStyle = '#c89a1e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x + i * 6, p.y - 14 + bobY);
    ctx.lineTo(p.x + i * 6, p.y + 14 + bobY);
    ctx.stroke();
  }
  ctx.fillStyle = '#4d8a3a';
  ellipse(ctx, p.x, p.y - 18 + bobY, 12, 5);
}

export function drawPie(ctx, p, t) {
  const bobY = Math.sin(t * 3 + p.x / 50) * 5;
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(p.x - 18, p.y + 10 + bobY);
  ctx.lineTo(p.x + 18, p.y + 10 + bobY);
  ctx.lineTo(p.x, p.y - 16 + bobY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  circle(ctx, p.x, p.y - 18 + bobY, 7);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(p.x - 18, p.y + 10 + bobY, 36, 5);
}

export function drawGate(ctx, x) {
  // The forest gate: two pines and a banner. Reach it and you are free.
  ctx.fillStyle = '#2e5230';
  for (const px of [x - 90, x + 90]) {
    ctx.beginPath();
    ctx.moveTo(px, VIEW.groundY - 260);
    ctx.lineTo(px - 55, VIEW.groundY - 120);
    ctx.lineTo(px + 55, VIEW.groundY - 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 8, VIEW.groundY - 120, 16, 60);
  }
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x - 120, VIEW.groundY - 250, 240, 46);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 120, VIEW.groundY - 250, 240, 46);
  ctx.fillStyle = '#7a4a22';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', x, VIEW.groundY - 220);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.fillRect(16, 14, 700, 92);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${s.score}`, 32, 52);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(s.distance)} m / 1500 m`, 32, 86);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.lives ? '#e84a5f' : 'rgba(255,255,255,0.25)';
    const hx = 470 + i * 34;
    circle(ctx, hx, 40, 11);
    circle(ctx, hx + 12, 40, 11);
    ctx.beginPath();
    ctx.moveTo(hx - 9, 44);
    ctx.lineTo(hx + 23, 44);
    ctx.lineTo(hx + 7, 62);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(s.stage, 620, 52);
  ctx.font = '18px sans-serif';
  ctx.fillText(s.muted ? 'M: sound OFF' : 'M: sound on', 620, 84);
  // Escape progress bar.
  const bx = 16;
  const by = 116;
  const bw = 500;
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  ctx.fillRect(bx, by, bw, 14);
  ctx.fillStyle = '#7fc24a';
  ctx.fillRect(bx, by, (bw * Math.min(1, s.distance / 1500)), 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ESCAPE', bx + bw + 10, by + 13);
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 190);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#ffb27a';
  ctx.fillText('— Thanksgiving Escape —', VIEW.width / 2, 240);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText('The farmer is coming. The oven is hot. The forest gate is 1500 m away.', VIEW.width / 2, 330);
  ctx.fillText('SPACE / CLICK — jump      DOWN — duck & hide in bushes', VIEW.width / 2, 372);
  ctx.fillText('Grab corn for points. Dodge fences, hay, ovens and falling knives.', VIEW.width / 2, 406);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('Press SPACE or click to run', VIEW.width / 2, 490);
  if (best > 0) {
    ctx.font = '22px sans-serif';
    ctx.fillText(`Best escape so far: ${best} m`, VIEW.width / 2, 540);
  }
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, kind, score, distance, best) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#8fd45f';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('You made it through the forest gate. No Thanksgiving dinner for you —', VIEW.width / 2, 300);
    ctx.fillText('this year, the turkey eats the pie.', VIEW.width / 2, 340);
  } else {
    ctx.fillStyle = '#ff7a5c';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('The farmer got you. Somewhere, an oven is preheating...', VIEW.width / 2, 300);
    ctx.fillText('Gobble one last gobble, then try again.', VIEW.width / 2, 340);
  }
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Score ${score}    Distance ${Math.floor(distance)} m    Best ${best} m`, VIEW.width / 2, 430);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 510);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
  ctx.font = '24px sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 50);
  ctx.textAlign = 'left';
}

export function drawHiddenHint(ctx, x, y) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDDEN — the farmer is searching...', x, y);
  ctx.textAlign = 'left';
}
