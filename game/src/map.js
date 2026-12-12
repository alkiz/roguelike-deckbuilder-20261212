// The climb: 12 floors of branching rooms, then the Kilnheart. Paths are
// walked upward from the ground so every room shown is reachable, and every
// road ends at the boss.
export const ROWS = 12;
export const COLS = 5;
export const NODE_ICONS = {
  fight: '⚔️', elite: '💀', rest: '🔥', event: '❓', treasure: '🎁', shop: '🪙', boss: '👹',
};
export const NODE_NAMES = {
  fight: 'Fight', elite: 'Elite', rest: 'Hearth', event: 'Omen',
  treasure: 'Cache', shop: 'Peddler', boss: 'Kilnheart',
};

export function generateMap(rng) {
  const nodes = new Map(); // "row,col" -> node
  const key = (r, c) => `${r},${c}`;
  const ensure = (r, c) => {
    if (!nodes.has(key(r, c))) nodes.set(key(r, c), { row: r, col: c, type: 'fight', next: [], done: false });
    return nodes.get(key(r, c));
  };
  // Walk 5 paths from the ground to the top floor.
  for (let p = 0; p < 5; p++) {
    let col = rng.int(0, COLS - 1);
    let prev = ensure(0, col);
    for (let r = 1; r < ROWS; r++) {
      col = Math.max(0, Math.min(COLS - 1, col + rng.pick([-1, 0, 0, 1])));
      const node = ensure(r, col);
      if (!prev.next.includes(key(r, col))) prev.next.push(key(r, col));
      prev = node;
    }
  }
  const boss = { row: ROWS, col: 2, type: 'boss', next: [], done: false };
  nodes.set(key(ROWS, 2), boss);
  for (const node of nodes.values()) {
    if (node.row === ROWS - 1) node.next = [key(ROWS, 2)];
    assignType(rng, node);
  }
  return { nodes, bossKey: key(ROWS, 2) };
}

function assignType(rng, node) {
  const r = node.row;
  if (node.type === 'boss') return;
  if (r === 0) { node.type = 'fight'; return; }
  if (r === ROWS - 1) { node.type = 'rest'; return; } // a hearth before the Kilnheart
  if (r === 5) { node.type = rng.chance(0.75) ? 'treasure' : 'event'; return; }
  node.type = rng.weighted([
    ['fight', 46], ['event', 16], ['rest', 12],
    ['elite', r >= 3 ? 13 : 0], ['shop', 9], ['treasure', 4],
  ]);
}

export const RELICS = {
  cindercharm: { icon: '🧿', name: 'Cinder Charm', text: 'Start each fight with 6 Block.' },
  brassbell: { icon: '🔔', name: 'Brass Bell', text: 'Gain 1 Energy on your first turn.' },
  mothlantern: { icon: '🏮', name: 'Moth Lantern', text: 'Draw 2 extra cards on your first turn.' },
  kilnbrick: { icon: '🧱', name: 'Kiln Brick', text: 'Your Burn applies 1 extra stack.' },
  feather: { icon: '🪶', name: 'Ashen Feather', text: 'Heal 6 HP after each fight.' },
  tongs: { icon: '🦾', name: 'Iron Tongs', text: 'Start each fight with 1 Strength.' },
  glassheart: { icon: '💗', name: 'Glass Heart', text: '+10 Max HP, and heal 10.' },
  emberidol: { icon: '🗿', name: 'Ember Idol', text: 'Your attacks deal 1 extra damage.' },
  sootboots: { icon: '🥾', name: 'Soot Boots', text: 'Gain 1 Energy whenever an enemy dies.' },
};
export function randomRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
