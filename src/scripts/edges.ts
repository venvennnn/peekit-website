import { $$, calm } from "./dom";
import { Spring } from "./spring";
import { fit } from "./wave";

const edges = () => $$<HTMLCanvasElement>(".edge");
let amp = 0;
let mx = -999;
let my = 0;
let lastY = 0;

export function drawEdges() {
  for (const canvas of edges()) {
    const rect = canvas.getBoundingClientRect();
    if (rect.bottom < -20 || rect.top > innerHeight + 20 || !rect.width)
      continue;
    const [context, width, height] = fit(canvas);
    const gap = width < 820 ? 11 : 17;
    const count = Math.ceil(width / gap);
    const up = canvas.classList.contains("up");
    const nearY = Math.exp(-(((my - (rect.top + height / 2)) / 110) ** 2));
    context.fillStyle = canvas.dataset.c || "#1F4BFF";
    for (let index = 0; index < count; index++) {
      const x = ((index + 0.5) * width) / count;
      const level =
        0.18 +
        0.5 * Math.abs(Math.sin(index * 1.7 + width) * Math.cos(index * 0.43));
      const barHeight =
        Math.min(
          1,
          level * (0.5 + amp * 1.4) +
            0.55 * nearY * Math.exp(-(((x - mx) / 90) ** 2)),
        ) * height;
      context.beginPath();
      context.roundRect(
        x - gap * 0.32,
        up ? height - barHeight : -20,
        gap * 0.64,
        barHeight + 20,
        gap * 0.32,
      );
      context.fill();
    }
  }
}

const amplitude = new Spring(
  0,
  (value) => {
    amp = Math.max(0, value);
    drawEdges();
  },
  0.7,
  0.7,
);

export function onScrollEdges() {
  const delta = scrollY - lastY;
  lastY = scrollY;
  if (!calm.matches && Math.abs(delta) > 1) {
    amplitude.v = Math.min(9, Math.abs(amplitude.v) + Math.abs(delta) * 0.07);
    amplitude.to(0);
  } else {
    drawEdges();
  }
}

export function bindEdges() {
  lastY = scrollY;
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || calm.matches) return;
      mx = event.clientX;
      my = event.clientY;
      drawEdges();
    },
    { passive: true },
  );
  drawEdges();
}
