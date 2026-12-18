// Velvet Lanterns bootstrap: campaign flow, animation loop, actions.
import { newCampaign, startMatch } from './state.js';
import { chooseRelic, endPlayerTurn, playCard } from './rules.js';
import { hint, rivalTurn, telegraph } from './ai.js';
import { render, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { blip, fanfare, thud } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let campaign = newCampaign(seed);
let hover = -1;
applyShot(campaign, params.get('shot'));

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
}
addEventListener('resize', resize);
resize();

function announce() { status.textContent = campaign.message; }
function afterPlay(result) {
  if (!result) { thud(); return; }
  blip(result.chain ? 880 : 620, 0.1, 'triangle', 0.06);
  if (campaign.screen === 'win' || campaign.screen === 'draft') fanfare();
  if (campaign.screen === 'loss') thud();
  announce();
}
const actions = {
  hover(i) { hover = i; },
  play(i) {
    if (campaign.screen !== 'play' || campaign.match.phase !== 'player') return;
    afterPlay(playCard(campaign, 'player', i));
  },
  number(i) {
    if (campaign.screen === 'draft') return actions.draft(i);
    actions.play(i);
  },
  draft(i) {
    if (campaign.screen !== 'draft') return;
    chooseRelic(campaign, i);
    startMatch(campaign);
    telegraph(campaign);
    fanfare(); announce();
  },
  endTurn() {
    if (campaign.screen !== 'play' || campaign.match.phase !== 'player') return;
    endPlayerTurn(campaign);
    blip(440, 0.08);
    setTimeout(() => { rivalTurn(campaign); announce(); }, 650);
  },
  hint() { if (campaign.screen === 'play') { hint(campaign); blip(990, 0.07); announce(); } },
  start() {
    if (campaign.screen === 'title' || campaign.screen === 'win' || campaign.screen === 'loss') {
      campaign = newCampaign(Math.floor(Math.random() * 1e9));
      startMatch(campaign);
      telegraph(campaign);
      fanfare(); announce();
    }
  },
  restart() { actions.start(); },
};
attachInput(canvas, actions);
announce();

function frame(t) {
  const match = campaign.match;
  if (match) {
    match.shake *= 0.88;
    match.particles = match.particles.filter((p) => (p.life -= 0.02) > 0);
    for (const p of match.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; }
  }
  render(ctx, campaign, t, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
