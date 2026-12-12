// Rendering: every screen is DOM built from state, so card text stays crisp
// at any size. Clicks are declared with data-act and bound to main.js actions.
import { CARDS, cardView, cardPrice } from './cards.js';
import { ART } from './art.js';
import { NODE_ICONS, NODE_NAMES, RELICS, ROWS } from './map.js';
import { intentLabel, intentClass } from './enemies.js';

const app = document.getElementById('app');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(inst, extra = '') {
  const v = cardView(inst);
  const cost = v.cost === null ? '—' : v.cost;
  return `<div class="card ${v.type} ${extra}" data-uid="${inst.uid}" title="${esc(v.name)}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(v.name)}</div>
    <div class="cart">${v.icon}</div>
    <div class="ctype">${v.type}</div>
    <div class="ctext">${v.text}</div>
    <div class="rarity">${v.rarity === 'starter' ? '' : v.rarity}</div>
  </div>`;
}

function topbar(S) {
  const relics = S.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  return `<div class="topbar">
    <span class="brand">Emberfall</span>
    <span class="stat">❤️ <b>${S.hp}/${S.maxHp}</b></span>
    <span class="stat">🪙 <b>${S.gold}</b></span>
    <span class="stat">🃏 Deck <b>${S.deck.length}</b></span>
    <span class="stat">🏯 Floor <b>${S.floor}</b>/${ROWS + 1}</span>
    <span class="spacer"></span>
    <div class="relics">${relics}</div>
    <button class="btn ghost" data-act="mute" style="padding:5px 13px">${S.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

function bind(actions) {
  app.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => actions[el.dataset.act]?.(el.dataset, el));
  });
}

export function renderTitle(S, actions) {
  app.innerHTML = `<div class="screen"><div class="center-col">
    <div class="title-name">Emberfall</div>
    <div class="title-sub">— the Ashen Climb —</div>
    <p class="title-lore">The tower burned a hundred years ago, and still it smoulders.
      You are the lantern-keeper. Climb its twelve floors, build a deck from the cinders,
      and put out the Kilnheart at the top — or join the ash.</p>
    <button class="btn" data-act="begin" style="font-size:23px;padding:14px 42px">🔥 Begin the Climb</button>
    <div class="howto">
      <div><b>⚔️ Fight</b>Play cards with Energy. Enemies telegraph their intent — block the big hits, burn the rest.</div>
      <div><b>🗺️ Choose</b>Every floor forks: elites and caches, hearths and omens. Every road ends at the Kilnheart.</div>
      <div><b>🃏 Build</b>Draft a card after each fight, upgrade at hearths, collect relics. Keys <kbd>1</kbd>–<kbd>9</kbd> play, <kbd>E</kbd> ends turn.</div>
    </div>
  </div></div>`;
  bind(actions);
}

const nodeXY = (node) => ({ x: (node.col + 0.5) * 20, y: 95 - node.row * (86 / ROWS) });

export function renderMap(S, actions) {
  const open = new Set(S.posKey === null
    ? [...S.map.nodes.values()].filter((n) => n.row === 0).map((n) => `0,${n.col}`)
    : S.map.nodes.get(S.posKey).next);
  let lines = '';
  for (const node of S.map.nodes.values()) {
    const a = nodeXY(node);
    for (const nk of node.next) {
      const b = nodeXY(S.map.nodes.get(nk));
      const hot = S.posKey === `${node.row},${node.col}` && open.has(nk);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#ff8a3c' : '#5c4630'}" stroke-width="${hot ? 3.4 : 2}" stroke-dasharray="1.6 1.4" vector-effect="non-scaling-stroke"/>`;
    }
  }
  const nodes = [...S.map.nodes.values()].map((node) => {
    const k = `${node.row},${node.col}`;
    const { x, y } = nodeXY(node);
    const cls = ['node', node.type === 'boss' ? 'boss' : '',
      S.visited.has(k) ? 'done' : '', S.posKey === k ? 'current' : '',
      open.has(k) ? 'open' : ''].join(' ');
    return `<div class="${cls}" style="left:${x}%;top:${y}%" ${open.has(k) ? `data-act="node" data-key="${k}"` : ''}
      title="${NODE_NAMES[node.type]}">${NODE_ICONS[node.type]}<span class="nlab">${NODE_NAMES[node.type]}</span></div>`;
  }).join('');
  const deckList = S.deck.map((c) => cardView(c).name).sort()
    .reduce((acc, n) => { acc[n] = (acc[n] || 0) + 1; return acc; }, {});
  app.innerHTML = `<div class="screen">${topbar(S)}
    <div class="map-wrap">
      <div class="map-side">
        <h3>The Ashen Tower</h3>
        <p>Choose your next room. Glowing rooms are within reach; the Kilnheart waits at the top.</p>
        <p style="margin-top:8px">⚔️ Fight &nbsp; 💀 Elite<br>🔥 Hearth &nbsp; ❓ Omen<br>🎁 Cache &nbsp; 🪙 Peddler</p>
        <div class="decklist"><b style="color:#e8dcc2">Your deck (${S.deck.length})</b><br>${
          Object.entries(deckList).map(([n, c]) => `${c}× ${esc(n)}`).join('<br>')}</div>
      </div>
      <div class="map-board">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}
      </div>
    </div></div>`;
  bind(actions);
}

