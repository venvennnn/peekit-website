# Decisions

- The live site is Astro with static output. `design/` stays in the repo for reference and is excluded from deploy.
- Download buttons are real links in the HTML so they work without JavaScript. Empty links point at `#get` and, with JavaScript, show the “isn’t out yet” message.
- The Mac control in the hero is an `<a>` styled like the original underlined button, so it works without JavaScript.
- Footer links follow the brief: Privacy, Terms, Refunds, Support, plus the sample note. Contact stays as well, because the design includes it.
- `/terms`, `/refunds` and `/support` are drafts for review.
- `[HOSTING PROVIDER]` is left in brackets on the privacy page, as in the design.
- Sample drawings are served as SVG files from `/art/` so the page can show them without JavaScript and without blocking the first screen.
- Playwright checks the default empty-link build. Extra download-button states are covered by building with environment overrides in the same test file.
- The download bar hides on computers as well as phones while a found moment is open.
- `robots.txt` is generated at build time. The Sitemap line is included only when `site.url` is set, because a relative sitemap address is invalid.
- Unlit words in the privacy paragraph use opacity 0.72 instead of the design’s 0.32, so the text still meets a contrast of 4.5 to 1. The words still light up as you scroll.
