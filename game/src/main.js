// Emberfall — the Ashen Climb: a roguelike deckbuilder.
// State machine + combat engine. Rendering lives in render.js; this file
// owns the run: map choices, fights, rewards, hearths, omens and the peddler.
import { makeRng } from './rng.js';
import { CARDS, EXHAUSTS, TARGETED, makeCard, starterDeck, cardView, rewardChoices, cardPrice } from './cards.js';
import { ENEMIES, encounterFor, scaleHp } from './enemies.js';
import { generateMap, randomRelic, RELICS, ROWS } from './map.js';
import { sfx, toggleMute } from './audio.js';
import * as R from './render.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let S = null;
let pendingFloaters = [];

function newRun(seed) {
  const rng = makeRng(seed);
  S = {
    seed, rng, screen: 'map', muted: false,
    hp: 60, maxHp: 60, gold: 40, deck: starterDeck(), relics: [],
    map: generateMap(rng), posKey: null, visited: new Set(), floor: 1,
    combat: null, reward: null, event: null, shop: null, treasure: null,
    pickMode: null, pickReturn: 'map',
    stats: { fights: 0, cardsPlayed: 0, dmgDealt: 0 },
  };
  show();
}

function show() {
  const a = actions;
  if (S.screen === 'title') R.renderTitle(S, a);
  else if (S.screen === 'map') R.renderMap(S, a);
  else if (S.screen === 'combat') R.renderCombat(S, a);
  else if (S.screen === 'reward') R.renderReward(S, a);
  else if (S.screen === 'rest') R.renderRest(S, a);
  else if (S.screen === 'event') R.renderEvent(S, a);
  else if (S.screen === 'shop') R.renderShop(S, a);
  else if (S.screen === 'treasure') R.renderTreasure(S, a);
  else if (S.screen === 'deckpick') {
    if (S.pickMode === 'upgrade') R.renderDeckPick(S, a, '🔨 Forge a Card', 'The flame takes the card and gives it back sharper.', (c) => !c.upgraded && CARDS[c.id].up);
    else R.renderDeckPick(S, a, '✂️ Forget a Card', 'A leaner deck draws its best cards more often.', () => true);
  } else if (S.screen === 'won') R.renderEnd(S, a, true);
  else if (S.screen === 'lost') R.renderEnd(S, a, false);
  for (const f of pendingFloaters) {
    const p = R.centerOf(f.sel);
    R.floater(p.x + (f.dx || 0), p.y, f.text, f.cls);
  }
  pendingFloaters = [];
}
const float = (sel, text, cls = '', dx = 0) => pendingFloaters.push({ sel, text, cls, dx });
const hasRelic = (id) => S.relics.includes(id);
function gainRelic(id) {
  if (!id || hasRelic(id)) return;
  S.relics.push(id);
  if (id === 'glassheart') { S.maxHp += 10; S.hp = Math.min(S.maxHp, S.hp + 10); }
}

// ---------- map flow ----------
function enterNode(key) {
  const node = S.map.nodes.get(key);
  S.posKey = key;
  S.visited.add(key);
  S.floor = node.row + 1;
  sfx.click();
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(node.type, node.row);
  else if (node.type === 'rest') { S.screen = 'rest'; show(); }
  else if (node.type === 'event') { S.event = rollEvent(); S.screen = 'event'; show(); }
  else if (node.type === 'treasure') {
    const relic = randomRelic(S.rng, S.relics);
    const gold = S.rng.int(25, 45);
    S.gold += gold; gainRelic(relic);
    S.treasure = { gold, relic };
    S.screen = 'treasure'; sfx.gold(); show();
  } else if (node.type === 'shop') {
    S.shop = { cards: rewardChoices(S.rng, 3), relic: randomRelic(S.rng, S.relics), sold: new Set() };
    S.screen = 'shop'; show();
  }
}