function foeHtml(foe, i, targeting) {
  const pct = Math.max(0, (foe.hp / foe.maxHp) * 100);
  const chips = [
    foe.block > 0 ? `<span class="chip block">🛡️ ${foe.block}</span>` : '',
    foe.burn > 0 ? `<span class="chip burn">🔥 Burn ${foe.burn}</span>` : '',
    foe.weak > 0 ? `<span class="chip weak">💧 Weak ${foe.weak}</span>` : '',
    foe.vuln > 0 ? `<span class="chip vuln">💥 Vuln ${foe.vuln}</span>` : '',
    foe.str > 0 ? `<span class="chip str">💪 Str ${foe.str}</span>` : '',
  ].join('');
  return `<div class="foe ${foe.id === 'kilnheart' ? 'boss' : ''} ${targeting && !foe.dead ? 'targetable' : ''} ${foe.dead ? 'dying' : ''}"
      data-foe="${i}" ${targeting && !foe.dead ? `data-act="foe" data-i="${i}"` : ''}>
    <div><span class="intent ${intentClass(foe.move)}">${intentLabel(foe.move, foe)}</span></div>
    <div class="art">${ART[foe.art]}</div>
    <div class="fname">${esc(foe.name)}</div>
    <div class="hpbar"><div class="fill" style="width:${pct}%"></div>
      <div class="hptext">${Math.max(0, foe.hp)} / ${foe.maxHp}</div></div>
    <div class="chips">${chips}</div>
  </div>`;
}

