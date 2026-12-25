import { expect, test } from "@playwright/test";
import { downloadState } from "../src/config";

test("download button table resolves every state", () => {
  expect(
    downloadState("windows", {
      play: "",
      playTest: "",
      windows: "",
      mac: "",
    }),
  ).toMatchObject({
    label: "Download for Windows",
    ready: false,
  });
  expect(
    downloadState("play", {
      play: "",
      playTest: "https://example.com/test",
      windows: "",
      mac: "",
    }),
  ).toMatchObject({
    label: "Join the Android test",
    href: "https://example.com/test",
    ready: true,
    test: true,
  });
  expect(
    downloadState("play", {
      play: "https://play.google.com/store/apps/details?id=peekit",
      playTest: "https://example.com/test",
      windows: "",
      mac: "",
    }),
  ).toMatchObject({
    label: "Get it on Google Play",
    href: "https://play.google.com/store/apps/details?id=peekit",
    ready: true,
    test: false,
  });
  expect(
    downloadState("mac", {
      play: "",
      playTest: "",
      windows: "",
      mac: "https://example.com/mac",
    }),
  ).toMatchObject({
    label: "Download for Mac",
    href: "https://example.com/mac",
    ready: true,
  });
});
