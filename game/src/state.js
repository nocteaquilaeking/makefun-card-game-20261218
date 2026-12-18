// Match state: one duel inside a three-rival campaign.
import { buildDeck, RIVALS, WEATHERS } from './cards.js';
import { makeRng, shuffle } from './rng.js';

export function newCampaign(seed) {
  return {
    seed, rng: makeRng(seed), rivalIndex: 0, relics: [], score: 0,
    chains: 0, wins: 0, screen: 'title', match: null, draft: null,
    message: 'Light the lanterns.', log: [],
  };
}
export function hasRelic(campaign, id) { return campaign.relics.some((r) => r.id === id); }

export function startMatch(campaign) {
  const rival = RIVALS[campaign.rivalIndex];
  const deck = shuffle(campaign.rng, buildDeck());
  const rivalDeck = shuffle(campaign.rng, buildDeck());
  const maxLife = 30 + (hasRelic(campaign, 'heart') ? 6 : 0);
  campaign.match = {
    rival, turn: 1, phase: 'player',
    player: { life: maxLife, maxLife, shield: 0, lanterns: 3, hand: [], deck, discard: [] },
    foe: { life: rival.life, maxLife: rival.life, shield: 0, lanterns: 3, hand: [], deck: rivalDeck, discard: [] },
    played: [], foePlayed: [], lastSuit: null, chainArmed: false,
    weather: WEATHERS[0], telegraph: null, banner: '', anim: 0,
    particles: [], shake: 0, hintIndex: -1,
  };
  drawUpTo(campaign, campaign.match.player, handSize(campaign));
  drawUpTo(campaign, campaign.match.foe, 5);
  campaign.screen = 'play';
  campaign.message = `${rival.name} takes the far chair. ${rival.blurb}`;
  return campaign.match;
}
export function handSize(campaign) { return hasRelic(campaign, 'bell') ? 6 : 5; }
export function drawUpTo(campaign, side, size) {
  while (side.hand.length < size) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffle(campaign.rng, side.discard);
      side.discard = [];
    }
    side.hand.push(side.deck.pop());
  }
}
export function weatherForTurn(turn) {
  return WEATHERS[Math.floor((turn - 1) / 3) % WEATHERS.length];
}
