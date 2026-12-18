// Canvas rendering: a velvet court table, lantern light, readable cards.
import { RIVALS, SUITS, suitById } from './cards.js';

export const W = 1280;
export const H = 720;
export const layout = { hand: [], foeHand: [], endTurn: null, draft: [], start: null };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, value, x, y, size, color, align = 'center', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
export function drawShape(ctx, shape, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s / 7);
  ctx.beginPath();
  if (shape === 'triangle') {
    ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s * 0.8); ctx.lineTo(x - s, y + s * 0.8); ctx.closePath(); ctx.fill();
  } else if (shape === 'diamond') {
    ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.75, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.75, y); ctx.closePath(); ctx.fill();
  } else if (shape === 'wave') {
    ctx.moveTo(x - s, y);
    ctx.bezierCurveTo(x - s / 2, y - s, x, y + s, x + s / 2, y);
    ctx.bezierCurveTo(x + s * 0.75, y - s / 2, x + s, y - s / 3, x + s, y);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s, y + s * 0.55);
    ctx.bezierCurveTo(x - s / 2, y - s * 0.45, x, y + s * 1.4, x + s, y + s * 0.55); ctx.stroke();
  } else {
    ctx.moveTo(x, y + s);
    ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.4, y - s * 1.2, x + s * 0.7, y - s);
    ctx.bezierCurveTo(x + s * 0.8, y + s * 0.2, x + s * 0.3, y + s * 0.8, x, y + s);
    ctx.fill();
  }
}

function table(ctx, t) {
  const g = ctx.createRadialGradient(640, 340, 80, 640, 360, 820);
  g.addColorStop(0, '#4a1459'); g.addColorStop(0.55, '#2a0a3d'); g.addColorStop(1, '#12081f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,210,60,0.35)'; ctx.lineWidth = 3;
  rr(ctx, 26, 22, W - 52, H - 44, 34); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; rr(ctx, 44, 40, W - 88, H - 80, 26); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 137;
    const sway = Math.sin(t / 900 + i * 1.7) * 7;
    const y = 58 + (i % 2) * 16;
    const glow = ctx.createRadialGradient(x + sway, y + 18, 2, x + sway, y + 18, 54);
    glow.addColorStop(0, 'rgba(255,190,70,0.55)'); glow.addColorStop(1, 'rgba(255,190,70,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + sway, y + 18, 54, 0, 7); ctx.fill();
    ctx.fillStyle = ['#ff5a3c', '#ffd23c', '#2fb7ff', '#43e08a'][i % 4];
    rr(ctx, x + sway - 11, y, 22, 34, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,200,0.95)';
    ctx.beginPath(); ctx.arc(x + sway, y + 17, 5, 0, 7); ctx.fill();
  }
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitById(card.suit);
  ctx.save();
  if (opts.lift) y -= opts.lift;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#fff8e7'); g.addColorStop(1, '#e8d7b8');
  ctx.fillStyle = opts.dim ? '#9b8f7a' : g;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.hint ? '#ffffff' : suit.color;
  ctx.lineWidth = opts.hint ? 5 : 3;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = suit.deep; rr(ctx, x, y, w, h * 0.24, 14); ctx.fill();
  ctx.fillRect(x, y + h * 0.16, w, h * 0.08);
  drawShape(ctx, suit.shape, x + w / 2, y + h * 0.42, w * 0.17, suit.color);
  text(ctx, String(card.cost), x + 17, y + 18, 22, '#ffd23c');
  text(ctx, '◆'.repeat(card.cost), x + w - 24, y + 18, 13, '#ffd23c');
  text(ctx, suit.name.toUpperCase(), x + w / 2, y + h * 0.62, Math.max(12, w * 0.1), suit.deep);
  const words = card.name.split(' ');
  const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words.at(-1)] : [card.name];
  lines.forEach((line, i) => text(ctx, line, x + w / 2, y + h * (0.72 + i * 0.09), Math.max(12, w * 0.105), '#2a1a12'));
  const big = card.suit === 'gilt' ? `WARD ${card.ward}` : `HIT ${card.power}`;
  text(ctx, big, x + w / 2, y + h * 0.93, Math.max(14, w * 0.13), suit.deep);
  if (card.draw) text(ctx, 'DRAW 1', x + w / 2, y + h * 0.285, 12, '#0b4a73');
  if (card.pierce) text(ctx, 'PIERCE', x + w / 2, y + h * 0.285, 12, '#14532d');
  if (card.mend) text(ctx, 'MEND 4', x + w / 2, y + h * 0.285, 12, '#7a5a00');
  ctx.restore();
}
function cardBack(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  ctx.fillStyle = color; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 2; rr(ctx, x + 7, y + 7, w - 14, h - 14, 9); ctx.stroke();
  text(ctx, '✦', x + w / 2, y + h / 2, 34, '#ffd23c');
  ctx.restore();
}
function lifeBar(ctx, x, y, w, life, max, shield, label) {
  text(ctx, label, x, y - 16, 17, '#fff3d6', 'left');
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x, y, w, 18, 9); ctx.fill();
  const frac = Math.max(0, Math.min(1, life / max));
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#ff5a3c'); g.addColorStop(1, '#ffd23c');
  ctx.fillStyle = g; if (frac > 0) { rr(ctx, x, y, Math.max(18, w * frac), 18, 9); ctx.fill(); }
  text(ctx, `${Math.max(0, life)} / ${max}${shield ? `   🛡 ${shield}` : ''}`, x + w / 2, y + 9, 15, '#1c0b26');
}
function campaignStrip(ctx, campaign, x, y) {
  RIVALS.forEach((rival, i) => {
    const cx = x + i * 132;
    const done = i < campaign.rivalIndex || campaign.screen === 'win';
    const now = i === campaign.rivalIndex && campaign.screen !== 'win';
    ctx.fillStyle = done ? '#43e08a' : now ? '#ffd23c' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(cx, y, 17, 0, 7); ctx.fill();
    text(ctx, done ? '✓' : String(i + 1), cx, y + 1, 17, '#1c0b26');
    text(ctx, rival.name.replace('The ', ''), cx, y + 34, 13, now ? '#fff3d6' : 'rgba(255,243,214,0.65)');
  });
}

