// The people of the lantern room, drawn per frame: Wren, the young keeper
// who walks where you click, and Pip, the one-eyed crow on the sill who
// remembers what you did. Bram sleeps in his chair until the light is lit.

import { PALETTE } from './config.js';

/** Wren, mid-stride. `walkPhase` advances while she walks; `dir` is 1/-1. */
export function drawWren(ctx, x, y, dir, walkPhase, walking, t) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(t * 1.4) * 1.2;
  const sway = walking ? Math.sin(walkPhase) * 4 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs: dark boots, swinging while walking.
  const legSwing = walking ? Math.sin(walkPhase) * 10 : 0;
  ctx.strokeStyle = '#2c211a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Coat: deep violet, flared, with a brass clasp.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(-20, -40, -14, -32);
  ctx.lineTo(16, -32);
  ctx.quadraticCurveTo(20, -40, 15, -78);
  ctx.quadraticCurveTo(0, -84, -16, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -66, 3, 0, Math.PI * 2);
  ctx.fill();

  // Arms: one swinging, one holding the coat.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -72);
  ctx.lineTo(-18 - sway, -48);
  ctx.moveTo(12, -72);
  ctx.lineTo(18 + sway * 0.6, -50);
  ctx.stroke();

  // Head: skin, dark hair in a bun, determined eyes.
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(2, -92, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.beginPath();
  ctx.arc(0, -96, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -100, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(8, -93, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // The red scarf: the silhouette that reads across the room. It flutters
  // with the walk and with the sea wind from the window.
  const flutter = Math.sin(t * 3 + walkPhase) * 4 + (walking ? 3 : 0);
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.beginPath();
  ctx.moveTo(-10, -82);
  ctx.quadraticCurveTo(-26 - flutter, -76, -34 - flutter, -70 + Math.sin(t * 2.2) * 2);
  ctx.quadraticCurveTo(-24 - flutter, -66, -10, -74);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-12, -84, 24, 7);
  ctx.restore();
}

/** Pip, the crow. He tilts his head, blinks, and hops when spoken to. */
export function drawPip(ctx, x, y, t, fed, talking) {
  const hop = talking ? Math.abs(Math.sin(t * 10)) * 3 : 0;
  const tilt = Math.sin(t * 0.7) * 0.12;
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.rotate(tilt);

  // Tail feathers.
  ctx.fillStyle = '#14141a';
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(-30, 12);
  ctx.lineTo(-26, 4);
  ctx.closePath();
  ctx.fill();
  // Body: a black teardrop, glossy in the lantern light.
  const body = ctx.createLinearGradient(-14, -16, 14, 10);
  body.addColorStop(0, '#3a3a44');
  body.addColorStop(1, PALETTE.pip);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#23232c';
  ctx.beginPath();
  ctx.ellipse(-2, 1, 10, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak.
  ctx.fillStyle = PALETTE.pip;
  ctx.beginPath();
  ctx.arc(11, -12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath();
  ctx.moveTo(17, -14);
  ctx.lineTo(28, -11);
  ctx.lineTo(17, -9);
  ctx.closePath();
  ctx.fill();
  // The one good eye: white ring, black pupil. It follows Wren.
  const blink = Math.sin(t * 0.9) > 0.97 ? 0.3 : 1;
  ctx.fillStyle = '#f2e8d5';
  ctx.beginPath();
  ctx.ellipse(13, -14, 3, 3 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(14, -14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs on the sill.
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-4, 16);
  ctx.moveTo(5, 10);
  ctx.lineTo(5, 16);
  ctx.stroke();
  // A fed crow is a content crow: a small feather puff on his chest.
  if (fed) {
    ctx.fillStyle = 'rgba(242,232,213,0.7)';
    ctx.beginPath();
    ctx.arc(2, 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Bram, asleep in his chair. `awake` lifts his head and opens his eyes. */
export function drawBram(ctx, x, y, t, awake) {
  const breathe = awake ? 0 : Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Head lifts a little when he wakes.
  const headY = awake ? -6 : 0;
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(0, -68 + headY + breathe * 0.3, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.arc(-6, -80 + headY, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.arc(-22, -74 + headY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-14, -62 + headY);
  ctx.quadraticCurveTo(0, -34 + headY + breathe, 14, -62 + headY);
  ctx.quadraticCurveTo(0, -50 + headY, -14, -62 + headY);
  ctx.fill();
  if (awake) {
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(-5, -68 + headY, 2, 0, Math.PI * 2);
    ctx.arc(6, -68 + headY, 2, 0, Math.PI * 2);
    ctx.fill();
    // A waking smile under the beard.
    ctx.strokeStyle = '#8a6d34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -56 + headY, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Sleeping "z": it drifts up and fades, on a 4-second loop.
    const zt = (t % 4) / 4;
    ctx.fillStyle = `rgba(242,232,213,${0.85 * (1 - zt)})`;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', 26, -84 - zt * 26);
  }
  ctx.restore();
}
