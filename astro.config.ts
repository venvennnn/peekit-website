import { defineConfig } from "astro/config";
import { resolvedSite } from "./src/config";

const current = resolvedSite();

export default defineConfig({
  output: "static",
  site: current.url || undefined,
  trailingSlash: "never",
  build: {
    inlineStylesheets: "never",
  },
  vite: {
    define: {
      __PEEKIT__: JSON.stringify(current),
    },
    build: {
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    {
      name: "peekit-build-notes",
      hooks: {
        "astro:build:start": () => {
          if (!current.url) {
            console.warn(
              "[peekit] site.url is empty. Canonical, Open Graph URL and sitemap tags that need a full address are left out.",
            );
          }
        },
      },
    },
  ],
});
