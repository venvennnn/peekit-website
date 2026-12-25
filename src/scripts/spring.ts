import { calm, clamp } from "./dom";

type SpringOptions = {
  v?: number;
  damp?: number;
  resp?: number;
  done?: () => void;
  wait?: number;
};

const live = new Set<Spring>();
let last = 0;

export class Spring {
  x: number;
  t: number;
  v = 0;
  damp: number;
  resp: number;
  done?: () => void;
  wait = 0;
  draw: (value: number) => void;

  constructor(x: number, draw: (value: number) => void, damp = 1, resp = 0.34) {
    this.x = x;
    this.t = x;
    this.draw = draw;
    this.damp = damp;
    this.resp = resp;
  }

  to(target: number, options: SpringOptions = {}) {
    this.t = target;
    if (options.v != null) this.v = options.v;
    this.damp = options.damp ?? this.damp;
    this.resp = options.resp ?? this.resp;
    this.done = options.done;
    this.wait = options.wait || 0;
    if (calm.matches) return this.set(target);
    live.add(this);
    if (!last) {
      last = performance.now();
      requestAnimationFrame(tick);
    }
    return this;
  }

  kick(velocity: number) {
    this.v += velocity;
    return this.to(this.t);
  }

  set(value: number) {
    this.x = this.t = value;
    this.v = 0;
    live.delete(this);
    this.draw(value);
    const done = this.done;
    this.done = undefined;
    done?.();
    return this;
  }

  step(dt: number) {
    if (this.wait > 0) {
      this.wait -= dt;
      return;
    }
    const omega = (2 * Math.PI) / this.resp;
    for (let n = Math.ceil(dt / 0.004), h = dt / n; n--;) {
      this.v +=
        (-omega * omega * (this.x - this.t) - 2 * this.damp * omega * this.v) *
        h;
      this.x += this.v * h;
    }
    const epsilon = Math.max(0.0005, Math.abs(this.t) * 0.0004);
    if (
      Math.abs(this.x - this.t) < epsilon &&
      Math.abs(this.v) < epsilon * 12
    ) {
      this.set(this.t);
    } else {
      this.draw(this.x);
    }
  }
}

function tick(now: number) {
  const dt = clamp((now - last) / 1000, 0.001, 0.04);
  last = now;
  for (const spring of [...live]) spring.step(dt);
  if (live.size) requestAnimationFrame(tick);
  else last = 0;
}
