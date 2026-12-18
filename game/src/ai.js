// The rival: telegraphs its court, then plays readable, counterable cards.
import { COUNTERS, suitById } from './cards.js';
import { beginPlayerTurn, estimate, playCard } from './rules.js';

export function telegraph(campaign) {
  const match = campaign.match;
  const affordable = match.foe.hand.filter((c) => c.cost <= match.foe.lanterns + 2);
  if (!affordable.length) { match.telegraph = null; return; }
  const counts = {};
  for (const c of affordable) counts[c.suit] = (counts[c.suit] || 0) + 1;
  const suit = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  match.telegraph = suit;
  const counter = Object.keys(COUNTERS).find((k) => COUNTERS[k] === suit);
  campaign.message = counter
    ? `${match.rival.name} gathers ${suitById(suit).name} — ${suitById(counter).name} counters it.`
    : `${match.rival.name} raises a Gilt ward. Pierce it with Verdant.`;
}

export function rivalTurn(campaign) {
  const match = campaign.match;
  let guard = 0;
  while (match.phase === 'foe' && guard++ < 6) {
    const options = match.foe.hand
      .map((card, i) => ({ card, i, value: estimate(campaign, match, card, match.foeLastSuit) }))
      .filter((o) => o.card.cost <= match.foe.lanterns)
      .sort((a, b) => b.value - a.value);
    if (!options.length) break;
    const skill = match.rival.skill;
    const choice = campaign.rng() < skill ? options[0] : options[Math.min(options.length - 1, 1 + Math.floor(campaign.rng() * 2))];
    if (match.foe.life < 10 && match.foe.hand.some((c) => c.suit === 'gilt' && c.cost <= match.foe.lanterns)) {
      const gilt = match.foe.hand.findIndex((c) => c.suit === 'gilt' && c.cost <= match.foe.lanterns);
      playCard(campaign, 'foe', gilt);
    } else {
      playCard(campaign, 'foe', choice.i);
    }
    if (match.phase === 'over') return;
  }
  beginPlayerTurn(campaign);
  telegraph(campaign);
}

export function hint(campaign) {
  const match = campaign.match;
  let best = -1; let bestValue = -Infinity;
  match.player.hand.forEach((card, i) => {
    if (card.cost > match.player.lanterns) return;
    const value = estimate(campaign, match, card, match.lastSuit);
    if (value > bestValue) { bestValue = value; best = i; }
  });
  match.hintIndex = best;
  if (best >= 0) campaign.message = `Hint: ${match.player.hand[best].name} is your strongest play.`;
  return best;
}
