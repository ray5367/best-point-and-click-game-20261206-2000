// MOTHLIGHT — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// Click to walk: Wren walks to a hotspot's stand point first, then the
// action happens — walking and using answer at once. The game moves between
// four screens: title, play, paused and won.
//
// ?seed=N rebuilds the room from another seed. ?shot=start|play|puzzle|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { FIELD, STEP, WREN, BEST_KEY, LINES } from './config.js';
import { makeRng, clamp } from './random.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_ADVANCE, ACTION_MUTE, ACTION_RESTART } from './input.js';
import { createAudio } from './audio.js';
import { createDialogue, sayLine, advance } from './dialogue.js';
import { createInventory, hasItem } from './inventory.js';
import { hotspotAt } from './hotspots.js';
import { useItemOn, interact } from './puzzles.js';
import { drawFrame } from './render.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const SEED = Number.parseInt(params.get('seed') || '7', 10) || 7;
const SHOT = params.get('shot') || '';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const view = { scale: 1, ox: 0, oy: 0 };
function fitView() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  view.scale = scale;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', fitView);
fitView();

const input = createInput(canvas, (px, py, rw, rh) => ({
  x: (px / rw) * FIELD.width,
  y: (py / rh) * FIELD.height,
}));
const audio = createAudio();

function newState() {
  const rng = makeRng(SEED);
  const moths = [];
  for (let i = 0; i < 3; i++) {
    moths.push({
      x: rng.range(130, 290),
      y: rng.range(190, 360),
      ph: rng.range(0, Math.PI * 2),
      sp: rng.range(0.7, 1.4),
    });
  }
  return {
    phase: 'title',
    seed: SEED,
    rng,
    t: 0,
    elapsed: 0,
    steps: 0,
    wonAt: 0,
    wren: { x: WREN.startX, tx: WREN.startX, y: WREN.standY, dir: -1, walkPhase: 0, walking: false },
    flags: {
      drawer: false, lanternOiled: false, lanternLit: false,
      mothsOut: false, mothCaught: false, pipFed: false,
      crankOiled: false, wickPlaced: false, lampLit: false,
      lensOpen: false, noteRead: false,
    },
    inventory: createInventory(),
    dialogue: createDialogue(),
    moths,
    hover: null,
    shotHover: null,
    slotHover: -1,
    pending: null,
    pipTalking: false,
    audio,
    input,
  };
}

let state = newState();
sayLine(state.dialogue, LINES.intro[0]);

function startPlay() {
  if (state.phase !== 'title') return;
  state.phase = 'play';
  audio.unlock();
  audio.success();
  sayLine(state.dialogue, LINES.intro[1]);
}

function restart() {
  const keepPhase = state.phase;
  state = newState();
  sayLine(state.dialogue, LINES.intro[0]);
  if (keepPhase === 'won') state.phase = 'title';
  else if (SHOT) applyShot(state, SHOT);
}

/** Wren arrives at a hotspot: do what the click meant. */
function arrive() {
  const p = state.pending;
  if (!p) return;
  state.pending = null;
  const itemId = p.itemId;
  state.inventory.selected = null;
  if (itemId) useItemOn(state, itemId, p.hotspotId);
  else interact(state, p.hotspotId);
}

function walkTo(x) {
  state.wren.tx = clamp(x, WREN.minX, WREN.maxX);
  state.wren.dir = state.wren.tx >= state.wren.x ? 1 : -1;
  state.wren.walking = true;
}

