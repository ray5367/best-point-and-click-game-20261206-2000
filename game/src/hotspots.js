// Hotspots: the things in the room that answer back. Each has a shape (a
// circle or a rectangle), a floor position Wren walks to before acting, and
// the label the cursor shows. `active` decides whether the hotspot answers
// at all in the current state — the moths, for instance, only exist once the
// lantern is lit and the moths have come.

export const HOTSPOTS = [
  {
    id: 'window', kind: 'rect', x: 70, y: 60, w: 250, h: 370, standX: 215,
    label: 'The Window', verb: 'Look out at the storm',
    hint: 'Rain on the glass, and the sea going black.',
  },
  {
    id: 'moths', kind: 'circle', x: 195, y: 300, r: 70, standX: 215,
    label: 'Moths at the Window', verb: 'Catch a moth',
    hint: 'They came for the light.',
    active: (s) => s.flags.mothsOut && !s.flags.mothCaught,
  },
  {
    id: 'pip', kind: 'circle', x: 285, y: 415, r: 46, standX: 340,
    label: 'Pip the Crow', verb: 'Talk to Pip',
    hint: 'One eye, and an opinion on everything.',
  },
  {
    id: 'greatLamp', kind: 'circle', x: 640, y: 300, r: 92, standX: 640,
    label: 'The Great Lamp', verb: 'Look at the great lamp',
    hint: 'Dark glass, waiting for a wick and a flame.',
  },
  {
    id: 'crank', kind: 'circle', x: 752, y: 478, r: 36, standX: 745,
    label: 'Lens Crank', verb: 'Turn the crank',
    hint: 'Salt-crusted. It will not turn dry.',
  },
  {
    id: 'shelf', kind: 'rect', x: 888, y: 60, w: 344, h: 70, standX: 1060,
    label: 'Shelf of Charts', verb: 'Look at the charts',
    hint: 'Every ship this light ever saved.',
  },
  {
    id: 'lantern', kind: 'circle', x: 960, y: 412, r: 44, standX: 960,
    label: 'Brass Lantern', verb: 'Look at the lantern',
    hint: 'Bram\u2019s hand lantern. Dry, unless you oil it.',
  },
  {
    id: 'drawer', kind: 'rect', x: 1052, y: 456, w: 130, h: 52, standX: 1117,
    label: 'Locked Drawer', verb: 'Open the drawer',
    hint: 'Bram keeps the spares in here.',
  },
  {
    id: 'note', kind: 'circle', x: 1162, y: 428, r: 30, standX: 1130,
    label: 'Bram\u2019s Note', verb: 'Read the note',
    hint: 'Folded paper, in Bram\u2019s hand.',
  },
];

/** The hotspot under a logical point, topmost first, or null. */
export function hotspotAt(state, x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (h.active && !h.active(state)) continue;
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

/**
 * What the cursor says over a hotspot: the verb, or "Use X on Y" when an
 * inventory item is selected. This is the cursor that answers back.
 */
export function cursorLabel(state, hotspot, selectedItem) {
  if (!hotspot) return '';
  if (selectedItem) return `Use ${selectedItem.name} on ${hotspot.label}`;
  return hotspot.verb;
}
