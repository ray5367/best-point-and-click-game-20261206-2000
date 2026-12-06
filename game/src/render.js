// The frame: backdrop, then everything that moves — rain, the hood, the
// hand lantern, moths, light, the actors — then the hotspots' shimmer, the
// dialogue bar, the inventory strip, the cursor that answers back, and the
// title / pause / win overlays. One function draws a frame; the screenshots
// use the same path, so they are real renders of the game.

import { FIELD, PALETTE, FONT, FONT_UI, LINES } from './config.js';
import { buildBackdrop } from './paint.js';
import { drawWren, drawPip, drawBram } from './actors.js';
import { HOTSPOTS, hotspotAt, cursorLabel } from './hotspots.js';
import { ITEM_DEFS, drawItemIcon } from './inventory.js';
import { fmtTime } from './random.js';

let backdrop = null;
let backdropSeed = -1;

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRain(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(70, 60);
  ctx.lineTo(70, 430);
  ctx.lineTo(320, 430);
  ctx.lineTo(320, 60);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,220,255,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const x = 80 + ((i * 53 + t * 40) % 230);
    const y = 70 + ((i * 97 + t * 260) % 360);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHood(ctx, t) {
  // A canvas hood draped over the great lens, tied with a cord.
  ctx.save();
  ctx.fillStyle = '#6b5a44';
  ctx.beginPath();
  ctx.moveTo(566, 300);
  ctx.quadraticCurveTo(580, 210, 640, 208);
  ctx.quadraticCurveTo(700, 210, 714, 300);
  ctx.quadraticCurveTo(720, 350, 700, 372);
  ctx.quadraticCurveTo(640, 388, 580, 372);
  ctx.quadraticCurveTo(560, 350, 566, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (const fx of [600, 640, 680]) {
    ctx.beginPath();
    ctx.moveTo(fx, 222);
    ctx.quadraticCurveTo(fx + 6, 300, fx - 4, 368);
    ctx.stroke();
  }
  // The cord hangs to the crank side.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(706, 360);
  ctx.quadraticCurveTo(730, 400, 724, 440);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(724, 444, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHandLantern(ctx, state, t) {
  const { x, y } = { x: 960, y: 412 };
  const lit = state.flags.lanternLit;
  if (lit) {
    const flicker = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
    const glow = ctx.createRadialGradient(x, y, 6, x, y, 120 * flicker);
    glow.addColorStop(0, 'rgba(255,184,77,0.5)');
    glow.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 120 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass frame, glass, handle.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 18);
  ctx.quadraticCurveTo(x, y - 34, x + 14, y - 18);
  ctx.stroke();
  ctx.fillStyle = lit ? 'rgba(255,207,125,0.9)' : 'rgba(159,216,232,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 16);
  ctx.lineTo(x + 13, y - 16);
  ctx.lineTo(x + 10, y + 14);
  ctx.lineTo(x - 10, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 14, y + 14, 28, 5);
  ctx.fillRect(x - 10, y - 20, 20, 4);
  if (lit) {
    const fl = 1 + Math.sin(t * 11) * 0.15;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 4, 8 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 2.2, 4.5 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLampLight(ctx, state, t) {
  if (!state.flags.lampLit) return;
  const cx = 640, cy = 300;
  const flicker = 0.92 + Math.sin(t * 7) * 0.05;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260 * flicker);
  glow.addColorStop(0, 'rgba(255,210,130,0.55)');
  glow.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 260 * flicker, 0, Math.PI * 2);
  ctx.fill();
  // The lens glass itself burns bright.
  ctx.fillStyle = 'rgba(255,230,170,0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,240,0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  if (state.flags.lensOpen) {
    // The beam sweeps the sea: a slow arc through the window.
    const ang = -0.35 + Math.sin(t * 0.45) * 0.5;
    const bx = cx + Math.cos(ang + Math.PI) * 560;
    const by = cy + Math.sin(ang + Math.PI) * 220 - 40;
    const beam = ctx.createLinearGradient(cx, cy, bx, by);
    beam.addColorStop(0, 'rgba(255,230,160,0.5)');
    beam.addColorStop(1, 'rgba(255,230,160,0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.lineTo(bx, by - 90);
    ctx.lineTo(bx, by + 90);
    ctx.lineTo(cx, cy + 26);
    ctx.closePath();
    ctx.fill();
    // Light spill across the floor.
    ctx.fillStyle = 'rgba(255,220,150,0.12)';
    ctx.beginPath();
    ctx.ellipse(430, 530, 260, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoths(ctx, state, t) {
  if (!state.flags.mothsOut || state.flags.mothCaught) return;
  for (const m of state.moths) {
    const x = m.x + Math.sin(t * m.sp + m.ph) * 14;
    const y = m.y + Math.cos(t * m.sp * 1.3 + m.ph) * 10;
    const flap = Math.sin(t * 18 + m.ph) * 0.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#d8a35c';
    ctx.beginPath();
    ctx.ellipse(-5, -flap * 4, 7, 4, -0.6 - flap * 0.3, 0, Math.PI * 2);
    ctx.ellipse(5, -flap * 4, 7, 4, 0.6 + flap * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b3a2a';
    ctx.beginPath();
    ctx.ellipse(0, 1, 2.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHotspotShimmer(ctx, state, t) {
  const hover = state.hover;
  for (const h of HOTSPOTS) {
    if (h.active && !h.active(state)) continue;
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
    const isHover = hover && hover.id === h.id;
    const always = h.id === 'lantern' || h.id === 'drawer' || h.id === 'pip' || h.id === 'moths';
    if (!always && !isHover && !state.input.helpHeld()) continue;
    const pulse = 0.55 + Math.sin(t * 2.4 + cx) * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(255,200,110,${isHover ? 0.95 : pulse * 0.6})`;
    ctx.lineWidth = isHover ? 3 : 1.5;
    ctx.setLineDash(isHover ? [] : [6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, (h.kind === 'circle' ? h.r : 34) + (isHover ? 4 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small sparkle above the hotspot so it reads as usable.
    ctx.fillStyle = `rgba(255,210,130,${isHover ? 1 : pulse})`;
    ctx.beginPath();
    ctx.arc(cx, cy - (h.kind === 'circle' ? h.r : 34) - 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isHover || state.input.helpHeld()) {
      const label = h.label;
      ctx.font = `600 13px ${FONT_UI}`;
      const w = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(29,21,14,0.92)';
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 1;
      const lx = Math.max(8, Math.min(1272 - w, cx - w / 2));
      const ly = Math.max(8, cy - (h.kind === 'circle' ? h.r : 34) - 34);
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + w / 2, ly + 11);
    }
  }
}

function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  ctx.fillStyle = PALETTE.dialogue;
  ctx.fillRect(0, 560, 1280, 80);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 560, 1280, 2);
  ctx.fillStyle = 'rgba(201,163,92,0.25)';
  ctx.fillRect(0, 638, 1280, 2);
  if (!d.current) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click a hotspot, or an object in your pack, to act.', 28, 600);
    return;
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.current.speaker.toUpperCase(), 28, 588);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${FONT}`;
  const lines = wrapText(ctx, d.current.text, 1220);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 28, 612 + i * 22));
  if (d.queue.length > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT_UI}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue \u25B8', 1252, 626);
  }
}

function drawInventoryStrip(ctx, state) {
  const inv = state.inventory;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `700 13px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 28, 680);
  const slotSize = 56;
  const gap = 12;
  const startX = 120;
  for (let i = 0; i < 5; i++) {
    const x = startX + i * (slotSize + gap);
    const y = 652;
    const id = inv.items[i];
    const selected = inv.selected === id;
    const hovered = state.slotHover === i;
    ctx.fillStyle = selected ? '#3a2c1c' : '#1d150e';
    ctx.strokeStyle = selected ? PALETTE.brass : hovered ? '#8a6d34' : '#4a3826';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, slotSize, slotSize, 8);
    ctx.fill();
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + slotSize / 2, y + slotSize / 2 - 4, 40);
      ctx.fillStyle = selected ? PALETTE.brass : PALETTE.muted;
      ctx.font = `11px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, x + slotSize / 2, y + slotSize + 2);
    }
  }
  // The selected item's blurb, or a hint, at the strip's right end.
  ctx.textAlign = 'right';
  ctx.font = `italic 14px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  const blurb = inv.selected
    ? ITEM_DEFS[inv.selected].blurb
    : 'Click an object to take it in hand, then click where it belongs.';
  ctx.fillText(blurb, 1252, 680);
}

function drawCursor(ctx, state) {
  const m = state.input.mouse;
  if (m.y > 560) return; // the browser cursor is fine over the bars
  const label = cursorLabel(state, state.hover, state.inventory.selected ? ITEM_DEFS[state.inventory.selected] : null);
  ctx.save();
  ctx.strokeStyle = label ? '#ffcf7d' : 'rgba(242,232,213,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(m.x, m.y, label ? 13 : 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = label ? '#ffcf7d' : 'rgba(242,232,213,0.85)';
  ctx.beginPath();
  ctx.arc(m.x, m.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.font = `600 13px ${FONT_UI}`;
    const w = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(1272 - w, m.x + 18));
    const ly = Math.max(8, m.y - 30);
    ctx.fillStyle = 'rgba(29,21,14,0.92)';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 11);
  }
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf7d';
  ctx.font = '700 84px Georgia, serif';
  ctx.fillText('MOTHLIGHT', 640, 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The keeper\u2019s last candle', 640, 252);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Tonight you light the great lamp alone. Wick first, then oil, then the lens.', 640, 300);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '600 18px system-ui, sans-serif';
  const blink = 0.65 + Math.sin(state.t * 3) * 0.35;
  ctx.fillStyle = `rgba(255,207,125,${blink})`;
  ctx.fillText('Click anywhere, or press Enter, to begin', 640, 360);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Click to walk \u00B7 click an object, then where it belongs \u00B7 H shows every hotspot \u00B7 P pauses \u00B7 M mutes', 640, 420);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,14,8,0.7)';
  ctx.fillRect(0, 0, 1280, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('PAUSED', 640, 280);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Press P to keep the night going.', 640, 320);
}

function drawWon(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.35)';
  ctx.fillRect(0, 0, 1280, 200);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf7d';
  ctx.font = '700 56px Georgia, serif';
  ctx.fillText(LINES.winTitle, 640, 96);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The beam turns over the sea. Somewhere out there, a ship finds its way home.', 640, 136);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Finished in ${fmtTime(state.wonAt)} \u00B7 ${state.steps} deeds \u00B7 press R to light it again`, 640, 170);
}

/** Draw one frame. `view` maps logical 1280x720 onto the canvas. */
export function drawFrame(ctx, state, view) {
  if (backdropSeed !== state.seed) {
    backdrop = buildBackdrop(state.seed);
    backdropSeed = state.seed;
  }
  const t = state.t;
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  ctx.drawImage(backdrop, 0, 0);
  drawRain(ctx, t);
  if (!state.flags.lensOpen) drawHood(ctx, t);
  drawHandLantern(ctx, state, t);
  drawLampLight(ctx, state, t);
  drawMoths(ctx, state, t);
  // Bram, asleep until the light is lit.
  drawBram(ctx, 118, 520, t, state.phase === 'won');
  drawPip(ctx, 285, 424, t, state.flags.pipFed, state.pipTalking);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.dir, state.wren.walkPhase, state.wren.walking, t);
  drawHotspotShimmer(ctx, state, t);
  // HUD: title and clock, small, top corners.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(242,232,213,0.75)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('MOTHLIGHT \u00B7 BRAMBLEWICK LIGHT', 16, 26);
  ctx.textAlign = 'right';
  ctx.fillText(`${fmtTime(state.elapsed)}  \u00B7  ${state.steps} deeds`, 1264, 26);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  else if (state.phase === 'paused') drawPaused(ctx);
  else if (state.phase === 'won') drawWon(ctx, state);
  if (state.phase === 'play') drawCursor(ctx, state);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  syncDom(state);
}

let lastDom = '';
function syncDom(state) {
  const el = document.getElementById('state');
  const status = document.getElementById('status');
  if (!el) return;
  const snap = JSON.stringify({
    phase: state.phase,
    wrenX: Math.round(state.wren.x),
    walking: state.wren.walking,
    flags: state.flags,
    inventory: state.inventory.items,
    selected: state.inventory.selected,
    dialogue: state.dialogue.current,
    hover: state.hover ? state.hover.id : null,
    elapsed: Math.round(state.elapsed),
    steps: state.steps,
  });
  if (snap !== lastDom) {
    lastDom = snap;
    el.textContent = snap;
    if (status && state.dialogue.current) status.textContent = `${state.dialogue.current.speaker}: ${state.dialogue.current.text}`;
  }
}
