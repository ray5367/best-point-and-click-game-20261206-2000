// The painted room, drawn once to an offscreen canvas: the lantern room of
// Bramblewick Light at dusk. Everything that never moves lives here — wall,
// arched window and sea, desk and shelf, rug, the great lamp's pedestal, and
// Bram asleep in his chair. Light, rain, moths, the hood and the actors are
// drawn per frame in render.js, over this backdrop.

import { PALETTE } from './config.js';
import { makeRng } from './random.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plank(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function buildBackdrop(seed) {
  const rng = makeRng(seed);
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 560;
  const ctx = c.getContext('2d');

  // --- wall: warm plaster, darker toward the edges ---
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#4a3626');
  wall.addColorStop(0.7, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  const vignette = ctx.createRadialGradient(640, 260, 200, 640, 280, 900);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 560);

  // --- wainscot rail ---
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 462, 1280, 6);
  ctx.fillStyle = 'rgba(201,163,92,0.35)';
  ctx.fillRect(0, 468, 1280, 2);

  // --- floorboards, slight perspective ---
  for (let i = 0; i < 7; i++) {
    const y = 472 + i * 13;
    plank(ctx, 0, y, 1280, 13, i % 2 ? '#42301f' : PALETTE.floor);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 150;
    ctx.beginPath();
    ctx.moveTo(x, 472);
    ctx.lineTo(x + (i - 4) * 8, 560);
    ctx.stroke();
  }

  // --- rug, worn red with a brass trim ---
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 528, 190, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 528, 172, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(640, 528, 120, 13, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawWindow(ctx, rng);
  drawShelf(ctx);
  drawDesk(ctx);
  drawLampPedestal(ctx);
  drawBramChair(ctx);

  // --- painted grain: faint speckles so the flat fills read as canvas ---
  for (let i = 0; i < 2600; i++) {
    const x = rng.range(0, 1280);
    const y = rng.range(0, 560);
    ctx.fillStyle = rng.next() > 0.5 ? 'rgba(255,235,200,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 1.6, 1.6);
  }

  return c;
}

function drawWindow(ctx, rng) {
  // Arched window, x 70..320, y 60..430, with a brass frame.
  const x0 = 70, x1 = 320, yTop = 60, yBot = 430;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, yBot);
  ctx.lineTo(x0, yTop + 70);
  ctx.quadraticCurveTo((x0 + x1) / 2, yTop - 45, x1, yTop + 70);
  ctx.lineTo(x1, yBot);
  ctx.closePath();
  ctx.clip();

  // Dusk sky: deep blue above, amber at the horizon.
  const sky = ctx.createLinearGradient(0, yTop, 0, yBot);
  sky.addColorStop(0, PALETTE.skyDeep);
  sky.addColorStop(0.55, PALETTE.skyDusk);
  sky.addColorStop(0.8, '#6b4a3a');
  sky.addColorStop(1, '#c98a4b');
  ctx.fillStyle = sky;
  ctx.fillRect(x0, yTop, x1 - x0, yBot - yTop);

  // A few early stars.
  ctx.fillStyle = 'rgba(240,240,255,0.8)';
  for (let i = 0; i < 14; i++) {
    const sx = rng.range(x0 + 8, x1 - 8);
    const sy = rng.range(yTop + 8, 210);
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }
  // Low moon, half-hidden by cloud.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(265, 130, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(43,58,94,0.55)';
  ctx.beginPath();
  ctx.ellipse(255, 118, 34, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Sea: dark water with a lit horizon and one small ship.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(x0, 330, x1 - x0, 100);
  ctx.fillStyle = 'rgba(255,180,90,0.35)';
  ctx.fillRect(x0, 330, x1 - x0, 3);
  ctx.strokeStyle = 'rgba(255,200,120,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const wy = 345 + i * 14;
    ctx.beginPath();
    ctx.moveTo(x0 + 12 + i * 8, wy);
    ctx.quadraticCurveTo(150 + i * 10, wy - 3, x1 - 20 - i * 6, wy);
    ctx.stroke();
  }
  // The ship waiting on the light.
  ctx.fillStyle = '#0e141f';
  ctx.beginPath();
  ctx.moveTo(150, 352);
  ctx.lineTo(185, 352);
  ctx.lineTo(178, 362);
  ctx.lineTo(157, 362);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(164, 336, 3, 16);
  ctx.beginPath();
  ctx.moveTo(167, 336);
  ctx.lineTo(180, 346);
  ctx.lineTo(167, 346);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Frame: brass mullions and arch.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x0, yBot);
  ctx.lineTo(x0, yTop + 70);
  ctx.quadraticCurveTo((x0 + x1) / 2, yTop - 45, x1, yTop + 70);
  ctx.lineTo(x1, yBot);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo((x0 + x1) / 2, yTop + 12);
  ctx.lineTo((x0 + x1) / 2, yBot);
  ctx.moveTo(x0, 250);
  ctx.lineTo(x1, 250);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(58, 430, 274, 14);
  ctx.fillStyle = 'rgba(201,163,92,0.4)';
  ctx.fillRect(58, 430, 274, 2);
}