export function render(ctx, campaign, t, hover) {
  layout.hand = []; layout.foeHand = []; layout.draft = [];
  table(ctx, t);
  const match = campaign.match;
  if (campaign.screen === 'title' || !match) return renderTitle(ctx, campaign, t);
  const shakeX = match.shake > 0.2 ? (Math.random() - 0.5) * match.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  // Header: campaign, weather, score.
  text(ctx, 'VELVET LANTERNS', 70, 118, 25, '#ffd23c', 'left');
  text(ctx, `36 cards · 4 courts · 3 rivals · score ${campaign.score} · chains ${campaign.chains}`, 70, 146, 16, '#fff3d6', 'left', '400');
  campaignStrip(ctx, campaign, 905, 112);
  const weather = match.weather;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, 500, 92, 280, 44, 22); ctx.fill();
  drawShape(ctx, suitById(weather.suit).shape, 532, 114, 12, suitById(weather.suit).color);
  text(ctx, `${weather.name}: ${weather.text}`, 656, 114, 17, '#fff3d6');
  // Rival row.
  lifeBar(ctx, 70, 196, 330, match.foe.life, match.foe.maxLife, match.foe.shield,
    `${match.rival.name} · rival ${campaign.rivalIndex + 1} of 3`);
  match.foe.hand.forEach((card, i) => {
    const x = 470 + i * 74;
    cardBack(ctx, x, 158, 64, 92, suitById(match.rival.court).deep);
    layout.foeHand.push({ x, y: 158, w: 64, h: 92 });
  });
  text(ctx, `deck ${match.foe.deck.length}`, 900, 205, 15, 'rgba(255,243,214,0.75)', 'left', '400');
  if (match.telegraph) {
    const s = suitById(match.telegraph);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, 1010, 168, 200, 40, 20); ctx.fill();
    drawShape(ctx, s.shape, 1036, 188, 11, s.color);
    text(ctx, `gathers ${s.name}`, 1122, 188, 16, '#fff3d6');
  }
  // Played cards in the middle.
  match.foePlayed.forEach((card, i) => drawCard(ctx, card, 500 + i * 120, 262, 104, 146));
  match.played.forEach((card, i) => drawCard(ctx, card, 500 + i * 120, 262 + (match.foePlayed.length ? 0 : 0), 104, 146));
  if (!match.played.length && !match.foePlayed.length) {
    ctx.strokeStyle = 'rgba(255,210,60,0.4)'; ctx.setLineDash([8, 8]);
    rr(ctx, 548, 272, 184, 126, 16); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'the table', 640, 335, 18, 'rgba(255,243,214,0.6)', 'center', '400');
  }
  if (match.banner) text(ctx, match.banner, 640, 248, 22, '#ffd23c');
  text(ctx, campaign.message, 640, 428, 19, '#fff3d6', 'center', '400');
  // Player row.
  lifeBar(ctx, 70, 486, 330, match.player.life, match.player.maxLife, match.player.shield, 'You, keeper of the court');
  text(ctx, `lanterns ${'◆'.repeat(match.player.lanterns)}${'◇'.repeat(Math.max(0, 6 - match.player.lanterns))}`, 70, 532, 19, '#ffd23c', 'left');
  text(ctx, `turn ${match.turn} · deck ${match.player.deck.length} · discard ${match.player.discard.length}`, 70, 560, 15, 'rgba(255,243,214,0.75)', 'left', '400');
  if (campaign.relics.length) {
    text(ctx, `relics: ${campaign.relics.map((r) => r.name).join(' · ')}`, 70, 588, 14, '#43e08a', 'left', '400');
  }
  const hand = match.player.hand;
  const cw = 132; const ch = 186;
  const total = hand.length * (cw + 12) - 12;
  hand.forEach((card, i) => {
    const x = 640 - total / 2 + i * (cw + 12) + 90;
    const y = 492;
    const affordable = card.cost <= match.player.lanterns && match.phase === 'player';
    drawCard(ctx, card, x, y, cw, ch, {
      dim: !affordable, hint: match.hintIndex === i,
      lift: hover === i && affordable ? 16 : 0,
    });
    text(ctx, String(i + 1), x + cw / 2, y + ch + 16, 15, 'rgba(255,243,214,0.8)');
    layout.hand.push({ x, y: y - 16, w: cw, h: ch + 16 });
  });
  // End turn button + counter wheel reminder.
  layout.endTurn = { x: 1086, y: 492, w: 140, h: 62 };
  ctx.fillStyle = match.phase === 'player' ? '#ffd23c' : 'rgba(255,255,255,0.2)';
  rr(ctx, 1086, 492, 140, 62, 16); ctx.fill();
  text(ctx, 'END TURN', 1156, 516, 19, '#1c0b26');
  text(ctx, 'Space', 1156, 540, 13, '#5a4300', 'center', '400');
  text(ctx, 'H = hint · R = restart', 1156, 580, 13, 'rgba(255,243,214,0.7)', 'center', '400');
  SUITS.slice(0, 3).forEach((s, i) => drawShape(ctx, s.shape, 1100 + i * 52, 622, 13, s.color));
  text(ctx, 'Ember > Verdant > Tide > Ember', 1156, 652, 12.5, 'rgba(255,243,214,0.75)', 'center', '400');
  // Particles.
  for (const p of match.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (campaign.screen === 'draft') renderDraft(ctx, campaign);
  if (campaign.screen === 'win') renderEnd(ctx, campaign, true);
  if (campaign.screen === 'loss') renderEnd(ctx, campaign, false);
}