const EVENTS = [
  {
    icon: '🪔', title: 'The Drowned Lantern',
    text: 'A lantern older than the tower hangs in a flooded stairwell, still burning under black water. Its light feels… generous, and hungry.',
    choices: [
      { icon: '🤲', label: 'Cup the flame', detail: 'Lose 6 HP. Gain a rare card.', apply: () => { S.hp -= 6; return draftReward(0, true); } },
      { icon: '💧', label: 'Drink the water', detail: 'Heal 12 HP. It tastes of rain and pennies.', apply: () => { S.hp = Math.min(S.maxHp, S.hp + 12); return 'Warmth spreads through you. +12 HP.'; } },
      { icon: '🚶', label: 'Walk on', detail: 'Some lights are bait.', apply: () => 'You climb on, lantern unlit, conscience clear.' },
    ],
  },
  {
    icon: '🎲', title: 'The Ash Gambler',
    text: 'A figure of packed ash rolls knucklebones in a doorway. “Double or dust, keeper. The tower always collects eventually.”',
    choices: [
      { icon: '🪙', label: 'Bet 40 gold', detail: '50%: win 90 gold. 50%: lose the bet.', apply: () => {
        if (S.gold < 40) return 'You cannot cover the bet. The gambler shrugs into dust.';
        S.gold -= 40;
        if (S.rng.chance(0.5)) { S.gold += 90; sfx.gold(); return 'The bones land grinning. +90 gold!'; }
        return 'Dust. The gambler pockets your 40 gold and your dignity.';
      } },
      { icon: '🔨', label: 'Trade a memory', detail: 'Upgrade a random card.', apply: () => {
        const pool = S.deck.filter((c) => !c.upgraded && CARDS[c.id].up);
        if (!pool.length) return 'Nothing left to sharpen.';
        const c = S.rng.pick(pool); c.upgraded = true;
        return `The ash figure breathes on your ${cardView(c).name}. It gleams.`;
      } },
      { icon: '🚶', label: 'Walk on', detail: 'Keep your gold and your luck.', apply: () => 'The knucklebones rattle behind you for a long time.' },
    ],
  },
  {
    icon: '🪦', title: 'A Keeper Before You',
    text: 'Bones in a keeper’s coat, lantern cold, pack still strapped on. The tower does not mind if you look. The tower minds nothing at all.',
    choices: [
      { icon: '🎒', label: 'Search the pack', detail: 'Gain 55 gold and a card.', apply: () => { S.gold += 55; sfx.gold(); return draftReward(0, false); } },
      { icon: '🕯️', label: 'Light their lantern', detail: 'Heal 8 HP. Gain a relic, if fate allows.', apply: () => {
        S.hp = Math.min(S.maxHp, S.hp + 8);
        const r = randomRelic(S.rng, S.relics); gainRelic(r);
        return r ? `The flame bows to you. +8 HP, and the ${RELICS[r].name} is yours.` : 'The flame bows to you. +8 HP.';
      } },
      { icon: '🚶', label: 'Walk on', detail: 'Let the dead keep their things.', apply: () => 'You step over gently, and climb.' },
    ],
  },
  {
    icon: '🌋', title: 'The Breathing Wall',
    text: 'The stairwell wall bulges and sighs, cracks glowing like a banked fire. Something in there is warm, and something in there is waiting.',
    choices: [
      { icon: '⛏️', label: 'Dig into the glow', detail: 'Lose 8 HP. Gain a relic.', apply: () => {
        S.hp -= 8;
        const r = randomRelic(S.rng, S.relics); gainRelic(r);
        return r ? `Your hands blister, but you pull out the ${RELICS[r].name}.` : 'Only hot stone. Your hands blister for nothing.';
      } },
      { icon: '🔥', label: 'Warm yourself', detail: 'Heal 16 HP.', apply: () => { S.hp = Math.min(S.maxHp, S.hp + 16); return 'You doze against the warm wall. +16 HP.'; } },
      { icon: '🚶', label: 'Walk on', detail: 'Walls should not breathe. Leave.', apply: () => 'The sighing fades below you.' },
    ],
  },
];
function rollEvent() { return S.rng.pick(EVENTS); }
function draftReward(gold, rare) {
  let cards = rewardChoices(S.rng, 3);
  if (rare) {
    const rares = Object.values(CARDS).filter((c) => c.rarity === 'rare').map((c) => c.id);
    cards = [S.rng.pick(rares), ...cards.slice(0, 2)];
  }
  S.reward = { cards, gold, relic: null };
  S.screen = 'reward';
  return null; // screen already set
}

