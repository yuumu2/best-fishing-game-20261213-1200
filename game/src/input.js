import { HEIGHT, WIDTH } from './config.js';

export function bindInput(canvas, handlers) {
  const pointer = { x: 760, y: 330, down: false };
  function update(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) * WIDTH / rect.width;
    pointer.y = (event.clientY - rect.top) * HEIGHT / rect.height;
  }
  canvas.addEventListener('pointermove', update);
  canvas.addEventListener('pointerdown', event => {
    update(event);
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointer.down = handlers.press(pointer);
  });
  canvas.addEventListener('pointerup', event => {
    if (event.button !== 0) return;
    update(event);
    if (pointer.down) handlers.release(pointer);
    pointer.down = false;
  });
  canvas.addEventListener('pointercancel', () => {
    if (pointer.down) handlers.cancel();
    pointer.down = false;
  });
  window.addEventListener('blur', () => {
    if (pointer.down) handlers.cancel();
    pointer.down = false;
  });
  canvas.addEventListener('contextmenu', event => {
    event.preventDefault();
    handlers.feed();
  });
  window.addEventListener('keydown', event => {
    if (event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space') handlers.strike();
    if (event.code === 'KeyF') handlers.feed();
    if (event.code === 'Escape') handlers.back();
  });
  return pointer;
}
