// Dialogue: a queue of (speaker, line) pairs shown in the bar under the
// scene. `say` appends; the bar shows the head until the player advances it
// (click the bar, or Space). The queue is how the story talks back — every
// puzzle step answers with a line, and Pip's lines change once he is fed.

export function createDialogue() {
  return { queue: [], current: null };
}

export function say(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
  if (!dialogue.current) dialogue.current = dialogue.queue.shift();
}

export function sayLine(dialogue, line) {
  say(dialogue, line[0], line[1]);
}

/**
 * Say a line NOW: it answers at once, in front of whatever is showing. The
 * line it displaces goes to the front of the queue, so nothing is lost —
 * the player reads the answer first, then the standing lines. Puzzle
 * responses use this; story continuations use say().
 */
export function sayNow(dialogue, speaker, text) {
  if (dialogue.current) dialogue.queue.unshift(dialogue.current);
  dialogue.current = { speaker, text };
}

export function sayNowLine(dialogue, line) {
  sayNow(dialogue, line[0], line[1]);
}

/** Advance to the next queued line. Returns true if a line was showing. */
export function advance(dialogue) {
  if (dialogue.queue.length > 0) {
    dialogue.current = dialogue.queue.shift();
    return true;
  }
  dialogue.current = null;
  return false;
}

export function showing(dialogue) {
  return dialogue.current !== null;
}
