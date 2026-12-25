import { calm } from "./dom";

export const SPRING =
  "linear(0,.09,.3,.54,.76,.92,1.02,1.07,1.08,1.06,1.03,1.01,1,.995,1)";
export const SOFT = "cubic-bezier(.2,.9,.25,1)";

export function anim(
  el: Element | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {},
) {
  if (calm.matches || !el) return null;
  return el.animate(keyframes, {
    duration: 420,
    easing: SPRING,
    fill: "backwards",
    ...options,
  });
}

export function spray(x: number, y: number, n = 22) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const bit = document.createElement("i");
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
    const speed = 170 + Math.random() * 300;
    const height = 12 + Math.random() * 26;
    const spin = Math.random() * 720 - 360;
    const frames: Keyframe[] = [];
    bit.style.cssText = `position:fixed;z-index:55;pointer-events:none;width:8px;border-radius:4px;margin:-10px 0 0 -4px;left:${x}px;top:${y}px;height:${height}px;background:${["#FFD23F", "#FF7A59", "#8FE0C0", "#fff"][i % 4]}`;
    document.body.append(bit);
    for (let step = 0; step <= 12; step++) {
      const t = (step / 12) * 1.3;
      frames.push({
        transform: `translate(${Math.cos(angle) * speed * t}px,${Math.sin(angle) * speed * t + 430 * t * t}px) rotate(${spin * t}deg)`,
        opacity: step > 8 ? (12 - step) / 4 : 1,
      });
    }
    bit.animate(frames, { duration: 1300, fill: "forwards" }).onfinish = () =>
      bit.remove();
  }
}

export function readPhoto(
  box: HTMLElement,
  pic: HTMLElement,
  origin = "46% 46%",
  zoom = 1.1,
) {
  if (calm.matches) return;
  const line = document.createElement("i");
  line.className = "scan";
  box.append(line);
  line.animate([{ top: "0%" }, { top: "100%" }], {
    duration: 850,
    delay: 250,
    easing: "ease-in-out",
    fill: "both",
  }).onfinish = () => line.remove();
  pic.style.transformOrigin = origin;
  pic.animate([{ transform: "none" }, { transform: `scale(${zoom})` }], {
    duration: 700,
    delay: 1050,
    easing: SPRING,
    fill: "forwards",
  });
}