function drawShelf(ctx) {
  // Shelf of charts above the desk, x 890..1230.
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(888, 118, 344, 12);
  ctx.fillStyle = 'rgba(201,163,92,0.4)';
  ctx.fillRect(888, 118, 344, 2);
  // Books, leaning, in faded cloth colours.
  const colors = ['#7a3b2e', '#2e4a5e', '#5e6b2e', '#6b4a7a', '#8a6d34', '#3e5e4a'];
  let x = 900;
  let i = 0;
  while (x < 1140) {
    const w = 16 + ((i * 7) % 10);
    const h = 52 + ((i * 13) % 22);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x, 118 - h, w, h);
    ctx.fillStyle = 'rgba(242,232,213,0.5)';
    ctx.fillRect(x + 2, 118 - h + 8, w - 4, 3);
    x += w + 3;
    i++;
  }
  // A leaning chart roll and a jar of wicks.
  ctx.fillStyle = '#d8c9a3';
  ctx.save();
  ctx.translate(1180, 96);
  ctx.rotate(0.35);
  ctx.fillRect(-8, -26, 16, 52);
  ctx.restore();
  ctx.fillStyle = 'rgba(159,216,232,0.5)';
  ctx.fillRect(1210, 82, 16, 36);
  ctx.fillStyle = '#8a6d34';
  ctx.fillRect(1208, 78, 20, 5);
}

function drawDesk(ctx) {
  // Heavy wooden desk, x 890..1230, top y 440.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(890, 440, 340, 16);
  ctx.fillStyle = 'rgba(201,163,92,0.35)';
  ctx.fillRect(890, 440, 340, 2);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(902, 456, 14, 64);
  ctx.fillRect(1204, 456, 14, 64);
  // Drawer front with a brass keyhole.
  ctx.fillStyle = '#54382a';
  ctx.fillRect(1052, 456, 130, 52);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.strokeRect(1052.5, 456.5, 130, 52);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1117, 478, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1115, 478, 4, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(1102, 462, 30, 4);
  // Stack of books on the desk's left end.
  ctx.fillStyle = '#2e4a5e';
  ctx.fillRect(900, 424, 52, 16);
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(904, 410, 46, 14);
  ctx.fillStyle = '#5e6b2e';
  ctx.fillRect(908, 398, 40, 12);
  // Inkwell.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(1000, 434, 8, 0, Math.PI * 2);
  ctx.fill();
  // Bram's note: a pale paper, slightly askew.
  ctx.save();
  ctx.translate(1162, 428);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-22, -12, 44, 24);
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-17, -6 + i * 7);
    ctx.lineTo(12 + (i % 2) * 5, -6 + i * 7);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLampPedestal(ctx) {
  // The great lamp: a brass pedestal at x 640, lens housing at y ~250.
  // Pedestal column.
  const grad = ctx.createLinearGradient(600, 0, 680, 0);
  grad.addColorStop(0, '#6b543a');
  grad.addColorStop(0.5, PALETTE.brass);
  grad.addColorStop(1, '#6b543a');
  ctx.fillStyle = grad;
  ctx.fillRect(616, 380, 48, 140);
  // Pedestal base and collar.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(596, 512, 88, 10);
  ctx.fillRect(606, 372, 68, 14);
  // Rivets.
  ctx.fillStyle = '#3a2a1c';
  for (const ry of [392, 440, 488]) {
    ctx.beginPath();
    ctx.arc(624, ry, 3, 0, Math.PI * 2);
    ctx.arc(656, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lens housing: brass frame ring around the glass.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 300, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 300, 84, 0, Math.PI * 2);
  ctx.stroke();
  // Lens glass: pale, waiting for light.
  const glass = ctx.createRadialGradient(640, 300, 8, 640, 300, 74);
  glass.addColorStop(0, 'rgba(210,230,240,0.55)');
  glass.addColorStop(1, 'rgba(120,150,170,0.35)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(640, 300, 74, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (const r of [24, 44, 62]) {
    ctx.beginPath();
    ctx.arc(640, 300, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The wick post inside the lens (visible once the wick is placed).
  ctx.fillStyle = '#2c211a';
  ctx.fillRect(637, 330, 6, 26);
  // Crank on the pedestal's right side.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(752, 478, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(752, 478);
  ctx.lineTo(772, 462);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(752, 478, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(772, 462, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBramChair(ctx) {
  // Bram asleep in his armchair, far left, x 60..190, y 430..520.
  ctx.fillStyle = '#5e2e2e';
  roundRect(ctx, 62, 428, 128, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#4a2323';
  roundRect(ctx, 62, 428, 128, 46, 14);
  ctx.fill();
  // Blanket over his lap.
  ctx.fillStyle = '#3e5e4a';
  ctx.beginPath();
  ctx.moveTo(70, 520);
  ctx.lineTo(76, 470);
  ctx.lineTo(182, 470);
  ctx.lineTo(186, 520);
  ctx.closePath();
  ctx.fill();
  // Bram himself (head, nightcap, beard, breath) is drawn per frame by
  // actors.js — he wakes at the end, so he cannot live in this backdrop.
}
