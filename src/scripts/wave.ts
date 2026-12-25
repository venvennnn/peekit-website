import type { Hit, SampleFile } from "./samples";
import { KIND_COLOR, level } from "./samples";

export function fit(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (
    canvas.width !== Math.round(width * ratio) ||
    canvas.height !== Math.round(height * ratio)
  ) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return [context, width, height] as const;
}

export function bar(
  context: CanvasRenderingContext2D,
  x: number,
  mid: number,
  height: number,
  width: number,
  color: string,
) {
  context.fillStyle = color;
  context.beginPath();
  if (context.roundRect)
    context.roundRect(
      x - width / 2,
      mid - height / 2,
      width,
      height,
      width / 2,
    );
  else context.rect(x - width / 2, mid - height / 2, width, height);
  context.fill();
}

export function waveOf(
  canvas: HTMLCanvasElement,
  file: SampleFile,
  time: number,
  matches: Hit[],
  played = "#0C1B4D",
  rest = "#A3B4EC",
) {
  const [context, width, height] = fit(canvas);
  const count = Math.floor(width / 7);
  const playhead = (time / file.len) * width;
  for (let index = 0; index < count; index++) {
    const x = ((index + 0.5) * width) / count;
    const near = Math.exp(-(((x - playhead) / 34) ** 2));
    bar(
      context,
      x,
      height / 2,
      Math.max(4, Math.min(1, level(file, index) * 0.65 + near * 0.4) * height),
      3.5,
      x < playhead ? played : rest,
    );
  }
  for (const match of matches) {
    bar(
      context,
      (match.t / file.len) * width,
      height / 2,
      height * 0.95,
      6,
      KIND_COLOR[match.k],
    );
  }
  return playhead;
}
