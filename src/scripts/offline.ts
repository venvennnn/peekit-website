import { $, calm, fmt } from "./dom";
import { anim } from "./motion";
import { artUrl, fileById, hits, lit } from "./samples";
import { Spring } from "./spring";

const STATES: [string, string, string][] = [
  ["router", "password", "Online"],
  ["lease", "refundable", "Offline, and nothing changed"],
  ["pasta", "basil", "Back online. Same answer"],
];

export function bindOffline() {
  const toggle = $("#fly");
  if (!toggle) return;
  const knob = new Spring(
    0,
    (value) => {
      const handle = $("#fly b");
      if (!handle) return;
      handle.style.transform = `translateX(${value * 36}px) scaleX(${1 + Math.min(0.25, Math.abs(knob.v || 0) * 0.03)})`;
    },
    0.7,
    0.3,
  );
  let turn = 0;

  function show(index: number) {
    const state = STATES[index];
    if (!state) return;
    const [id, query, label] = state;
    const file = fileById(id);
    const match = hits(file, query)[0];
    const image = $("#found img") as HTMLImageElement | null;
    const copy = $("#found div");
    if (image) image.src = artUrl(file.art);
    if (copy && match) {
      copy.innerHTML = `${lit(match.x, query)}<small>${file.len ? `Found at ${fmt(match.t)}` : "Found in a photo"}. ${label}.</small>`;
    }
    if (turn)
      anim($("#found"), [{ transform: "scale(.95)" }, { transform: "none" }]);
  }

  show(0);
  toggle.addEventListener("click", () => {
    turn++;
    const on = toggle.getAttribute("aria-checked") !== "true";
    toggle.setAttribute("aria-checked", String(on));
    knob.to(on ? 1 : 0);
    show(on ? 1 : 2);
    if (on && !calm.matches) {
      anim(
        $("#plane"),
        [
          { transform: "translate(-160px,60px) rotate(-8deg)", opacity: 1 },
          {
            transform: `translate(${innerWidth + 60}px,-10px) rotate(-8deg)`,
            opacity: 1,
          },
        ],
        { duration: 2100, easing: "cubic-bezier(.4,0,.7,.6)", fill: "none" },
      );
    }
  });
  toggle.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      toggle.click();
    }
  });
}
