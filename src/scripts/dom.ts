export const $ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T | null => root.querySelector(selector);

export const $$ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T[] => [...root.querySelectorAll<T>(selector)];

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const fmt = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export const esc = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export const ico = (id: string, className = "i") =>
  `<svg class="${className}" aria-hidden="true"><use href="#${id}"/></svg>`;

export const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function seen(
  el: Element,
  on: (entry: IntersectionObserverEntry) => void,
  off?: (entry: IntersectionObserverEntry) => void,
  options: IntersectionObserverInit = { threshold: 0.2 },
) {
  new IntersectionObserver(([entry]) => {
    if (!entry) return;
    if (entry.isIntersecting) on(entry);
    else off?.(entry);
  }, options).observe(el);
}