// ---------- combat ----------
function makeFoe(id, row, kind) {
  const def = ENEMIES[id];
  const hp = kind === 'boss' ? def.hp : scaleHp(def.hp, row);
  const foe = {
    id, name: def.name, art: def.art, hp, maxHp: hp,
    block: 0, burn: 0, weak: 0, vuln: 0, str: 0, charged: false, dead: false, move: null,
  };
  foe.move = pickMove(foe);
  return foe;
}
function pickMove(foe) {
  const moves = ENEMIES[foe.id].moves;
  if (foe.charged) return moves.find((m) => m.afterCharge) || moves[0];
  return S.rng.weighted(moves.filter((m) => m.w > 0).map((m) => [m, m.w]));
}

function startCombat(kind, row) {
  const foes = encounterFor(S.rng, row, kind).map((id) => makeFoe(id, row, kind));
  S.combat = {
    kind, row, foes, turn: 1, busy: false, selectedUid: null,
    drawPile: S.rng.shuffle(S.deck.slice()), hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, strength: 0, powers: {},
    log: kind === 'boss' ? 'The Kilnheart wakes. The whole tower holds its breath.'
      : kind === 'elite' ? 'Something big stirs in the ash…' : 'Ash shifts. Something is coming.',
  };
  if (hasRelic('cindercharm')) S.combat.block += 6;
  if (hasRelic('tongs')) S.combat.strength += 1;
  S.screen = 'combat';
  startTurn(true);
}

function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = S.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function startTurn(first = false) {
  const c = S.combat;
  if (!first) c.block = 0;
  c.energy = c.maxEnergy
    + (c.powers.furnace ? 1 : 0)
    + (first && hasRelic('brassbell') ? 1 : 0);
  if (c.powers.emberskin) c.block += c.powers.emberskin;
  drawCards(5 + (c.powers.kindledmind ? 1 : 0) + (first && hasRelic('mothlantern') ? 2 : 0));
  sfx.draw();
  show();
}

const aliveFoes = () => S.combat.foes.filter((f) => !f.dead);

function hurtFoe(foe, raw, pierce = false) {
  if (foe.dead) return;
  let dmg = raw;
  if (!pierce && foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = pierce ? 0 : Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  S.stats.dmgDealt += dealt;
  const i = S.combat.foes.indexOf(foe);
  float(`[data-foe="${i}"]`, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? '' : 'block');
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true;
    sfx.die();
    if (hasRelic('sootboots')) S.combat.energy += 1;
    S.combat.log = `${foe.name} crumbles into ash.`;
  }
}

const api = {
  damage: (foe, base) => {
    if (!foe) return;
    sfx.hit();
    hurtFoe(foe, base + S.combat.strength + (hasRelic('emberidol') ? 1 : 0));
  },
  block: (n) => { S.combat.block += n; sfx.block(); float('#hero', `🛡️ +${n}`, 'block'); },
  burn: (foe, n) => {
    if (!foe || foe.dead) return;
    foe.burn += n + (hasRelic('kilnbrick') ? 1 : 0);
    sfx.burn();
    float(`[data-foe="${S.combat.foes.indexOf(foe)}"]`, `🔥 Burn ${foe.burn}`, '', 46);
  },
  weak: (foe, n) => { if (foe && !foe.dead) foe.weak += n; },
  vuln: (foe, n) => { if (foe && !foe.dead) foe.vuln += n; },
  strength: (n) => { S.combat.strength += n; float('#hero', `💪 +${n}`, 'heal'); },
  draw: (n) => { drawCards(n); sfx.draw(); },
  energy: (n) => { S.combat.energy += n; float('.energy-orb', `+${n} ⚡`, 'heal'); },
  heal: (n) => { S.hp = Math.min(S.maxHp, S.hp + n); float('#hero', `+${n} ❤️`, 'heal'); },
  selfHarm: (n) => { S.hp -= n; float('#hero', `-${n}`, 'hurt'); },
  power: (id, value = 4) => { S.combat.powers[id] = Math.max(S.combat.powers[id] || 0, value); },
  allFoes: (fn) => { for (const f of aliveFoes()) fn(f); },
};

