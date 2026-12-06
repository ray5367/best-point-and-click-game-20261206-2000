// The puzzle chain: every use of an item on a hotspot, and every plain
// click on a hotspot, decided here. The order is Bram's — wick first, then
// oil, then the lens — and the dialogue always says why a step will not work
// yet, so the puzzles are solved from the story, not by combining everything
// with everything. Pip remembers being fed: his lines change for the rest of
// the night.

import { LINES } from './config.js';
import { say, sayLine, sayNowLine } from './dialogue.js';
import { addItem, hasItem, removeItem } from './inventory.js';

function countStep(state) {
  state.steps += 1;
}

/** Use a selected inventory item on a hotspot. Returns true if it did something. */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  const d = state.dialogue;
  const inv = state.inventory;
  const audio = state.audio;

  if (itemId === 'key' && hotspotId === 'drawer') {
    if (f.drawer) {
      sayNowLine(d, LINES.drawerEmpty);
      return true;
    }
    f.drawer = true;
    addItem(inv, 'matches');
    addItem(inv, 'wick');
    countStep(state);
    audio.success();
    sayNowLine(d, LINES.drawerOpened);
    return true;
  }

  if (itemId === 'oil' && hotspotId === 'lantern') {
    if (f.lanternLit) {
      sayNowLine(d, LINES.lanternAlreadyLit);
      return true;
    }
    if (f.lanternOiled) {
      sayNowLine(d, LINES.lanternOiled);
      return true;
    }
    f.lanternOiled = true;
    countStep(state);
    audio.success();
    sayNowLine(d, LINES.lanternOiled);
    return true;
  }

  if (itemId === 'matches' && hotspotId === 'lantern') {
    if (f.lanternLit) {
      sayNowLine(d, LINES.lanternAlreadyLit);
      return true;
    }
    if (!f.lanternOiled) {
      audio.fail();
      sayNowLine(d, LINES.matchesNoOil);
      return true;
    }
    f.lanternLit = true;
    f.mothsOut = true;
    countStep(state);
    audio.flame();
    sayNowLine(d, LINES.lanternLit);
    sayLine(d, LINES.mothsGather);
    return true;
  }

  if (itemId === 'wick' && hotspotId === 'greatLamp') {
    if (f.wickPlaced) {
      sayNowLine(d, LINES.wickPlaced);
      return true;
    }
    f.wickPlaced = true;
    removeItem(inv, 'wick');
    countStep(state);
    audio.success();
    sayNowLine(d, LINES.wickPlaced);
    return true;
  }

  if (itemId === 'matches' && hotspotId === 'greatLamp') {
    if (f.lampLit) {
      sayNowLine(d, LINES.lampAlreadyLit);
      return true;
    }
    if (!f.wickPlaced) {
      audio.fail();
      sayNowLine(d, LINES.wickNeeded);
      return true;
    }
    f.lampLit = true;
    countStep(state);
    audio.flame();
    sayNowLine(d, LINES.lampLit);
    return true;
  }

  if (itemId === 'oil' && hotspotId === 'crank') {
    if (f.crankOiled) {
      sayNowLine(d, LINES.crankOiled);
      return true;
    }
    f.crankOiled = true;
    countStep(state);
    audio.success();
    sayNowLine(d, LINES.crankOiled);
    return true;
  }

  if (itemId === 'moth' && hotspotId === 'pip') {
    if (f.pipFed) {
      sayNowLine(d, LINES.pipRemembers);
      return true;
    }
    f.pipFed = true;
    removeItem(inv, 'moth');
    countStep(state);
    audio.caw();
    sayNowLine(d, LINES.pipFed);
    return true;
  }

  audio.fail();
  sayNowLine(d, LINES.wrongUse);
  return true;
}

/** Plain click on a hotspot (no item selected). */
export function interact(state, hotspotId) {
  const f = state.flags;
  const d = state.dialogue;
  const inv = state.inventory;
  const audio = state.audio;

  if (hotspotId === 'window') {
    if (f.mothsOut && !f.mothCaught) {
      f.mothCaught = true;
      addItem(inv, 'moth');
      countStep(state);
      audio.pickup();
      sayNowLine(d, LINES.mothCaught);
      return;
    }
    if (!f.lanternLit) {
      sayNowLine(d, LINES.windowDark);
      return;
    }
    say(d, 'Wren', 'The moths have scattered into the dark. The lantern keeps its own small light.');
    return;
  }

  if (hotspotId === 'moths') {
    f.mothCaught = true;
    addItem(inv, 'moth');
    countStep(state);
    audio.pickup();
    sayNowLine(d, LINES.mothCaught);
    return;
  }

  if (hotspotId === 'pip') {
    audio.caw();
    if (!f.pipFed) {
      sayNowLine(d, LINES.pipHungry);
      return;
    }
    if (f.lampLit) {
      sayNowLine(d, LINES.pipAfterLamp);
      return;
    }
    sayNowLine(d, LINES.pipRemembers);
    return;
  }

  if (hotspotId === 'crank') {
    if (!f.crankOiled) {
      audio.fail();
      sayNowLine(d, LINES.crankSeized);
      return;
    }
    if (!f.lampLit) {
      sayNowLine(d, LINES.lensNeedsLamp);
      return;
    }
    f.lensOpen = true;
    state.phase = 'won';
    state.wonAt = state.elapsed;
    countStep(state);
    audio.win();
    sayNowLine(d, LINES.crankTurns);
    sayNowLine(d, LINES.win);
    return;
  }

  if (hotspotId === 'lantern') {
    if (f.lanternLit) sayNowLine(d, LINES.lanternAlreadyLit);
    else if (f.lanternOiled) sayNowLine(d, LINES.lanternOiled);
    else sayNowLine(d, LINES.lanternDry);
    return;
  }

  if (hotspotId === 'drawer') {
    if (f.drawer) sayNowLine(d, LINES.drawerEmpty);
    else sayNowLine(d, LINES.drawerLocked);
    return;
  }

  if (hotspotId === 'note') {
    f.noteRead = true;
    sayNowLine(d, LINES.noteRead);
    return;
  }

  if (hotspotId === 'shelf') {
    if (f.pipFed && !f.crankOiled) sayNowLine(d, LINES.shelfCrank);
    else sayNowLine(d, LINES.shelf);
    return;
  }

  if (hotspotId === 'greatLamp') {
    if (f.lampLit) sayNowLine(d, LINES.lampAlreadyLit);
    else if (f.wickPlaced) say(d, 'Wren', 'The wick is in. Now a flame \u2014 and then the lens.');
    else sayNowLine(d, LINES.wickNeeded);
    return;
  }

  // Fallback: a look.
  say(d, 'Wren', 'Nothing to do there. The lamp is what matters tonight.');
}
