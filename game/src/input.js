// Input: mouse clicks and keys mapped through the render layout.
import { layout } from './render.js';

function inside(box, x, y) { return box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h; }
export function attachInput(canvas, actions) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    actions.hover(layout.hand.findIndex((box) => inside(box, p.x, p.y)));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event);
    const handIndex = layout.hand.findIndex((box) => inside(box, p.x, p.y));
    if (handIndex >= 0) return actions.play(handIndex);
    const draftIndex = layout.draft.findIndex((box) => inside(box, p.x, p.y));
    if (draftIndex >= 0) return actions.draft(draftIndex);
    if (inside(layout.endTurn, p.x, p.y)) return actions.endTurn();
    if (inside(layout.start, p.x, p.y)) return actions.start();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '7') actions.number(Number(event.key) - 1);
    else if (event.key === ' ') { event.preventDefault(); actions.endTurn(); }
    else if (event.key === 'h' || event.key === 'H') actions.hint();
    else if (event.key === 'r' || event.key === 'R') actions.restart();
    else if (event.key === 'Enter') actions.start();
  });
}