function playCard(inst, foeIdx = null) {
  const c = S.combat;
  if (c.busy) return;
  const v = cardView(inst);
  if (v.cost === null || v.cost > c.energy) return;
  if (TARGETED.has(inst.id) && foeIdx === null) {
    if (aliveFoes().length === 1) foeIdx = c.foes.indexOf(aliveFoes()[0]);
    else { c.selectedUid = inst.uid; c.log = `Choose a target for ${v.name}.`; sfx.click(); show(); return; }
  }
  c.selectedUid = null;
  c.energy -= v.cost;
  c.hand = c.hand.filter((h) => h.uid !== inst.uid);
  S.stats.cardsPlayed++;
  sfx.play();
  v.play(api, foeIdx !== null ? c.foes[foeIdx] : null);
  if (CARDS[inst.id].type === 'power' || EXHAUSTS.has(inst.id)) c.exhaustPile.push(inst);
  else c.discard.push(inst);
  if (S.hp <= 0) { loseRun(); return; }
  if (!aliveFoes().length) { winCombat(); return; }
  show();
  shakeFoes();
}
function shakeFoes() {
  document.querySelectorAll('.foe:not(.dying) .art').forEach((el) => {
    el.parentElement.classList.remove('hit');
    void el.offsetWidth;
    el.parentElement.classList.add('hit');
  });
}

async function endTurn() {
  const c = S.combat;
  if (c.busy) return;
  c.busy = true;
  c.selectedUid = null;
  for (const inst of c.hand) (EXHAUSTS.has(inst.id) ? c.exhaustPile : c.discard).push(inst);
  c.hand = [];
  show();
  await sleep(380);
  for (const foe of c.foes) {
    if (foe.dead) continue;
    if (foe.burn > 0) {
      foe.hp -= foe.burn;
      float(`[data-foe="${c.foes.indexOf(foe)}"]`, `🔥 -${foe.burn}`, 'hurt');
      foe.burn = Math.max(0, foe.burn - 1);
      sfx.burn();
      if (foe.hp <= 0) { foe.dead = true; sfx.die(); c.log = `${foe.name} burns away.`; show(); await sleep(420); continue; }
      show(); await sleep(360);
    }
    await foeActs(foe);
    if (S.hp <= 0) { loseRun(); return; }
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    foe.move = pickMove(foe);
    show();
    await sleep(300);
  }
  if (!aliveFoes().length) { winCombat(); return; }
  c.turn++;
  c.busy = false;
  c.log = 'Your move, keeper.';
  startTurn();
}

async function foeActs(foe) {
  const c = S.combat;
  const move = foe.move;
  foe.charged = false;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = Math.max(0, Math.floor((move.dmg + foe.str) * (foe.weak > 0 ? 0.75 : 1)));
      const blocked = Math.min(c.block, dmg);
      c.block -= blocked;
      const dealt = dmg - blocked;
      S.hp -= dealt;
      float('#hero', dealt > 0 ? `-${dealt}` : 'Blocked!', dealt > 0 ? 'hurt' : 'block', h * 30);
      sfx[dealt > 0 ? 'hurt' : 'block']();
      if (c.powers.aegis && dealt + blocked > 0) hurtFoe(foe, c.powers.aegis, true);
      show();
      document.getElementById('hero')?.classList.add('hit');
      await sleep(430);
      if (S.hp <= 0 || foe.dead) return;
    }
    c.log = `${foe.name} strikes!`;
  } else if (move.kind === 'defend') {
    foe.block += move.block;
    c.log = `${foe.name} crusts over with slag.`;
    sfx.block();
  } else if (move.kind === 'buff') {
    foe.str += move.str;
    c.log = `${foe.name} stokes itself hotter. +${move.str} Strength.`;
  } else if (move.kind === 'debuff') {
    for (let i = 0; i < move.ash; i++) c.discard.push(makeCard('ashchoke'));
    c.log = `${foe.name} fills your pack with choking ash.`;
  } else if (move.kind === 'charge') {
    foe.charged = true;
    c.log = `${foe.name} is charging a terrible blow…`;
    sfx.burn();
  }
  show();
}

