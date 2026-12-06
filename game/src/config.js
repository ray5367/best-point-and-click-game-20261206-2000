// MOTHLIGHT — tuning, palette and copy in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 520 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const WREN = {
  speed: 250, // logical px per second on the floor
  startX: 620,
  standY: 520,
  minX: 90,
  maxX: 1190,
};

export const PALETTE = {
  wall: '#3a2c22',
  wallDark: '#2c211a',
  floor: '#4a3423',
  floorDark: '#38271a',
  rug: '#7a2e2e',
  rugTrim: '#c9a35c',
  brass: '#c9a35c',
  brassDark: '#8a6d34',
  glass: '#9fd8e8',
  skyDusk: '#2b3a5e',
  skyDeep: '#141c33',
  sea: '#1d3a4a',
  lampGlow: '#ffb84d',
  lanternGlow: '#ffcf7d',
  text: '#f2e8d5',
  muted: '#b8a88f',
  panel: '#241a12',
  panelEdge: '#6b543a',
  dialogue: '#1d150e',
  pip: '#1c1c22',
  wrenCoat: '#5b3a8c',
  wrenScarf: '#c0392b',
  wrenSkin: '#e8b98a',
  wrenHair: '#3a2418',
  good: '#9fd68a',
  bad: '#e5534b',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best time is kept between visits (this browser only). */
export const BEST_KEY = 'mothlight.best-seconds';

/** Dialogue lines. Pip remembers: his talk lines change once he is fed. */
export const LINES = {
  intro: [
    ['Bram\u2019s note', 'Wick first, then oil, then the lens. Tonight you light the lamp alone, Wren. \u2014 B.'],
    ['Wren', 'The storm is coming and Bram is asleep. The great lamp is dark. I can do this. I know the order.'],
  ],
  noteRead: ['Bram\u2019s note', 'Wick first, then oil, then the lens. Never the lens before the wick. \u2014 B.'],
  drawerLocked: ['Wren', 'Locked. Bram keeps the spares in here \u2014 and the key never leaves my pocket.'],
  drawerOpened: ['Wren', 'Matches, and a spare wick. Bram kept spares for a night exactly like this.'],
  drawerEmpty: ['Wren', 'Empty now, except for Bram\u2019s smell of pipe smoke and old paper.'],
  lanternDry: ['Wren', 'The hand lantern is dry as a bone. It needs oil before any flame will take.'],
  lanternOiled: ['Wren', 'Oil in. Now it needs a flame \u2014 and the matches are in the drawer.'],
  lanternLit: ['Wren', 'There. A small warm light. The moths will come to it, the way they always do.'],
  lanternAlreadyLit: ['Wren', 'The lantern burns steady. Its light is already doing its work.'],
  matchesNoOil: ['Wren', 'A match against a dry lantern is just smoke. Oil first.'],
  mothsGather: ['Wren', 'Moths at the window, drawn to the lantern light. Pip will want one.'],
  mothCaught: ['Wren', 'Got you, little ember-wing. Pip has been asking for one all evening.'],
  pipHungry: ['Pip', 'Caw. A moth, keeper, and I\u2019ll tell you what the crank needs. I keep my bargains.'],
  pipFed: ['Pip', 'Mmm. A fat one. Listen: the crank is seized with salt. Oil it, then turn it \u2014 and the hood will lift.'],
  pipRemembers: ['Pip', 'You fed me, so I\u2019ll say it again: oil the crank, then turn it. The lamp is waiting on you, not me.'],
  pipAfterLamp: ['Pip', 'The wick\u2019s in and the flame is lit. Only the hood is left now. Oil that crank, keeper.'],
  crankSeized: ['Wren', 'Seized solid \u2014 salt and a winter of storms. It needs oil before it will turn.'],
  crankOiled: ['Wren', 'Oil worked into the crank. It should turn now.'],
  crankTurns: ['Wren', 'The crank turns! The hood is lifting\u2026'],
  wickNeeded: ['Wren', 'The great lamp has no wick. A flame with nothing to burn is no light at all.'],
  wickPlaced: ['Wren', 'Wick seated in the great lamp. Now a flame, and then the lens.'],
  lampLit: ['Wren', 'The great lamp burns! But the hood still covers the lens \u2014 the light has nowhere to go.'],
  lampAlreadyLit: ['Wren', 'The great lamp is lit. The lens is all that stands between us and the sea.'],
  lensNeedsLamp: ['Wren', 'Not yet. Bram\u2019s order: wick first, then oil, then the lens. Light the lamp before I lift the hood.'],
  shelf: ['Wren', 'Charts of every ship that ever thanked this light. Bram marked the storm nights in red.'],
  shelfCrank: ['Wren', 'Behind the charts \u2014 the crank\u2019s housing. Pip was right: it\u2019s crusted with salt.'],
  windowDark: ['Wren', 'Rain on the glass, and the sea going black. No moths will come while the room is dark.'],
  wrongUse: ['Wren', 'That won\u2019t help here. Bram\u2019s order: wick first, then oil, then the lens.'],
  win: ['Bram', 'You remembered the order, Wren. Wick, oil, lens. The light is yours now, keeper.'],
  winTitle: 'THE LIGHT IS LIT',
};
