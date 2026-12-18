// The four courts: told apart by colour AND shape, never by text alone.
// Counter wheel: Ember beats Verdant, Verdant beats Tide, Tide beats Ember.
// Gilt stands outside the wheel: shield, healing, and it breaks chains.
export const SUITS = [
  { id: 'ember', name: 'Ember', shape: 'triangle', color: '#ff5a3c', deep: '#7a1e10', verb: 'burns' },
  { id: 'tide', name: 'Tide', shape: 'wave', color: '#2fb7ff', deep: '#0b4a73', verb: 'drowns' },
  { id: 'verdant', name: 'Verdant', shape: 'leaf', color: '#43e08a', deep: '#14532d', verb: 'overgrows' },
  { id: 'gilt', name: 'Gilt', shape: 'diamond', color: '#ffd23c', deep: '#7a5a00', verb: 'wards' },
];
export const COUNTERS = { ember: 'verdant', verdant: 'tide', tide: 'ember' };
export function suitById(id) { return SUITS.find((s) => s.id === id); }

// 36 cards: nine per court. Names carry the court flavour; cost is lanterns.
const NAMES = {
  ember: ['Cinder Sprite', 'Ash Duelist', 'Forge Herald', 'Pyre Dancer', 'Coal Baron', 'Flame Juggler', 'Ember Queen', 'Kiln Golem', 'Sunfall Blade'],
  tide: ['Puddle Trickster', 'Foam Runner', 'Reef Singer', 'Current Sage', 'Harbour Witch', 'Wave Herald', 'Tide Duchess', 'Deep Leviathan', 'Moonpull'],
  verdant: ['Moss Page', 'Fern Fencer', 'Briar Archer', 'Grove Keeper', 'Thorn Duchess', 'Root Shaman', 'Canopy Knight', 'Elder Treant', 'Bloomfall'],
  gilt: ['Coin Page', 'Mirror Acolyte', 'Vault Keeper', 'Gilded Herald', 'Lantern Saint', 'Aegis Dancer', 'Crown Regent', 'Sun Vault', 'Eternal Lamp'],
};
export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) {
    NAMES[suit.id].forEach((name, i) => {
      const tier = i < 3 ? 0 : i < 6 ? 1 : 2;
      deck.push({
        suit: suit.id, name, cost: tier + 1,
        power: [3, 5, 8][tier] + (i % 3 === 2 ? 1 : 0),
        draw: suit.id === 'tide' && tier >= 1 ? 1 : 0,
        pierce: suit.id === 'verdant' && tier >= 1,
        ward: suit.id === 'gilt' ? [4, 7, 11][tier] : 0,
        mend: suit.id === 'gilt' && tier === 2 ? 4 : 0,
      });
    });
  }
  return deck;
}
export const RIVALS = [
  { name: 'Madame Cinder', court: 'ember', life: 26, skill: 0.35, blurb: 'Burns first, asks later.' },
  { name: 'The Tide Duchess', court: 'tide', life: 32, skill: 0.6, blurb: 'Reads your hand like weather.' },
  { name: 'The Eternal Lamp', court: 'gilt', life: 38, skill: 0.85, blurb: 'Every ward is a wall of light.' },
];
export const RELICS = [
  { id: 'oil', name: 'Brass Oil Can', text: '+1 lantern every turn' },
  { id: 'heart', name: 'Paper Heart', text: 'Heal 8, +6 max life' },
  { id: 'lens', name: 'Court Lens', text: 'Chains score double' },
  { id: 'fan', name: 'Storm Fan', text: 'Weather bonus +2 more' },
  { id: 'bell', name: 'Dawn Bell', text: 'Draw 6 cards a turn' },
  { id: 'seal', name: 'Counter Seal', text: 'Counter bonus +2 more' },
];
export const WEATHERS = [
  { suit: 'ember', name: 'Ember Gale', text: 'Ember cards +2' },
  { suit: 'tide', name: 'Moon Tide', text: 'Tide cards +2' },
  { suit: 'verdant', name: 'Bloom Rain', text: 'Verdant cards +2' },
  { suit: 'gilt', name: 'Gilt Hour', text: 'Gilt wards +3' },
];