export function renderCombat(S, actions) {
  const c = S.combat;
  const targeting = c.selectedUid !== null;
  const heroChips = [
    c.block > 0 ? `<span class="chip block">🛡️ Block ${c.block}</span>` : '',
    c.strength > 0 ? `<span class="chip str">💪 Str ${c.strength}</span>` : '',
    ...Object.entries(c.powers).map(([id]) =>
      `<span class="chip power">${CARDS[id].icon} ${esc(CARDS[id].name)}</span>`),
  ].join('');
  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((inst, i) => {
    const v = cardView(inst);
    const playable = v.cost !== null && v.cost <= c.energy && !c.busy;
    const rot = (i - mid) * 3.2, lift = Math.abs(i - mid) * 5;
    const sel = c.selectedUid === inst.uid ? 'selected' : '';
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px)" data-slot="${i}">
      ${cardHtml(inst, `${playable ? '' : 'unplayable'} ${sel}`)}</div>`;
  }).join('');
  app.innerHTML = `<div class="screen">${topbar(S)}
    <div class="arena">
      <div class="floor-label">Floor ${S.floor} · Turn ${c.turn}${c.kind === 'elite' ? ' · Elite' : c.kind === 'boss' ? ' · The Kilnheart' : ''}</div>
      ${targeting ? '<div class="target-hint">🎯 Choose a target — Esc to cancel</div>' : ''}
      <div class="hero" id="hero">
        <div class="art">${ART.hero}</div>
        <div class="fname">Lantern-Keeper</div>
        <div class="hpbar"><div class="fill" style="width:${Math.max(0, (S.hp / S.maxHp) * 100)}%"></div>
          <div class="hptext">${Math.max(0, S.hp)} / ${S.maxHp}</div></div>
        <div class="chips">${heroChips}</div>
      </div>
      <div class="foes">${c.foes.map((f, i) => foeHtml(f, i, targeting)).join('')}</div>
      <div class="combat-log">${esc(c.log)}</div>
      <div class="hand-zone">
        <div class="energy-orb"><div><div class="n">${c.energy}/${c.maxEnergy}</div><div class="lab">Energy</div></div></div>
        <div class="pile draw"><div class="n">${c.drawPile.length}</div><div class="lab">Draw</div></div>
        <div class="hand">${hand}</div>
        <div class="pile discard"><div class="n">${c.discard.length}</div><div class="lab">Discard</div></div>
        <div class="pile exhaust"><div class="n">${c.exhaustPile.length}</div><div class="lab">Exhaust</div></div>
        <button class="btn end-turn" data-act="endTurn" ${c.busy ? 'disabled' : ''}>End Turn ⏭️</button>
      </div>
    </div></div>`;
  app.querySelectorAll('.hand .card').forEach((el) => {
    el.addEventListener('click', () => actions.card(Number(el.dataset.uid)));
  });
  bind(actions);
}

export function renderReward(S, actions) {
  const r = S.reward;
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col">
    <div class="panel-title">Victory!</div>
    <div class="panel-sub">The ash settles. You pocket 🪙 ${r.gold} gold${r.relic ? ` and claim the ${RELICS[r.relic].icon} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}.<br>Draft a card for your deck, or travel light.</div>
    <div class="reward-row">${r.cards.map((id) => cardHtml({ uid: -1, id, upgraded: false })).join('')}</div>
    <button class="btn ghost" data-act="skipReward">Skip — keep the deck lean</button>
  </div></div>`;
  app.querySelectorAll('.reward-row .card').forEach((el, i) => {
    el.addEventListener('click', () => actions.pickReward(r.cards[i]));
  });
  bind(actions);
}

export function renderRest(S, actions) {
  const heal = Math.floor(S.maxHp * 0.3);
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col">
    <div class="panel-title">🔥 The Hearth</div>
    <div class="panel-sub">A sheltered flame, a moment to breathe before the next floor.</div>
    <div class="choices">
      <div class="choice" data-act="restHeal"><div class="ic">🍵</div><h4>Rest</h4>
        <p>Warm your hands and heal <b>${heal} HP</b> (30% of max).</p></div>
      <div class="choice" data-act="restSmith"><div class="ic">🔨</div><h4>Forge</h4>
        <p>Hold a card in the flame: <b>upgrade</b> it for the rest of the run.</p></div>
    </div>
  </div></div>`;
  bind(actions);
}

export function renderDeckPick(S, actions, title, sub, filter) {
  const cards = S.deck.filter(filter);
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col" style="justify-content:flex-start;padding-top:26px">
    <div class="panel-title" style="font-size:34px">${title}</div>
    <div class="panel-sub">${sub}</div>
    <div class="deck-grid">${cards.map((inst) => cardHtml(inst)).join('') || '<p>Nothing here.</p>'}</div>
    <button class="btn ghost" data-act="backToMap">← Back</button>
  </div></div>`;
  app.querySelectorAll('.deck-grid .card').forEach((el) => {
    el.addEventListener('click', () => actions.deckPick(Number(el.dataset.uid)));
  });
  bind(actions);
}

export function renderEvent(S, actions) {
  const ev = S.event;
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col">
    <div style="font-size:64px">${ev.icon}</div>
    <div class="panel-title" style="font-size:36px">${esc(ev.title)}</div>
    <p class="title-lore">${esc(ev.text)}</p>
    <div class="choices">${ev.choices.map((ch, i) => `
      <div class="choice" data-act="eventChoice" data-i="${i}"><div class="ic">${ch.icon}</div>
        <h4>${esc(ch.label)}</h4><p>${esc(ch.detail)}</p></div>`).join('')}
    </div>
  </div></div>`;
  bind(actions);
}

