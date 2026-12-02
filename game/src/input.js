// Keyboard and mouse: held keys, per-frame pressed set, the cursor position in
// canvas coordinates, and every shortcut the tools answer to.
import { W, H } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, down: false, clicked: false };
    this.keys = new Set();
    this.pressed = new Set();
    window.addEventListener('keydown', (e) => {
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key);
      this.keys.add(e.key.toLowerCase());
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = Math.round((e.clientX - r.left) * (W / r.width));
      this.mouse.y = Math.round((e.clientY - r.top) * (H / r.height));
    });
    canvas.addEventListener('mousedown', () => { this.mouse.down = true; this.mouse.clicked = true; });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
  }

  /** Consume the click: true once per press. */
  takeClick() {
    if (this.mouse.clicked) { this.mouse.clicked = false; return true; }
    return false;
  }

  /** Consume one pressed key by name (case-sensitive for digits, letters too). */
  takeKey(...names) {
    for (const n of names) if (this.pressed.has(n)) { this.pressed.delete(n); return true; }
    return false;
  }

  endFrame() { this.pressed.clear(); }
}