function renderTitle(ctx, campaign, t) {
  text(ctx, 'VELVET LANTERNS', 640, 150, 76, '#ffd23c');
  text(ctx, 'a rival-court card duel — 36 cards · 4 courts · 3 rivals · 6 relics', 640, 202, 22, '#fff3d6', 'center', '400');
  SUITS.forEach((s, i) => {
    const x = 340 + i * 200;
    const bob = Math.sin(t / 600 + i) * 6;
    drawShape(ctx, s.shape, x, 282 + bob, 34, s.color);
    text(ctx, s.name, x, 338, 22, s.color);
    text(ctx, s.id === 'gilt' ? 'ward + mend' : s.id === 'tide' ? 'hit + draw' : s.id === 'verdant' ? 'hit, pierces' : 'heavy hit', x, 366, 15, '#fff3d6', 'center', '400');
  });
  text(ctx, 'Counter wheel: Ember > Verdant > Tide > Ember (+2) · same court twice = LANTERN CHAIN (+2, +10 score)', 640, 424, 19, '#fff3d6', 'center', '400');
  text(ctx, 'Weather turns every 3 turns. Your rival telegraphs its court — read it and counter it.', 640, 456, 19, '#fff3d6', 'center', '400');
  text(ctx, 'Click a card or press 1–7 · Space ends turn · H hint · beat all 3 rivals to take the court', 640, 488, 17, 'rgba(255,243,214,0.8)', 'center', '400');
  layout.start = { x: 490, y: 528, w: 300, h: 70 };
  ctx.fillStyle = '#ffd23c'; rr(ctx, 490, 528, 300, 70, 18); ctx.fill();
  text(ctx, 'LIGHT THE LANTERNS', 640, 564, 24, '#1c0b26');
  campaignStrip(ctx, campaign, 508, 638);
}
function renderDraft(ctx, campaign) {
  ctx.fillStyle = 'rgba(10,4,20,0.78)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'THE RIVAL BOWS OUT', 640, 150, 48, '#43e08a');
  text(ctx, `score ${campaign.score} · choose one relic for the next duel`, 640, 198, 20, '#fff3d6', 'center', '400');
  (campaign.draft || []).forEach((relic, i) => {
    const x = 250 + i * 290; const y = 260;
    ctx.fillStyle = '#fff8e7'; rr(ctx, x, y, 240, 300, 18); ctx.fill();
    ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 4; rr(ctx, x, y, 240, 300, 18); ctx.stroke();
    text(ctx, '✦', x + 120, y + 70, 54, '#b8860b');
    text(ctx, relic.name, x + 120, y + 140, 24, '#2a1a12');
    text(ctx, relic.text, x + 120, y + 190, 17, '#5a4300', 'center', '400');
    text(ctx, `press ${i + 1} or click`, x + 120, y + 258, 15, '#8a6d2f', 'center', '400');
    layout.draft.push({ x, y, w: 240, h: 300 });
  });
}
function renderEnd(ctx, campaign, won) {
  ctx.fillStyle = won ? 'rgba(20,40,10,0.72)' : 'rgba(30,4,10,0.78)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, won ? 'THE COURT IS YOURS' : 'THE LANTERNS GO OUT', 640, 210, 62, won ? '#ffd23c' : '#ff5a3c');
  text(ctx, campaign.message, 640, 272, 22, '#fff3d6', 'center', '400');
  text(ctx, `final score ${campaign.score} · lantern chains ${campaign.chains} · rivals beaten ${campaign.wins} of 3`, 640, 330, 24, '#fff3d6');
  text(ctx, `relics carried: ${campaign.relics.length ? campaign.relics.map((r) => r.name).join(' · ') : 'none'}`, 640, 372, 18, '#43e08a', 'center', '400');
  layout.start = { x: 490, y: 440, w: 300, h: 70 };
  ctx.fillStyle = '#ffd23c'; rr(ctx, 490, 440, 300, 70, 18); ctx.fill();
  text(ctx, 'PLAY AGAIN (R)', 640, 476, 24, '#1c0b26');
}
