// The inventory strip: what Wren carries, drawn as small painted icons in
// the strip under the dialogue bar. Items are added by the puzzle chain and
// removed when spent. Selecting an item (click its slot) arms it for use on
// a hotspot; the cursor then names the use.

export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'Bram\u2019s key. It never leaves my pocket.' },
  oil: { name: 'Oil Can', blurb: 'Lamp oil, half full. Enough for the night.' },
  matches: { name: 'Matches', blurb: 'A box of matches, dry as tinder.' },
  wick: { name: 'Spare Wick', blurb: 'A clean spare wick, waxed and ready.' },
  moth: { name: 'Moth', blurb: 'An ember-wing moth, fluttering in my palm.' },
};

export function createInventory() {
  return { items: ['key', 'oil'], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function addItem(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
}

export function selectedItem(inv) {
  return inv.selected ? ITEM_DEFS[inv.selected] : null;
}

/** Draw one item's icon inside a slot of size `s` at (cx, cy). */
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = Math.max(2, s * 0.06);
  if (id === 'key') {
    ctx.strokeStyle = '#c9a35c';
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.04, 0);
    ctx.lineTo(s * 0.34, 0);
    ctx.moveTo(s * 0.24, 0);
    ctx.lineTo(s * 0.24, s * 0.14);
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.32, s * 0.14);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a6d34';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, s * 0.1);
    ctx.quadraticCurveTo(-s * 0.28, -s * 0.22, 0, -s * 0.22);
    ctx.quadraticCurveTo(s * 0.28, -s * 0.22, s * 0.28, s * 0.1);
    ctx.lineTo(s * 0.2, s * 0.28);
    ctx.lineTo(-s * 0.2, s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a35c';
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.22);
    ctx.lineTo(s * 0.34, -s * 0.38);
    ctx.stroke();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.arc(0, s * 0.08, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(-s * 0.3, -s * 0.16, s * 0.6, s * 0.34);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-s * 0.3, -s * 0.16, s * 0.6, s * 0.1);
    ctx.strokeStyle = '#e8b98a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.05);
    ctx.lineTo(s * 0.2, s * 0.05);
    ctx.moveTo(-s * 0.2, s * 0.13);
    ctx.lineTo(s * 0.14, s * 0.13);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(s * 0.28, -s * 0.05, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, s * 0.24);
    ctx.quadraticCurveTo(0, -s * 0.3, s * 0.26, s * 0.2);
    ctx.stroke();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.arc(s * 0.26, s * 0.12, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'moth') {
    ctx.fillStyle = '#d8a35c';
    ctx.beginPath();
    ctx.ellipse(-s * 0.16, -s * 0.06, s * 0.2, s * 0.12, -0.5, 0, Math.PI * 2);
    ctx.ellipse(s * 0.16, -s * 0.06, s * 0.2, s * 0.12, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b3a2a';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.08, s * 0.07, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
