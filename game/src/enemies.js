// Enemies of the ashen tower. Each has a move list; the intent shown above its
// head is the move it will make when you end your turn — plan around it.
const E = (id, name, hp, art, moves) => ({ id, name, hp, art, moves });

export const ENEMIES = {
  imp: E('imp', 'Cinder Imp', 30, 'imp', [
    { kind: 'attack', dmg: 7, w: 3 },
    { kind: 'attack', dmg: 4, hits: 2, w: 2 },
    { kind: 'buff', str: 2, w: 1 },
  ]),
  hound: E('hound', 'Ash Hound', 38, 'hound', [
    { kind: 'attack', dmg: 5, hits: 2, w: 3 },
    { kind: 'attack', dmg: 11, w: 2 },
    { kind: 'debuff', ash: 1, w: 1 },
  ]),
  moth: E('moth', 'Soot Moth', 26, 'moth', [
    { kind: 'debuff', ash: 1, w: 2 },
    { kind: 'attack', dmg: 6, w: 3 },
    { kind: 'defend', block: 8, w: 1 },
  ]),
  golem: E('golem', 'Slag Golem', 62, 'golem', [
    { kind: 'attack', dmg: 12, w: 3 },
    { kind: 'defend', block: 12, w: 2 },
    { kind: 'charge', w: 1 },
    { kind: 'attack', dmg: 20, w: 0, afterCharge: true },
  ]),
  warden: E('warden', 'Kiln Warden', 78, 'warden', [
    { kind: 'attack', dmg: 9, hits: 2, w: 2 },
    { kind: 'buff', str: 3, w: 1 },
    { kind: 'attack', dmg: 15, w: 3 },
    { kind: 'defend', block: 14, w: 1 },
  ]),
  twins: E('twins', 'Ember Twins', 44, 'twins', [
    { kind: 'attack', dmg: 6, hits: 3, w: 2 },
    { kind: 'attack', dmg: 13, w: 2 },
    { kind: 'debuff', ash: 2, w: 1 },
  ]),
  kilnheart: E('kilnheart', 'The Kilnheart', 165, 'boss', [
    { kind: 'attack', dmg: 13, hits: 2, w: 2 },
    { kind: 'debuff', ash: 2, w: 1 },
    { kind: 'buff', str: 3, w: 1 },
    { kind: 'charge', w: 1 },
    { kind: 'attack', dmg: 30, w: 0, afterCharge: true },
    { kind: 'defend', block: 18, w: 1 },
  ]),
};

// Encounter tables by depth: early floors are gentle, elites hit hard, the
// Kilnheart waits at the top.
export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['kilnheart'];
  if (kind === 'elite') return rng.pick([['warden'], ['golem', 'imp'], ['twins', 'moth']]);
  if (row <= 1) return rng.pick([['imp'], ['hound'], ['moth', 'imp']]);
  if (row <= 4) return rng.pick([['imp', 'hound'], ['moth', 'moth'], ['golem'], ['hound', 'imp']]);
  if (row <= 8) return rng.pick([['golem', 'moth'], ['twins'], ['warden'], ['hound', 'hound']]);
  return rng.pick([['warden', 'imp'], ['golem', 'hound'], ['twins', 'moth'], ['warden']]);
}

export function scaleHp(base, row) {
  return Math.round(base * (1 + Math.max(0, row - 2) * 0.045));
}

export function intentLabel(move, foe) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': {
      const each = Math.max(0, Math.floor((move.dmg + foe.str) * (foe.weak > 0 ? 0.75 : 1)));
      return `⚔️ ${each}${move.hits > 1 ? `×${move.hits}` : ''}`;
    }
    case 'defend': return `🛡️ ${move.block}`;
    case 'buff': return `💪 +${move.str} Str`;
    case 'debuff': return `🌑 Ash ×${move.ash}`;
    case 'charge': return '🔥 Charging…';
    default: return '?';
  }
}
export const intentClass = (move) =>
  move.kind === 'buff' ? 'buff' : move.kind === 'debuff' ? 'debuff' : move.kind === 'defend' ? 'defend' : '';
