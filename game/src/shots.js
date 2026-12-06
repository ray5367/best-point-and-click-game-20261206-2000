// Screenshot scenes for ?shot=start|play|puzzle|end.
// Each scene configures a REAL game state — a drawer just opened, a lantern
// just lit, the lamp lit and the hood lifting — and the normal render path
// draws it, so the screenshots are genuine renders of the game's own code,
// not mock-ups.

import { LINES } from './config.js';
import { sayLine, sayNowLine } from './dialogue.js';
import { addItem } from './inventory.js';

function placeWren(state, x) {
  state.wren.x = x;
  state.wren.tx = x;
  state.wren.walking = false;
}

export function applyShot(state, shot) {
  const d = state.dialogue;
  const inv = state.inventory;
  const f = state.flags;

  if (shot === 'start') {
    // Title over the live room: Wren by the desk, the note's order in the
    // dialogue bar, key and oil in the pack, hotspots shimmering.
    state.phase = 'title';
    placeWren(state, 620);
    sayLine(d, LINES.intro[0]);
    sayLine(d, LINES.intro[1]);
    return;
  }

  if (shot === 'play') {
    // Mid-game: the drawer is open, the lantern burns, moths crowd the
    // window, and Pip is mid-bargain. Wren stands by the window.
    state.phase = 'play';
    f.drawer = true;
    addItem(inv, 'matches');
    addItem(inv, 'wick');
    f.lanternOiled = true;
    f.lanternLit = true;
    f.mothsOut = true;
    placeWren(state, 330);
    state.elapsed = 187;
    state.steps = 3;
    state.shotHover = 'pip';
    sayNowLine(d, LINES.pipHungry);
    return;
  }

  if (shot === 'puzzle') {
    // The drawer moment: matches and a spare wick found, the note's order
    // fresh in mind. Wren stands at the desk.
    state.phase = 'play';
    f.drawer = true;
    addItem(inv, 'matches');
    addItem(inv, 'wick');
    placeWren(state, 1117);
    state.elapsed = 96;
    state.steps = 1;
    state.shotHover = 'drawer';
    sayNowLine(d, LINES.drawerOpened);
    return;
  }

  if (shot === 'end') {
    // The light is lit: wick in, flame lit, hood lifted, the beam sweeping
    // the sea. Bram is awake, and his line is in the bar.
    state.phase = 'won';
    f.drawer = true;
    addItem(inv, 'matches');
    f.lanternOiled = true;
    f.lanternLit = true;
    f.mothsOut = true;
    f.mothCaught = true;
    f.pipFed = true;
    f.crankOiled = true;
    f.wickPlaced = true;
    f.lampLit = true;
    f.lensOpen = true;
    placeWren(state, 640);
    state.elapsed = 431;
    state.wonAt = 431;
    state.steps = 9;
    sayLine(d, LINES.crankTurns);
    sayNowLine(d, LINES.win);
    return;
  }

  // Unknown ?shot=: fall back to the title screen.
  state.phase = 'title';
  placeWren(state, 620);
  sayLine(d, LINES.intro[0]);
}
