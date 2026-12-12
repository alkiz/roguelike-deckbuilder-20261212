// The card pool. A card def carries its numbers twice: base and upgraded (`up`),
// and a `play(api, foe)` that spends them through the combat api in main.js.
// Text uses <b> for the numbers that matter at a glance.
const C = (id, name, cost, type, rarity, icon, text, play, up) =>
  ({ id, name, cost, type, rarity, icon, text, play, up });

export const CARDS = {
  jab: C('jab', 'Ember Jab', 1, 'attack', 'starter', '🔥',
    'Deal <b>6</b> damage.',
    (api, foe) => api.damage(foe, 6),
    { text: 'Deal <b>9</b> damage.', play: (api, foe) => api.damage(foe, 9) }),
  guard: C('guard', 'Ash Guard', 1, 'skill', 'starter', '🛡️',
    'Gain <b>5</b> Block.',
    (api) => api.block(5),
    { text: 'Gain <b>8</b> Block.', play: (api) => api.block(8) }),
  kindle: C('kindle', 'Kindle', 0, 'skill', 'starter', '✨',
    'Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.',
    (api) => { api.energy(1); api.draw(1); },
    { text: 'Gain <b>1</b> Energy. Draw <b>2</b> cards. Exhaust.',
      play: (api) => { api.energy(1); api.draw(2); } }),

  rake: C('rake', 'Coal Rake', 1, 'attack', 'common', '⛏️',
    'Deal <b>4</b> damage twice.',
    (api, foe) => { api.damage(foe, 4); api.damage(foe, 4); },
    { text: 'Deal <b>6</b> damage twice.',
      play: (api, foe) => { api.damage(foe, 6); api.damage(foe, 6); } }),
  sear: C('sear', 'Sear', 1, 'attack', 'common', '♨️',
    'Deal <b>5</b> damage. Apply <b>3</b> Burn.',
    (api, foe) => { api.damage(foe, 5); api.burn(foe, 3); },
    { text: 'Deal <b>7</b> damage. Apply <b>5</b> Burn.',
      play: (api, foe) => { api.damage(foe, 7); api.burn(foe, 5); } }),
  bellows: C('bellows', 'Bellows Breath', 1, 'skill', 'common', '🌬️',
    'Apply <b>4</b> Burn to ALL enemies.',
    (api) => api.allFoes((f) => api.burn(f, 4)),
    { text: 'Apply <b>7</b> Burn to ALL enemies.',
      play: (api) => api.allFoes((f) => api.burn(f, 7)) }),
  brace: C('brace', 'Iron Brace', 1, 'skill', 'common', '🧱',
    'Gain <b>9</b> Block.',
    (api) => api.block(9),
    { text: 'Gain <b>13</b> Block.', play: (api) => api.block(13) }),
  smoke: C('smoke', 'Smoke Veil', 1, 'skill', 'common', '🌫️',
    'Gain <b>5</b> Block. Apply <b>1</b> Weak to ALL enemies.',
    (api) => { api.block(5); api.allFoes((f) => api.weak(f, 1)); },
    { text: 'Gain <b>7</b> Block. Apply <b>2</b> Weak to ALL enemies.',
      play: (api) => { api.block(7); api.allFoes((f) => api.weak(f, 2)); } }),
  stoke: C('stoke', 'Stoke the Coals', 1, 'skill', 'common', '🪵',
    'Draw <b>2</b> cards.',
    (api) => api.draw(2),
    { cost: 0, text: 'Draw <b>2</b> cards.' }),
  trip: C('trip', 'Cinder Trip', 0, 'attack', 'common', '🦶',
    'Deal <b>3</b> damage. Apply <b>1</b> Vulnerable.',
    (api, foe) => { api.damage(foe, 3); api.vuln(foe, 1); },
    { text: 'Deal <b>5</b> damage. Apply <b>2</b> Vulnerable.',
      play: (api, foe) => { api.damage(foe, 5); api.vuln(foe, 2); } }),
  mend: C('mend', 'Warmth', 1, 'skill', 'common', '🍵',
    'Heal <b>5</b> HP. Exhaust.',
    (api) => api.heal(5),
    { text: 'Heal <b>9</b> HP. Exhaust.', play: (api) => api.heal(9) }),

  cleave: C('cleave', 'Slag Cleave', 2, 'attack', 'uncommon', '🪓',
    'Deal <b>9</b> damage to ALL enemies.',
    (api) => api.allFoes((f) => api.damage(f, 9)),
    { text: 'Deal <b>13</b> damage to ALL enemies.',
      play: (api) => api.allFoes((f) => api.damage(f, 13)) }),
  lash: C('lash', 'Flame Lash', 1, 'attack', 'uncommon', '〰️',
    'Deal <b>7</b> damage. If the enemy is Burning, deal <b>7</b> again.',
    (api, foe) => { const hot = foe.burn > 0; api.damage(foe, 7); if (hot) api.damage(foe, 7); },
    { text: 'Deal <b>10</b> damage. If the enemy is Burning, deal <b>10</b> again.',
      play: (api, foe) => { const hot = foe.burn > 0; api.damage(foe, 10); if (hot) api.damage(foe, 10); } }),
  bulwark: C('bulwark', 'Kiln Bulwark', 2, 'skill', 'uncommon', '🏰',
    'Gain <b>14</b> Block. Draw <b>1</b> card.',
    (api) => { api.block(14); api.draw(1); },
    { text: 'Gain <b>19</b> Block. Draw <b>1</b> card.',
      play: (api) => { api.block(19); api.draw(1); } }),
  temper: C('temper', 'Temper', 1, 'skill', 'uncommon', '🔨',
    'Gain <b>2</b> Strength.',
    (api) => api.strength(2),
    { text: 'Gain <b>3</b> Strength.', play: (api) => api.strength(3) }),
  expose: C('expose', 'Crack the Shell', 1, 'skill', 'uncommon', '🐚',
    'Apply <b>2</b> Vulnerable and <b>2</b> Weak.',
    (api, foe) => { api.vuln(foe, 2); api.weak(foe, 2); },
    { cost: 0, text: 'Apply <b>2</b> Vulnerable and <b>2</b> Weak.' }),
  surge: C('surge', 'Updraft', 0, 'skill', 'uncommon', '🪁',
    'Gain <b>2</b> Energy. Exhaust.',
    (api) => api.energy(2),
    { text: 'Gain <b>2</b> Energy. Draw <b>1</b> card. Exhaust.',
      play: (api) => { api.energy(2); api.draw(1); } }),
  shatter: C('shatter', 'Glass Shatter', 2, 'attack', 'uncommon', '💎',
    'Deal <b>16</b> damage. Lose <b>3</b> HP.',
    (api, foe) => { api.damage(foe, 16); api.selfHarm(3); },
    { text: 'Deal <b>22</b> damage. Lose <b>3</b> HP.',
      play: (api, foe) => { api.damage(foe, 22); api.selfHarm(3); } }),

  furnace: C('furnace', 'Inner Furnace', 2, 'power', 'rare', '🌋',
    'At the start of your turn, gain <b>1</b> Energy.',
    (api) => api.power('furnace'),
    { cost: 1, text: 'At the start of your turn, gain <b>1</b> Energy.' }),
  emberskin: C('emberskin', 'Ember Skin', 1, 'power', 'rare', '🦎',
    'At the start of your turn, gain <b>4</b> Block.',
    (api) => api.power('emberskin'),
    { text: 'At the start of your turn, gain <b>7</b> Block.',
      play: (api) => api.power('emberskin', 7) }),
  kindledmind: C('kindledmind', 'Kindled Mind', 1, 'power', 'rare', '🧠',
    'Draw <b>1</b> extra card each turn.',
    (api) => api.power('kindledmind'),
    { cost: 0, text: 'Draw <b>1</b> extra card each turn.' }),
  aegis: C('aegis', 'Ashen Aegis', 1, 'power', 'rare', '🌵',
    'Whenever an enemy hits you, it takes <b>4</b> damage.',
    (api) => api.power('aegis'),
    { text: 'Whenever an enemy hits you, it takes <b>7</b> damage.',
      play: (api) => api.power('aegis', 7) }),
  immolate: C('immolate', 'Immolate', 3, 'attack', 'rare', '☄️',
    'Deal <b>24</b> damage to ALL enemies. Apply <b>6</b> Burn to ALL.',
    (api) => api.allFoes((f) => { api.damage(f, 24); api.burn(f, 6); }),
    { text: 'Deal <b>32</b> damage to ALL enemies. Apply <b>9</b> Burn to ALL.',
      play: (api) => api.allFoes((f) => { api.damage(f, 32); api.burn(f, 9); }) }),
  phoenix: C('phoenix', 'Phoenix Down', 2, 'skill', 'rare', '🪶',
    'Heal <b>14</b> HP. Gain <b>8</b> Block. Exhaust.',
    (api) => { api.heal(14); api.block(8); },
    { text: 'Heal <b>20</b> HP. Gain <b>12</b> Block. Exhaust.',
      play: (api) => { api.heal(20); api.block(12); } }),

  ashchoke: C('ashchoke', 'Ash Choke', null, 'curse', 'curse', '🌑',
    'Unplayable. Clogs your hand, then exhausts.',
    () => {}, null),
};

export const EXHAUSTS = new Set(['kindle', 'mend', 'surge', 'phoenix', 'ashchoke']);
export const TARGETED = new Set(['jab', 'rake', 'sear', 'trip', 'lash', 'expose', 'shatter']);

let uid = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const starterDeck = () => [
  ...Array.from({ length: 5 }, () => makeCard('jab')),
  ...Array.from({ length: 4 }, () => makeCard('guard')),
  makeCard('kindle'),
];
export function cardView(inst) {
  const def = CARDS[inst.id];
  if (!inst.upgraded || !def.up) return def;
  return { ...def, ...def.up, name: def.name + '+' };
}
export function rewardChoices(rng, count = 3) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const def of Object.values(CARDS)) if (byRarity[def.rarity]) byRarity[def.rarity].push(def.id);
  const out = [];
  while (out.length < count) {
    const rarity = rng.weighted([['common', 62], ['uncommon', 30], ['rare', 8]]);
    const id = rng.pick(byRarity[rarity]);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
export const cardPrice = (id) => ({ common: 45, uncommon: 75, rare: 120 }[CARDS[id].rarity] || 50);
