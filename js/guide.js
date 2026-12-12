// The Game Guide: a guided first solo game. One instruction at a time, read from the game state, so it moves on
// when the player does the thing, not when they press Next. Rounds 1 to 3 teach the core loop; after that it only
// speaks the first time something new turns up. No DOM here.
import * as G from './game.js';
import * as AI from './ai.js';

// Actions open in rounds 1 and 2 of a guided game, besides each god's own domain actions.
export const CORE = ['settle', 'spawn', 'fortify', 'attack', 'inspire'];
export const UNLOCK_ROUND = 3;
export const LOCKED = `Unlocks in round ${UNLOCK_ROUND} of the guided game.`;

export const startGuide = (g) => { g.guide = { seen: [] }; return g; };
export const guided = (g) => !!g?.guide;
export const locked = (g, type, domainAction) => guided(g) && g.round < UNLOCK_ROUND && !CORE.includes(type) && !domainAction;

// Where the AI planner would found a town for this god: a good first hex to point a new player at.
export function suggestHex(g, pid, type = 'settle') {
  const c = structuredClone(g);
  const had = G.ordersFor(c, pid).length;
  AI.planTurn(c, pid);
  return G.ordersFor(c, pid).slice(had).find((o) => o.type === type)?.hex ?? null;
}

// First-time tips: shown once each, in any round, until the player presses Got it.
const TIPS = [
  { id: 'clash', when: (g) => g.phase === 'execution' && g.clashes.length, text: 'Two gods aimed at the same hex: a clash. Roll off, or agree who wins.' },
  { id: 'cult', when: (g, me) => g.world.cells.some((c) => c.settlement?.god === me && c.settlement.cult), text: 'A cult took root in one of your towns. Answer it with an order there before it rises.' },
  { id: 'legend', when: (g) => g.legends.some((l) => l.alive), text: 'A legend walks the world. Legends fight evils, found towns and win Divine Power for their god.' },
  { id: 'state', when: (g) => g.states.length, text: 'A god founded a state: its towns are shaded and bordered. Found a state once you hold 2 or 3 towns.' },
];

// The step to show now, or null. me: the human god's id. selected: the selected hex, or null.
export function guideStep(g, me, selected = null) {
  if (!guided(g)) return null;
  if (g.stage === 'draft') return { id: 'draft', target: '.dpower', text: 'Each card is a domain, a part of the world you rule. The Ambition line is how you score extra. Keep 2.' };
  if (g.stage === 'swap') return { id: 'swap', text: 'You may trade a card with the discard pool. For a first game, keep yours and press Done.' };
  if (g.stage === 'sheet') return { id: 'sheet', fill: true, text: 'Name your god and your people, then pick 2 traits. Or let the Guide fill it in.' };
  if (g.stage === 'maps') return { id: 'maps', target: '.maps', text: 'Pick a world. More land means more room to grow.' };
  if (g.stage === 'end') return { id: 'end', target: '.menu', text: 'Your world is now a campaign setting. Open Save, export & new game to download it.' };
  const ph = g.phase, r = g.round;
  if (r === 1 && ph === 'diplomacy') return { id: 'dip', target: '[data-pact], [data-accept]', text: 'Propose a pact with one god. Gods in a pact don\'t attack each other. Then start planning.' };
  if (ph === 'planning' && r <= UNLOCK_ROUND) {
    const orders = G.ordersFor(g, me), b = G.budget(g, me), left = b.max - b.actions;
    if (r === 1 && !orders.length) {
      return selected === null ? { id: 'pick', suggest: true, text: 'Every god starts with no towns. Pick a hex for your first one, or let the Guide pick a good one.' }
        : { id: 'settle', target: '#order', text: 'Choose Found a settlement, give your town a name, and press Add order.' };
    }
    if (r === 1) return { id: 'rest', target: '[data-next]', text: left ? `You have ${left} action${left > 1 ? 's' : ''} left. Spawn a people on another hex, or press Submit orders.` : 'All your actions are spent. Press Submit orders.' };
    if (r === 2) return { id: 'fortify', target: '.ambitions', text: 'Fortify your town: rivals attack weak towns. Your Ambitions, here, fill as you act. Each step is +3 Divine Power.' };
    return { id: 'unlock', text: 'Every action is open now. Point at one, or open the Wiki, to read what it does.' };
  }
  if (r === 1 && ph === 'execution') return { id: 'exec', target: '[data-next]', text: 'Every god\'s orders happen at once. Press Resolve all orders.' };
  if (r === 1 && ph === 'results') return { id: 'results', target: '.scores', text: 'Press Show beside a line to find it on the map. Divine Power, in this table, is your score.' };
  if (r === 2 && ph === 'event') return { id: 'event', text: 'Each round opens with an event. Its hex is ringed in red on the map.' };
  const tip = TIPS.find((t) => !g.guide.seen.includes(t.id) && t.when(g, me));
  return tip ? { ...tip, tip: true } : null;
}