function handleClick(click) {
  const { x, y } = click;
  audio.unlock();
  if (state.phase === 'title') {
    startPlay();
    return;
  }
  if (state.phase === 'paused') {
    state.phase = 'play';
    return;
  }
  if (state.phase !== 'play') {
    if (y >= 560 && y < 640) advance(state.dialogue);
    return;
  }
  // Dialogue bar: advance the line.
  if (y >= 560 && y < 640) {
    advance(state.dialogue);
    return;
  }
  // Inventory strip: select or deselect an item.
  if (y >= 640) {
    const slotSize = 56, gap = 12, startX = 120;
    const idx = Math.floor((x - startX) / (slotSize + gap));
    if (idx >= 0 && idx < 5) {
      const id = state.inventory.items[idx];
      if (id) {
        state.inventory.selected = state.inventory.selected === id ? null : id;
        audio.click();
      }
    }
    return;
  }
  // The scene: a hotspot, or the floor to walk to.
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    const itemId = state.inventory.selected;
    state.pending = { hotspotId: hotspot.id, itemId: itemId || null };
    walkTo(hotspot.standX);
    audio.click();
    return;
  }
  state.pending = null;
  walkTo(x);
}

function update(dt) {
  // In a staged screenshot scene the clock is frozen: the same ?shot= must
  // paint the same pixels every time, rain and moths included.
  if (!SHOT) state.t += dt;
  if (state.phase === 'play' && !SHOT) state.elapsed += dt;

  // Hover: staged shots pin a hotspot so its label shows; otherwise the mouse.
  if (state.shotHover) {
    state.hover = { id: state.shotHover };
  } else if (state.input.mouse.y < 560 && state.phase === 'play') {
    state.hover = hotspotAt(state, state.input.mouse.x, state.input.mouse.y);
  } else {
    state.hover = null;
  }
  // Inventory slot hover, for the strip highlight.
  const m = state.input.mouse;
  if (m.y >= 652 && m.y <= 708) {
    const idx = Math.floor((m.x - 120) / 68);
    state.slotHover = idx >= 0 && idx < 5 ? idx : -1;
  } else {
    state.slotHover = -1;
  }
  state.pipTalking = state.dialogue.current?.speaker === 'Pip';

  // Wren's walk.
  const w = state.wren;
  if (w.walking) {
    const dx = w.tx - w.x;
    const step = WREN.speed * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.tx;
      w.walking = false;
      arrive();
    } else {
      w.x += Math.sign(dx) * step;
      w.walkPhase += dt * 11;
      if (Math.floor(w.walkPhase * 2) !== Math.floor((w.walkPhase - dt * 11) * 2)) audio.step();
    }
  }

  // Actions.
  const actions = state.input.takeActions();
  if (actions & ACTION_MUTE) {
    const muted = audio.toggleMute();
    state.dialogue.current = { speaker: 'Wren', text: muted ? 'The room goes quiet.' : 'Sound returns to the room.' };
  }
  if (actions & ACTION_RESTART) restart();
  if (actions & ACTION_PAUSE) {
    if (state.phase === 'play') state.phase = 'paused';
    else if (state.phase === 'paused') state.phase = 'play';
  }
  if (actions & ACTION_CONFIRM) {
    if (state.phase === 'title') startPlay();
    else if (state.phase === 'paused') state.phase = 'play';
    else if (state.phase === 'play') advance(state.dialogue);
  }

  const click = state.input.takeClick();
  if (click) handleClick(click);
  if (state.input.takeRightClick()) {
    state.inventory.selected = null;
    state.pending = null;
  }

  // Best time, kept between visits.
  if (state.phase === 'won' && state.wonAt > 0) {
    try {
      const best = Number(localStorage.getItem(BEST_KEY) || '0');
      if (!best || state.wonAt < best) localStorage.setItem(BEST_KEY, String(Math.round(state.wonAt)));
    } catch {
      // Storage unavailable: the night goes on without a record.
    }
  }
}

let last = performance.now();
let acc = 0;
let frames = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  drawFrame(ctx, state, view);
  frames += 1;
  if (SHOT && frames === 2) {
    window.__shotReady = true;
    document.body.dataset.shotReady = '1';
  }
  requestAnimationFrame(frame);
}

if (SHOT) applyShot(state, SHOT);
requestAnimationFrame(frame);
