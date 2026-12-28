export const site = {
  url: "https://peekit-website.vercel.app", // full address, such as https://example.com
  links: {
    play: "", // Google Play page
    playTest: "", // closed-test link or sign-up form
    windows: "",
    mac: "",
  },
  email: "", // shown on the legal pages. Empty: they point to the email on Google Play
  developer: "", // the developer name shown on Google Play
  updated: "28 December 2026",
};

export type DownloadKind = "windows" | "mac" | "play";

export type DownloadState = {
  kind: DownloadKind;
  href: string;
  label: string;
  shortLabel: string;
  comingSoon: string;
  ready: boolean;
  test: boolean;
};

const LABELS: Record<
  DownloadKind,
  { label: string; short: string; name: string }
> = {
  windows: {
    label: "Download for Windows",
    short: "Windows",
    name: "Windows",
  },
  mac: { label: "Download for Mac", short: "Mac", name: "Mac" },
  play: {
    label: "Get it on Google Play",
    short: "Google Play",
    name: "Google Play",
  },
};

function envOverride(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined ? fallback : value;
}

export function resolvedSite() {
  return {
    url: envOverride("PEEKIT_URL", site.url),
    links: {
      play: envOverride("PEEKIT_PLAY", site.links.play),
      playTest: envOverride("PEEKIT_PLAY_TEST", site.links.playTest),
      windows: envOverride("PEEKIT_WINDOWS", site.links.windows),
      mac: envOverride("PEEKIT_MAC", site.links.mac),
    },
    email: envOverride("PEEKIT_EMAIL", site.email),
    developer: envOverride("PEEKIT_DEVELOPER", site.developer),
    updated: envOverride("PEEKIT_UPDATED", site.updated),
  };
}

export function downloadState(
  kind: DownloadKind,
  links = resolvedSite().links,
): DownloadState {
  const meta = LABELS[kind];
  const test = kind === "play" && !links.play && Boolean(links.playTest);
  const href = test ? links.playTest : links[kind];
  return {
    kind,
    href,
    label: test ? "Join the Android test" : meta.label,
    shortLabel: test ? "Android test" : meta.short,
    comingSoon: `Peekit for ${meta.name} isn’t out yet. It’s coming soon.`,
    ready: Boolean(href),
    test,
  };
}

export function pageUrl(path: string, base = resolvedSite().url): string {
  if (!base) return "";
  return new URL(path, base.endsWith("/") ? base : `${base}/`).href;
}