export function renderShop(S, actions) {
  const shop = S.shop;
  const items = shop.cards.map((id, i) => {
    const price = cardPrice(id);
    return `<div style="text-align:center">${cardHtml({ uid: -1, id, upgraded: false })}
      <button class="btn" data-act="buyCard" data-i="${i}" ${S.gold < price || shop.sold.has(i) ? 'disabled' : ''}
        style="margin-top:10px">${shop.sold.has(i) ? 'Sold' : `🪙 ${price}`}</button></div>`;
  }).join('');
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col" style="gap:12px">
    <div class="panel-title" style="font-size:36px">🪙 The Ash Peddler</div>
    <div class="panel-sub">“Cinders for coin, keeper. Everything must burn.” You carry 🪙 ${S.gold}.</div>
    <div class="reward-row" style="gap:22px">${items}</div>
    <div class="choices">
      <div class="choice ${S.gold < 150 || !shop.relic ? 'disabled' : ''}" data-act="buyRelic">
        <div class="ic">${shop.relic ? RELICS[shop.relic].icon : '🚫'}</div>
        <h4>${shop.relic ? esc(RELICS[shop.relic].name) : 'No relic'}</h4>
        <p>${shop.relic ? `${esc(RELICS[shop.relic].text)}<br><b>🪙 150</b>` : 'Sold out.'}</p></div>
      <div class="choice ${S.gold < 30 ? 'disabled' : ''}" data-act="buyHeal">
        <div class="ic">🍵</div><h4>Hot Broth</h4><p>Heal <b>15 HP</b>.<br><b>🪙 30</b></p></div>
      <div class="choice ${S.gold < 75 ? 'disabled' : ''}" data-act="buyRemove">
        <div class="ic">✂️</div><h4>Forget a Card</h4><p>Remove one card from your deck.<br><b>🪙 75</b></p></div>
    </div>
    <button class="btn" data-act="backToMap">Leave the peddler →</button>
  </div></div>`;
  bind(actions);
}

export function renderTreasure(S, actions) {
  const r = S.treasure;
  app.innerHTML = `<div class="screen">${topbar(S)}<div class="center-col">
    <div style="font-size:72px">🎁</div>
    <div class="panel-title" style="font-size:38px">A Keeper's Cache</div>
    <p class="title-lore">Someone climbed before you, and left this behind a loose brick:
      🪙 ${r.gold} gold${r.relic ? ` and the ${RELICS[r.relic].icon} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}.</p>
    <button class="btn" data-act="backToMap">Take it and climb on →</button>
  </div></div>`;
  bind(actions);
}

export function renderEnd(S, actions, won) {
  const st = S.stats;
  app.innerHTML = `<div class="screen"><div class="center-col">
    <div style="font-size:76px">${won ? '🏮' : '🌑'}</div>
    <div class="panel-title" style="font-size:52px">${won ? 'The Kilnheart is Cold' : 'The Ash Claims You'}</div>
    <p class="title-lore">${won
      ? 'The great heart cracks, sighs, and goes dark. Dawn finds the tower quiet for the first time in a hundred years — and your lantern still lit.'
      : `Your lantern gutters out on floor ${S.floor}. The tower keeps your deck, keeper. It keeps everyone's.`}</p>
    <div class="stats-row">
      <span><b>${S.floor}</b>Floor reached</span>
      <span><b>${st.fights}</b>Fights won</span>
      <span><b>${st.cardsPlayed}</b>Cards played</span>
      <span><b>${S.deck.length}</b>Cards in deck</span>
      <span><b>${S.relics.length}</b>Relics</span>
    </div>
    <button class="btn" data-act="begin" style="font-size:21px;padding:13px 38px">🔥 Climb Again</button>
  </div></div>`;
  bind(actions);
}

export function floater(x, y, text, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
export function centerOf(selector) {
  const el = app.querySelector(selector);
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 3 };
}
