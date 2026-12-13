/**
 * Point-cloud soap bar drawn on a 2D canvas with a tiny perspective projector.
 * Scroll progress (0..1) turns the bar face-up, then dissolves it into lather:
 * edges first, each grain rising and swelling into a bubble.
 * Renders only when something changed (scroll or pointer), never on idle.
 */

type Particle = {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  kind: 0 | 1 | 2; // 0 top face, 1 stamped letters, 2 side
  delay: number;
  rise: number;
  drift: number;
  phase: number;
  alpha: number;
  bubble: boolean;
  br: number;
};

const COLORS = ['#93A288', '#34422F', '#A9B59E'];
const W = 1.7;
const D = 1.05;
const H = 0.46;
const R = 0.3;
const CAM = 4.2;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const band = (v: number, a: number, b: number) => smooth(clamp((v - a) / (b - a)));

/** Signed distance to the rounded-rect outline of the bar (x/z plane). */
function sdf(x: number, z: number) {
  const qx = Math.abs(x) - (W / 2 - R);
  const qz = Math.abs(z) - (D / 2 - R);
  const out = Math.hypot(Math.max(qx, 0), Math.max(qz, 0));
  return out + Math.min(Math.max(qx, qz), 0) - R;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class SoapParticles {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private parts: Particle[] = [];
  private bubbleSprite: HTMLCanvasElement;
  private progress = 0;
  private tx = 0;
  private ty = 0;
  private px = 0;
  private py = 0;
  private dirty = true;
  private sampledFor = '';
  private canvas: HTMLCanvasElement;
  private reduced: boolean;

  constructor(canvas: HTMLCanvasElement, reduced: boolean) {
    this.canvas = canvas;
    this.reduced = reduced;
    this.ctx = canvas.getContext('2d')!;
    this.bubbleSprite = this.makeBubble();
  }

  private makeBubble() {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d')!;
    const fill = g.createRadialGradient(40, 36, 4, 48, 48, 46);
    fill.addColorStop(0, 'rgba(255,255,255,0.0)');
    fill.addColorStop(0.75, 'rgba(201,192,222,0.10)');
    fill.addColorStop(1, 'rgba(140,155,129,0.22)');
    g.fillStyle = fill;
    g.beginPath();
    g.arc(48, 48, 44, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 2.4;
    g.strokeStyle = 'rgba(70,85,63,0.55)';
    g.stroke();
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.arc(48, 48, 34, Math.PI * 1.08, Math.PI * 1.42);
    g.stroke();
    return c;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const density = this.w < 700 ? 'low' : 'high';
    if (density !== this.sampledFor) this.sample(density);
    this.dirty = true;
  }

  private sample(density: 'low' | 'high') {
    this.sampledFor = density;
    const s = density === 'low' ? 0.03 : 0.021;
    const rand = seeded(7);
    const parts: Particle[] = [];

    // Stamp mask: oval + name, read from an offscreen canvas.
    const MW = 680;
    const MH = 420;
    const mc = document.createElement('canvas');
    mc.width = MW;
    mc.height = MH;
    const m = mc.getContext('2d', { willReadFrequently: true })!;
    m.fillStyle = '#000';
    m.strokeStyle = '#000';
    m.textAlign = 'center';
    m.textBaseline = 'middle';
    m.font = '500 168px "Newsreader Variable", Georgia, serif';
    m.fillText('SÈVE', MW / 2, MH / 2 + 10);
    m.lineWidth = 9;
    m.beginPath();
    m.ellipse(MW / 2, MH / 2, MW * 0.43, MH * 0.4, 0, 0, Math.PI * 2);
    m.stroke();
    const mask = m.getImageData(0, 0, MW, MH).data;
    const stamped = (x: number, z: number) => {
      const u = Math.floor((x / W + 0.5) * MW);
      const v = Math.floor((0.5 - z / D) * MH);
      if (u < 0 || v < 0 || u >= MW || v >= MH) return false;
      return mask[(v * MW + u) * 4 + 3] > 110;
    };

    const push = (p: Omit<Particle, 'delay' | 'rise' | 'drift' | 'phase' | 'alpha' | 'bubble' | 'br'>, edge: number) => {
      parts.push({
        ...p,
        delay: clamp(edge * 0.7 + rand() * 0.3),
        rise: 0.35 + rand() * 0.75,
        drift: (rand() - 0.5) * 2,
        phase: rand() * Math.PI * 2,
        alpha: 0.7 + rand() * 0.3,
        bubble: rand() < 0.16,
        br: 3 + rand() * rand() * 26,
      });
    };

    // Top face, with a soft bevel near the rim.
    for (let x = -W / 2; x <= W / 2; x += s) {
      for (let z = -D / 2; z <= D / 2; z += s) {
        const jx = x + (rand() - 0.5) * s * 0.7;
        const jz = z + (rand() - 0.5) * s * 0.7;
        const d = sdf(jx, jz);
        if (d > 0) continue;
        const bevel = d > -0.07 ? (0.07 + d) * 0.55 : 0;
        const stamp = stamped(jx, jz);
        push(
          { x: jx, y: H / 2 - bevel - (stamp ? 0.032 : 0), z: jz, nx: 0, nz: 0, kind: stamp ? 1 : 0 },
          clamp(-d / (D / 2)),
        );
      }
    }

    // Sides: walk the outline (4 straight runs + 4 quarter arcs).
    const hx = W / 2 - R;
    const hz = D / 2 - R;
    const outline: Array<[number, number, number, number]> = [];
    const step = s * 1.25;
    const run = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
      const len = Math.hypot(bx - ax, bz - az);
      for (let t = 0; t < len; t += step) outline.push([ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, nx, nz]);
    };
    const arc = (cx: number, cz: number, a0: number) => {
      for (let a = 0; a < Math.PI / 2; a += step / R) {
        const ang = a0 + a;
        outline.push([cx + Math.cos(ang) * R, cz + Math.sin(ang) * R, Math.cos(ang), Math.sin(ang)]);
      }
    };
    run(-hx, -D / 2, hx, -D / 2, 0, -1);
    arc(hx, -hz, -Math.PI / 2);
    run(W / 2, -hz, W / 2, hz, 1, 0);
    arc(hx, hz, 0);
    run(hx, D / 2, -hx, D / 2, 0, 1);
    arc(-hx, hz, Math.PI / 2);
    run(-W / 2, hz, -W / 2, -hz, -1, 0);
    arc(-hx, -hz, Math.PI);

    for (const [ox, oz, nx, nz] of outline) {
      for (let y = -H / 2; y < H / 2 - 0.05; y += s * 1.35) {
        const inset = y > H / 2 - 0.12 ? (y - (H / 2 - 0.12)) * 0.4 : 0;
        push({ x: ox - nx * inset, y: y + (rand() - 0.5) * s * 0.5, z: oz - nz * inset, nx, nz, kind: 2 }, 0);
      }
    }

    parts.sort((a, b) => a.kind - b.kind);
    this.parts = parts;
  }

  /** Force a re-sample (e.g. once the stamp font has loaded). */
  rebuild() {
    this.sampledFor = '';
    this.resize();
  }

  setProgress(p: number) {
    if (p !== this.progress) {
      this.progress = p;
      this.dirty = true;
    }
  }

  setPointer(nx: number, ny: number) {
    if (this.reduced) return;
    this.tx = nx;
    this.ty = ny;
  }

  /** Called from gsap.ticker; draws only when needed. */
  tick() {
    const dx = this.tx - this.px;
    const dy = this.ty - this.py;
    if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
      this.px += dx * 0.08;
      this.py += dy * 0.08;
      this.dirty = true;
    }
    if (!this.dirty || !this.w) return;
    this.dirty = false;
    this.render();
  }

  private render() {
    const { ctx, w, h } = this;
    const p = this.progress;
    ctx.clearRect(0, 0, w, h);

    const turn = smooth(clamp(p / 0.34));
    const rotX = lerp(0.6, 1.22, turn) + this.py * 0.12;
    const rotY = lerp(-0.6, 0, turn) + this.px * 0.2;
    const cX = Math.cos(rotX);
    const sX = Math.sin(rotX);
    const cY = Math.cos(rotY);
    const sY = Math.sin(rotY);

    const mobile = w < 700;
    const target = Math.min(w * (mobile ? 0.84 : 0.42), h * 0.66);
    const f = (target * CAM) / W;
    // Desktop: the bar rests upper-right, then glides to centre as it turns face-up.
    const cx = w * (mobile ? 0.5 : lerp(0.66, 0.5, turn));
    const cy = h * (mobile ? 0.44 : lerp(0.4, 0.42, turn));
    const q = clamp((p - 0.3) / 0.62);
    const dot = mobile ? 1.5 : 1.75;

    const parts = this.parts;
    const n = parts.length;
    const sxA = new Float32Array(n);
    const syA = new Float32Array(n);
    const eA = new Float32Array(n);
    const scA = new Float32Array(n);

    let lastKind = -1;
    for (let i = 0; i < n; i++) {
      const pt = parts[i];
      const x1 = pt.x * cY + pt.z * sY;
      const z1 = -pt.x * sY + pt.z * cY;
      const y2 = pt.y * cX + z1 * sX;
      const z2 = -pt.y * sX + z1 * cX;
      const sc = f / (CAM + z2);
      const lt = clamp((q - pt.delay * 0.62) / 0.38);
      const e = smooth(lt);

      let sx = cx + x1 * sc;
      let sy = cy - y2 * sc;
      if (e > 0) {
        sx += Math.sin(pt.phase + e * 5) * pt.drift * e * 36 + pt.drift * e * 60;
        sy -= e * e * pt.rise * h * 0.9;
      }
      sxA[i] = sx;
      syA[i] = sy;
      eA[i] = e;
      scA[i] = sc / f;

      // Hide the far sides while the bar is still whole.
      if (pt.kind === 2 && e < 0.05) {
        const nz1 = -pt.nx * sY + pt.nz * cY;
        if (nz1 * cX > 0.12) continue;
      }
      const solid = (1 - band(e, 0, 0.42)) * pt.alpha * (1.15 - (z2 + 1) * 0.28);
      if (solid <= 0.01) continue;
      if (pt.kind !== lastKind) {
        ctx.fillStyle = COLORS[pt.kind];
        lastKind = pt.kind;
      }
      ctx.globalAlpha = solid > 1 ? 1 : solid;
      const size = dot * (CAM / (CAM + z2)) * (1 + e * 0.6);
      ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
    }

    // Lather: a share of grains swell into bubbles as they rise.
    for (let i = 0; i < n; i++) {
      const pt = parts[i];
      const e = eA[i];
      if (!pt.bubble || e < 0.04) continue;
      const a = band(e, 0.04, 0.28) * (1 - band(e, 0.72, 1));
      if (a <= 0.01) continue;
      const r = pt.br * (0.25 + e * 0.95) * (mobile ? 0.75 : 1) * scA[i] * CAM;
      ctx.globalAlpha = a * 0.85;
      ctx.drawImage(this.bubbleSprite, sxA[i] - r, syA[i] - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
}