function winCombat() {
  const c = S.combat;
  S.stats.fights++;
  if (hasRelic('feather')) S.hp = Math.min(S.maxHp, S.hp + 6);
  if (c.kind === 'boss') {
    S.screen = 'won'; sfx.win(); show(); return;
  }
  const gold = c.kind === 'elite' ? S.rng.int(32, 48) : S.rng.int(13, 26);
  S.gold += gold;
  const relic = c.kind === 'elite' ? randomRelic(S.rng, S.relics) : null;
  gainRelic(relic);
  S.reward = { cards: rewardChoices(S.rng, 3), gold, relic };
  S.screen = 'reward';
  sfx.gold();
  show();
}
function loseRun() {
  S.hp = Math.max(0, S.hp);
  S.screen = 'lost';
  sfx.lose();
  show();
}

// ---------- actions ----------
const actions = {
  begin: () => newRun((Math.random() * 2 ** 31) >>> 0),
  mute: () => { S.muted = toggleMute(); show(); },
  node: (d) => enterNode(d.key),
  backToMap: () => { S.screen = S.pickReturn === 'shop' ? 'shop' : 'map'; S.pickReturn = 'map'; show(); },
  card: (uid) => {
    const inst = S.combat.hand.find((h) => h.uid === uid);
    if (inst) playCard(inst);
  },
  foe: (d) => {
    const inst = S.combat.hand.find((h) => h.uid === S.combat.selectedUid);
    if (inst) playCard(inst, Number(d.i));
  },
  endTurn: () => endTurn(),
  pickReward: (id) => { S.deck.push(makeCard(id)); sfx.click(); S.screen = 'map'; show(); },
  skipReward: () => { S.screen = 'map'; show(); },
  restHeal: () => {
    S.hp = Math.min(S.maxHp, S.hp + Math.floor(S.maxHp * 0.3));
    S.screen = 'map'; show();
  },
  restSmith: () => { S.pickMode = 'upgrade'; S.pickReturn = 'map'; S.screen = 'deckpick'; show(); },
  deckPick: (uid) => {
    const inst = S.deck.find((c) => c.uid === uid);
    if (!inst) return;
    if (S.pickMode === 'upgrade') { inst.upgraded = true; S.screen = 'map'; }
    else { S.deck = S.deck.filter((c) => c.uid !== uid); S.screen = 'shop'; }
    sfx.gold(); show();
  },
  eventChoice: (d) => {
    const result = S.event.choices[Number(d.i)].apply();
    if (S.hp <= 0) { loseRun(); return; }
    if (result === null) { show(); return; } // a draft reward is already on screen
    S.event = {
      icon: '🕯️', title: 'The Omen Passes', text: result,
      choices: [{ icon: '⬆️', label: 'Climb on', detail: 'The tower waits for no one.', apply: () => null }],
    };
    // The single continue choice returns to the map instead of re-rolling.
    S.event.choices[0].apply = () => { S.screen = 'map'; return null; };
    show();
  },
  buyCard: (d) => {
    const i = Number(d.i);
    const id = S.shop.cards[i];
    const price = cardPrice(id);
    if (S.gold < price || S.shop.sold.has(i)) return;
    S.gold -= price;
    S.shop.sold.add(i);
    S.deck.push(makeCard(id));
    sfx.gold(); show();
  },
  buyRelic: () => {
    if (!S.shop.relic || S.gold < 150) return;
    S.gold -= 150;
    gainRelic(S.shop.relic);
    S.shop.relic = null;
    sfx.gold(); show();
  },
  buyHeal: () => {
    if (S.gold < 30) return;
    S.gold -= 30;
    S.hp = Math.min(S.maxHp, S.hp + 15);
    sfx.gold(); show();
  },
  buyRemove: () => {
    if (S.gold < 75) return;
    S.gold -= 75;
    S.pickMode = 'remove'; S.pickReturn = 'shop'; S.screen = 'deckpick'; show();
  },
};

