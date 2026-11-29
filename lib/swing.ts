/**
 * Pendulum motion for garments hanging on the rack.
 *
 * Calm by design: gravity pulls each garment back to vertical, damping settles
 * it fast, and only two things disturb it — a slow ambient breath and a light
 * touch when the pointer passes over. Angles are hard-clamped so a garment can
 * never spin or flip, however the page is scrolled or resized.
 *
 * With ~70 garments on the rack, animating all of them every frame would mean
 * ~200 style writes per frame for garments nobody can see. Off-screen items are
 * culled every 400ms, so the loop only touches what is on screen.
 */

type Node = {
  pivot: HTMLElement;
  cloth: HTMLElement | null;
  depth: HTMLElement | null;
  th: number;
  w: number;
  th2: number;
  bias: number;
  phase: number;
  stiffness: number;
  damping: number;
  visible: boolean;
};

const MAX_ANGLE = 0.05; // ≈ 2.9° — visible sway, never a spin
const CULL_EVERY_MS = 400;
const CULL_MARGIN = 240; // px of slack so nothing pops while it slides in

const nodes = new Set<Node>();
let raf = 0;
let last = 0;
let nextCull = 0;
let listening = false;

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function cull(now: number) {
  if (now < nextCull) return;
  nextCull = now + CULL_EVERY_MS;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  nodes.forEach((n) => {
    const r = n.pivot.getBoundingClientRect();
    n.visible =
      r.right > -CULL_MARGIN &&
      r.left < vw + CULL_MARGIN &&
      r.bottom > -CULL_MARGIN &&
      r.top < vh + CULL_MARGIN;
  });
}

function frame(t: number) {
  const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
  last = t;
  cull(t);

  nodes.forEach((n) => {
    if (!n.visible) return; // nobody can see it; keep the last transform

    n.w += (-n.stiffness * Math.sin(n.th) - n.damping * n.w) * dt;
    n.th += n.w * dt;

    if (n.th > MAX_ANGLE) {
      n.th = MAX_ANGLE;
      n.w = Math.min(0, n.w * 0.5);
    } else if (n.th < -MAX_ANGLE) {
      n.th = -MAX_ANGLE;
      n.w = Math.max(0, n.w * 0.5);
    }

    // cloth follows the hanger with a little lag
    n.th2 += (n.th - n.th2) * Math.min(1, dt * 6);

    const ambient = 0.0038 * Math.sin(t / 3300 + n.phase);

    // clamp the composed angle, so bias + ambient + swing can never exceed the cap
    let total = n.th + ambient + n.bias;
    if (total > MAX_ANGLE) total = MAX_ANGLE;
    else if (total < -MAX_ANGLE) total = -MAX_ANGLE;

    const angle = (total * 180) / Math.PI;
    n.pivot.style.transform = `rotate(${angle.toFixed(3)}deg)`;
    if (n.depth) n.depth.style.transform = `rotateY(${(angle * 1.8).toFixed(3)}deg)`;
    if (n.cloth) {
      const lag = -(n.th + ambient - n.th2) * 8;
      n.cloth.style.transform = `skewX(${lag.toFixed(3)}deg)`;
    }
  });

  raf = requestAnimationFrame(frame);
}

function onVisibility() {
  if (document.hidden) stop();
  else start();
}

function start() {
  if (raf || nodes.size === 0 || prefersReduced()) return;
  if (!listening) {
    document.addEventListener("visibilitychange", onVisibility);
    listening = true;
  }
  last = performance.now();
  nextCull = 0;
  raf = requestAnimationFrame(frame);
}

function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

/** push every garment at once — used when the rack is scrolled */
export function nudgeAll(v: number) {
  const clamped = Math.max(-0.03, Math.min(0.03, v));
  nodes.forEach((n) => {
    n.w += clamped;
  });
}

export function registerSwing(
  pivot: HTMLElement,
  cloth: HTMLElement | null,
  opts: {
    stiffness?: number;
    damping?: number;
    seed?: number;
    bias?: number;
    depth?: HTMLElement | null;
  } = {},
) {
  const node: Node = {
    pivot,
    cloth,
    depth: opts.depth ?? null,
    th: 0,
    w: 0,
    th2: 0,
    bias: (opts.bias ?? 0) * MAX_ANGLE,
    phase: (opts.seed ?? Math.random()) * Math.PI * 2,
    stiffness: opts.stiffness ?? 2.9,
    damping: opts.damping ?? 1.05,
    visible: true,
  };
  nodes.add(node);
  start();

  return {
    /** gentle angular impulse — clamped, cannot spin the garment */
    nudge: (v: number) => {
      node.w += Math.max(-0.22, Math.min(0.22, v));
    },
    destroy: () => {
      nodes.delete(node);
      if (nodes.size === 0) {
        stop();
        if (listening) {
          document.removeEventListener("visibilitychange", onVisibility);
          listening = false;
        }
      }
    },
  };
}
