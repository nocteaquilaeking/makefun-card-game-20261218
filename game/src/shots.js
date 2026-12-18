// Deterministic screenshot scenes: ?shot=title|play|draft|win|loss&seed=N
import { startMatch } from './state.js';
import { playCard } from './rules.js';
import { telegraph } from './ai.js';

export function applyShot(campaign, shot) {
  if (!shot || shot === 'title') { campaign.screen = 'title'; return; }
  startMatch(campaign);
  const match = campaign.match;
  if (shot === 'play') {
    match.turn = 4;
    match.weather = { suit: 'ember', name: 'Ember Gale', text: 'Ember cards +2' };
    match.player.life = 21; match.player.shield = 7; match.player.lanterns = 4;
    match.foe.life = 14; match.foe.shield = 0;
    campaign.score = 46; campaign.chains = 2;
    // Stage a readable table: one Ember card already played, chain armed.
    const ember = match.player.hand.findIndex((c) => c.suit === 'ember');
    if (ember >= 0) playCard(campaign, 'player', ember);
    match.banner = 'Ember Gale · LANTERN CHAIN next Ember';
    telegraph(campaign);
    campaign.message = 'Madame Cinder gathers Ember — Tide counters it. Chain another Ember for +10.';
    return;
  }
  if (shot === 'draft') {
    campaign.rivalIndex = 0; campaign.wins = 1; campaign.score = 88; campaign.chains = 3;
    campaign.draft = [
      { id: 'oil', name: 'Brass Oil Can', text: '+1 lantern every turn' },
      { id: 'lens', name: 'Court Lens', text: 'Chains score double' },
      { id: 'seal', name: 'Counter Seal', text: 'Counter bonus +2 more' },
    ];
    campaign.screen = 'draft';
    return;
  }
  if (shot === 'win') {
    campaign.rivalIndex = 2; campaign.wins = 3; campaign.score = 214; campaign.chains = 7;
    campaign.relics = [
      { id: 'oil', name: 'Brass Oil Can', text: '+1 lantern every turn' },
      { id: 'lens', name: 'Court Lens', text: 'Chains score double' },
    ];
    match.foe.life = 0; match.player.life = 17;
    campaign.screen = 'win';
    campaign.message = 'Every lantern in the court is yours.';
    return;
  }
  if (shot === 'loss') {
    campaign.wins = 1; campaign.score = 74; campaign.chains = 2;
    match.player.life = 0; match.foe.life = 9;
    campaign.screen = 'loss';
    campaign.message = 'Madame Cinder snuffs your last lantern.';
  }
}