document.addEventListener('keydown', (e) => {
  if (!S || S.screen !== 'combat') return;
  const c = S.combat;
  if (e.key === 'Escape') { c.selectedUid = null; show(); return; }
  if (e.key.toLowerCase() === 'e' || e.key === ' ') { e.preventDefault(); endTurn(); return; }
  if (e.key.toLowerCase() === 'm') { actions.mute(); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= 9) {
    if (c.selectedUid !== null) {
      const foe = c.foes[n - 1];
      if (foe && !foe.dead) actions.foe({ i: n - 1 });
    } else if (c.hand[n - 1]) playCard(c.hand[n - 1]);
  }
});

// ---------- drifting embers behind everything ----------
function embers(still = false) {
  const cv = document.getElementById('embers');
  const ctx = cv.getContext('2d');
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const parts = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2,
    s: 0.0006 + Math.random() * 0.0016, sway: Math.random() * Math.PI * 2,
  }));
  const draw = (t) => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      if (!still) { p.y -= p.s; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      const x = (p.x + Math.sin(t / 1600 + p.sway) * 0.008) * cv.width;
      ctx.beginPath();
      ctx.arc(x, p.y * cv.height, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,150,70,.55)';
      ctx.fill();
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

// ---------- screenshot staging (?shot=start|play|reward|end&seed=N) ----------
function stageShot(kind, seed) {
  document.body.classList.add('no-anim');
  newRun(seed);
  S.hp = 47; S.gold = 86; S.floor = 5;
  S.relics = ['cindercharm', 'kilnbrick'];
  S.deck.push(makeCard('sear'), makeCard('rake'), makeCard('bulwark', true), makeCard('temper'));
  if (kind === 'play') {
    // Mid-climb: a walked path, current hearth, glowing choices, boss above.
    const path = [];
    let key = [...S.map.nodes.values()].find((n) => n.row === 0);
    key = `0,${key.col}`;
    for (let r = 0; r < 4; r++) {
      path.push(key);
      key = S.map.nodes.get(key).next[0];
    }
    S.visited = new Set(path);
    S.posKey = path[path.length - 1];
    S.floor = 5;
    S.screen = 'map';
    show();
    return;
  }
  if (kind === 'reward') {
    S.reward = { cards: ['immolate', 'lash', 'kindledmind'], gold: 23, relic: null };
    S.screen = 'reward';
    show();
    return;
  }
  // Combat staging: start = a lively mid-fight, end = the Kilnheart.
  const boss = kind === 'end';
  startCombat(boss ? 'boss' : 'fight', boss ? ROWS : 4);
  const c = S.combat;
  if (boss) {
    S.hp = 31; S.floor = ROWS + 1; c.turn = 6;
    c.foes[0].hp = 96; c.foes[0].burn = 5; c.foes[0].vuln = 2;
    c.foes[0].move = ENEMIES.kilnheart.moves.find((m) => m.afterCharge);
    c.powers = { furnace: 4, emberskin: 4 };
    c.strength = 3; c.block = 11; c.energy = 3;
    c.hand = [makeCard('immolate'), makeCard('lash', true), makeCard('bulwark', true), makeCard('kindle'), makeCard('sear')];
    c.log = 'The Kilnheart rears back — that blow will land for 30. Block, or end it now.';
  } else {
    c.foes = [makeFoe('imp', 4, 'fight'), makeFoe('hound', 4, 'fight')];
    c.foes[0].hp = 21; c.foes[0].burn = 3;
    c.foes[0].move = ENEMIES.imp.moves[0];
    c.foes[1].hp = 34;
    c.foes[1].move = ENEMIES.hound.moves[0];
    c.turn = 3; c.block = 8; c.energy = 2;
    c.hand = [makeCard('sear'), makeCard('rake'), makeCard('guard'), makeCard('bellows'), makeCard('kindle')];
    c.selectedUid = c.hand[0].uid;
    c.log = 'The imp is burning. Sear it again, or rake the hound down first?';
  }
  c.drawPile = S.deck.slice(0, 7);
  c.discard = S.deck.slice(7, 11);
  show();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
embers(Boolean(shot));
if (shot) stageShot(shot, Number(params.get('seed') || 7));
else {
  S = { screen: 'title', hp: 60, maxHp: 60, gold: 40, deck: starterDeck(), relics: [], floor: 1, muted: false };
  show();
}
