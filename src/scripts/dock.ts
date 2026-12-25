import { attachCharacter } from "./character";
import { $, calm } from "./dom";
import { Spring } from "./spring";
import { ui } from "./state";

export function bindDock() {
  const dock = $("#dock");
  const hero = $("#top");
  const end = $("#end");
  const ways = $("#ways");
  const ride = $("#ride");
  const host = $("#dock i");
  if (!dock || !hero || !end || !ways || !ride || !host) return () => {};
  const dockEl = dock;
  const heroEl = hero;
  const endEl = end;
  const waysEl = ways;
  const rideEl = ride;
  const character = attachCharacter(host);
  const spring = new Spring(
    0,
    (value) => {
      dockEl.style.transform = `translateY(${(1 - value) * 110}px)`;
      dockEl.style.visibility = value > 0.02 ? "visible" : "hidden";
    },
    0.68,
    0.42,
  );
  spring.set(0);
  let docked = 0;

  function refresh() {
    const endBox = endEl.getBoundingClientRect();
    const waysBox = waysEl.getBoundingClientRect();
    const rideBox = rideEl.getBoundingClientRect();
    const want = Number(
      !ui.focusOpen &&
        !(
          rideBox.top < innerHeight * 0.3 && rideBox.bottom > innerHeight * 0.75
        ) &&
        heroEl.getBoundingClientRect().bottom < 80 &&
        endBox.top > innerHeight * 0.7 &&
        !(waysBox.top < innerHeight && waysBox.bottom > 80),
    );
    if (want !== docked) {
      docked = want;
      spring.to(want);
      if (want) {
        setTimeout(() => {
          character.mood("happy").hop(0.3);
          setTimeout(() => character.mood("idle"), 900);
        }, 250);
      }
    }
  }

  ui.refreshDock = refresh;
  if (calm.matches) {
    /* still hide and show the bar, without the spring overshoot */
  }
  return refresh;
}
