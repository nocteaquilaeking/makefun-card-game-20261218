// Rules: playing a card, chains, counters, weather, damage, turns, winning.
import { COUNTERS, RELICS, suitById } from './cards.js';
import { drawUpTo, handSize, hasRelic, weatherForTurn } from './state.js';
import { shuffle } from './rng.js';

export function cardBonuses(campaign, match, card, lastSuit) {
  const notes = [];
  let bonus = 0;
  if (match.weather.suit === card.suit && card.suit !== 'gilt') {
    bonus += 2 + (hasRelic(campaign, 'fan') ? 2 : 0);
    notes.push(match.weather.name);
  }
  if (lastSuit && COUNTERS[card.suit] === lastSuit) {
    bonus += 2 + (hasRelic(campaign, 'seal') ? 2 : 0);
    notes.push(`counters ${suitById(lastSuit).name}`);
  }
  const chain = lastSuit === card.suit && card.suit !== 'gilt';
  if (chain) { bonus += 2; notes.push('LANTERN CHAIN'); }
  return { bonus, chain, notes };
}
export function estimate(campaign, match, card, lastSuit) {
  const { bonus, chain } = cardBonuses(campaign, match, card, lastSuit);
  const hit = card.suit === 'gilt' ? card.ward : card.power + bonus;
  return hit + (chain ? 6 : 0) + card.draw * 2 + card.mend - card.cost;
}

function dealDamage(target, amount, pierce) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const blocked = Math.min(target.shield, left);
    target.shield -= blocked; left -= blocked;
  }
  target.life -= left;
  return left;
}

export function playCard(campaign, who, index) {
  const match = campaign.match;
  const side = who === 'player' ? match.player : match.foe;
  const other = who === 'player' ? match.foe : match.player;
  const card = side.hand[index];
  if (!card || card.cost > side.lanterns || match.phase === 'over') return null;
  side.hand.splice(index, 1);
  side.lanterns -= card.cost;
  side.discard.push(card);
  const lastSuit = who === 'player' ? match.lastSuit : match.foeLastSuit;
  const { bonus, chain, notes } = cardBonuses(campaign, match, card, lastSuit);
  let dealt = 0;
  if (card.suit === 'gilt') {
    const wardBonus = match.weather.suit === 'gilt' ? 3 : 0;
    side.shield += card.ward + wardBonus;
    if (card.mend) side.life = Math.min(side.maxLife, side.life + card.mend);
  } else {
    dealt = dealDamage(other, card.power + bonus, card.pierce);
  }
  if (card.draw) drawUpTo(campaign, side, side.hand.length + card.draw);
  if (who === 'player') {
    match.played.push(card);
    match.lastSuit = card.suit === 'gilt' ? null : card.suit;
    campaign.score += dealt;
    if (chain) {
      campaign.chains += 1;
      campaign.score += hasRelic(campaign, 'lens') ? 20 : 10;
    }
    match.banner = notes.length ? notes.join(' · ') : '';
    match.anim = 1;
    burst(match, card);
  } else {
    match.foePlayed.push(card);
    match.foeLastSuit = card.suit === 'gilt' ? null : card.suit;
  }
  checkEnd(campaign);
  return { card, dealt, chain, notes };
}

export function burst(match, card) {
  const suit = suitById(card.suit);
  for (let i = 0; i < 26; i++) {
    match.particles.push({
      x: 640 + (Math.random() - 0.5) * 220, y: 330 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 3,
      life: 1, color: suit.color, r: 2 + Math.random() * 4,
    });
  }
  match.shake = Math.min(8, 2 + card.power / 2);
}

export function endPlayerTurn(campaign) {
  const match = campaign.match;
  if (!match || match.phase !== 'player') return;
  match.phase = 'foe';
  match.played = [];
  match.lastSuit = null;
  match.hintIndex = -1;
}

export function beginPlayerTurn(campaign) {
  const match = campaign.match;
  match.turn += 1;
  match.weather = weatherForTurn(match.turn);
  match.phase = 'player';
  match.foePlayed = [];
  match.foeLastSuit = null;
  match.player.lanterns = Math.min(6, 3 + Math.floor(match.turn / 2) + (hasRelic(campaign, 'oil') ? 1 : 0));
  match.foe.lanterns = Math.min(6, 3 + Math.floor(match.turn / 2));
  drawUpTo(campaign, match.player, handSize(campaign));
  drawUpTo(campaign, match.foe, 5);
}

export function checkEnd(campaign) {
  const match = campaign.match;
  if (!match || match.phase === 'over') return false;
  if (match.foe.life <= 0) {
    match.phase = 'over';
    campaign.wins += 1;
    campaign.score += 25 + Math.max(0, match.player.life);
    if (campaign.rivalIndex >= 2) {
      campaign.screen = 'win';
      campaign.message = 'Every lantern in the court is yours.';
    } else {
      const pool = shuffle(campaign.rng, RELICS.filter((r) => !hasRelic(campaign, r.id)));
      campaign.draft = pool.slice(0, 3);
      campaign.screen = 'draft';
      campaign.message = `${match.rival.name} bows out. Choose a relic.`;
    }
    return true;
  }
  if (match.player.life <= 0) {
    match.phase = 'over';
    campaign.screen = 'loss';
    campaign.message = `${match.rival.name} snuffs your last lantern.`;
    return true;
  }
  return false;
}

export function chooseRelic(campaign, index) {
  const relic = campaign.draft && campaign.draft[index];
  if (!relic) return;
  campaign.relics.push(relic);
  campaign.draft = null;
  campaign.rivalIndex += 1;
}
