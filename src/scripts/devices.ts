import { $, calm, clamp, seen } from "./dom";
import { Spring } from "./spring";

export function bindDevices() {
  const pair = $("#pair");
  const phone = $("#pair .m");
  const desktop = $("#pair .d");
  if (!pair || !phone || !desktop) return () => {};
  const spring = new Spring(
    0,
    (value) => {
      phone.style.transform = `translateY(${(1 - value) * 46}%) rotate(${(1 - value) * 9}deg)`;
      desktop.style.transform = `translateX(${(1 - value) * -5}%) rotate(${(1 - value) * -2.5}deg)`;
    },
    0.75,
    0.4,
  );
  const update = () => {
    const rect = pair.getBoundingClientRect();
    const progress = calm.matches
      ? 1
      : clamp((innerHeight - rect.top) / (innerHeight * 0.75), 0, 1);
    if (Math.abs(progress - spring.t) > 0.002) spring.to(progress);
  };
  seen(pair, update, undefined, { threshold: 0.1 });
  return update;
}
