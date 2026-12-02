// Particles and floating text: watering droplets, dig dust, harvest sparkles,
// growth leaves, frost crystals and rain. Every event pays out through the eye.
export class Particles {
  constructor() { this.list = []; this.floats = []; }

  spawn(x, y, kind, n = 8, rng = Math.random) {
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const s = 30 + rng() * 90;
      this.list.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        life: 0.4 + rng() * 0.5, age: 0, kind, r: 2 + rng() * 3,
      });
    }
  }

  float(x, y, text, color, big = false) {
    this.floats.push({ x, y, text, color, age: 0, life: 1.1, big });
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'droplet' || p.kind === 'rain') p.vy += 700 * dt;
      else if (p.kind === 'spark' || p.kind === 'leaf') p.vy += 160 * dt;
      else p.vy += 300 * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
    for (const f of this.floats) { f.age += dt; f.y -= 34 * dt; }
    this.floats = this.floats.filter((f) => f.age < f.life);
  }

  draw(g) {
    for (const p of this.list) {
      const t = 1 - p.age / p.life;
      g.globalAlpha = t;
      if (p.kind === 'droplet') g.fillStyle = '#6fc3ea';
      else if (p.kind === 'dust') g.fillStyle = '#c4a276';
      else if (p.kind === 'spark') g.fillStyle = '#ffe08a';
      else if (p.kind === 'leaf') g.fillStyle = '#9fd45f';
      else if (p.kind === 'frost') g.fillStyle = '#d8eef6';
      else g.fillStyle = '#fff';
      g.beginPath();
      g.arc(p.x, p.y, p.r * t + 1, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    for (const f of this.floats) {
      const t = 1 - f.age / f.life;
      g.globalAlpha = Math.min(1, t * 2);
      g.fillStyle = f.color;
      g.font = (f.big ? 'bold 26px' : 'bold 16px') + ' "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      g.fillText(f.text, f.x, f.y);
    }
    g.globalAlpha = 1;
    g.textAlign = 'left';
  }
}
