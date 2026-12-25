# Build the Peekit website

You are building the public website for **Peekit**, an app that searches inside **videos and photos**. People type a word that was said or shown. Peekit finds the photo or screenshot with that text, or opens the video at that exact second. It runs on Android, Windows and Mac, and everything stays on the person's device.

The design is finished and working in `design/`. Your job is to turn it into a clean, fast, production website that looks and moves the same, and is ready for Vercel.

**Videos and photos matter equally.** Never describe Peekit as only a video app in headings, page titles, descriptions, sharing text or alt text. In the wording, "photos" includes screenshots and other images.

## 1. How to work

1. Build everything in this document in one go. Don't stop for approval between steps.
2. Make sensible decisions yourself and note them in `DECISIONS.md`. Keep `PROGRESS.md` up to date, so that work can continue if you are interrupted.
3. Match the design **and the motion**. A plain page with the right words is not finished. Don't redesign, simplify or add sections.
4. Never invent facts: no reviews, ratings, download counts, customer logos, awards or speed claims.
5. Keep `design/` for reference only. Nothing on the live site may load from it, and it must not be deployed.
6. Don't deploy, buy a domain or push to a remote. Leave those to me.
7. Leave text in [brackets] exactly as it is where I haven't given a value, and list what is left at the end.

## 2. What you have

| File | What it is |
|---|---|
| `design/index.html`, `design/privacy.html` | The finished design in single files. Open them in a browser and use everything |
| `design/source/index.html` | Markup and all the wording |
| `design/source/styles.css` | All styles and design tokens |
| `design/source/site.js` | All behaviour and motion, including the spring class and the character |
| `design/source/privacy.html` | Privacy page |
| `design/assets/` | Fonts with their licence, app screenshots, sharing image, and `art.json` with the drawings as SVG text |
| `design/preview/` | Pictures of the page on a computer and a phone |

To run the source version, serve the `design` folder with a local server and open `/source/index.html`. It loads files, so it won't work by double-clicking.

If this document and the design disagree, this document wins.

## 3. Tech

- **Astro**, static output, TypeScript in strict mode. Use the latest stable version
- Plain CSS with the existing tokens as variables. No Tailwind and no UI library
- No React, and no animation library. Move the existing spring class and motion code to typed modules
- No database, login, cookies, tracking, analytics or outside fonts and scripts
- Prettier, ESLint, and Playwright for tests

Suggested structure:

```
src/
  config.ts            links, price, email, names
  layouts/Base.astro
  components/          one per section, plus DownloadButton, Dock, WaveEdge, Icon
  scripts/             spring.ts, character.ts, wave.ts, samples.ts, one file per section
  styles/              tokens.css, base.css, one file per section
  pages/               index, privacy, terms, refunds, support, 404
  assets/
public/                robots.txt, og.png, favicon
```

The original JavaScript is dense. Rewrite it into readable, named functions, but keep every number that controls motion.

## 4. Settings in one place

Everything I need to change lives in `src/config.ts`:

```ts
export const site = {
  url: '',                 // full address, such as https://example.com
  links: {
    play: '',              // Google Play page
    playTest: '',          // closed-test link or sign-up form
    windows: '',
    mac: '',
  },
  price: '[YOUR PRICE]',
  email: '[YOUR EMAIL]',
  developer: '[YOUR LEGAL OR DEVELOPER NAME]',
  paymentProvider: '[PAYMENT PROVIDER]',
  updated: '[DATE]',
};
```

**Download button rules**

| Situation | Button |
|---|---|
| Link is filled in | A real link with the normal label |
| `play` is empty, `playTest` is filled in | "Join the Android test" |
| Link is empty | The button still shows. Clicking says "Peekit for Windows isn't out yet. It's coming soon." Use the right name each time |

Installers are large, so don't put them in the repository. The links will point to a store or file host.

For Google Play, keep my plain button until the app is live. Leave one clearly marked place to swap in Google's official badge, and don't draw or imitate that badge.

## 5. Page order

Use the wording in `design/source/index.html` exactly.

1. **First screen: downloads.** Headline, one sentence, then **Download for Windows** and **Get it on Google Play**, with a small Mac link. **Nothing goes above or competes with these buttons.** On phones, Google Play comes first. Below them, a laptop and a phone run Peekit by themselves.
2. **Go on, try it.** A real search over eight illustrated samples.
3. **Every word gets its own second.** Scrolling moves through a video, then ends on a photo.
4. **It's in there somewhere. You just can't find it.** Six questions, each with the moment that answers it.
5. **Go offline. It still finds it.** Privacy, with the airplane mode switch.
6. **On your phone and your computer.** Screenshots and download buttons.
7. **Every photo is free. So are your 20 latest videos.** The moving window of 20, then Free and the one-time price.
8. **Good questions.**
9. **Find it in your videos and photos.** Download buttons again, with the large character.
10. **Footer.** Privacy, Terms, Refunds, Support, and the note that the videos and photos shown are illustrated samples.

A small download bar follows people after the first screen. It hides during the scrolling video, near other download buttons, and while a found moment is open. The prototype does that last one only on phones, so extend it to computers.

## 6. Motion

Things that move from place to place use the spring class, so they can change direction halfway without jumping. Keep these values:

| Movement | Damping | Response (s) |
|---|---|---|
| Search cards moving | 0.76 | 0.52 |
| Character popping up over a button | 0.45 | 0.40 |
| Character ducking down | 1.00 | 0.16 |
| Laptop and phone sliding up | 0.70 and 0.62 | 0.70 |
| Phone playhead leaping to a match | 1.00 | 0.75 |
| Question pictures swapping | 0.74 | 0.46 |
| Wave edges settling after a scroll | 0.70 | 0.70 |
| Download bar appearing | 0.68 | 0.42 |
| Scroll position to video time | 1.00 | 0.16 |

**Moments to get exactly right**
- **First screen:** the headline words spring in, the buttons pop, the devices slide up, and the character peeks, looks left and right, then pops up. He moves to whichever button is pointed at. The laptop types a word, results rearrange, the phone plays that moment, and its words light up. Then the next word begins.
- **Try it:** the character watches the typing, cheers when there is a match and looks lost when there isn't. Clicking a result opens it, and a playhead runs to that second. If nobody touches the search, it shows "deposit" once.
- **Scrolling video:** the wave moves under a fixed playhead, pausing at 00:42, 02:18 and 07:05. Then a photo of the lease slides in. Scrolling back reverses all of it.
- **Photos are read, not played:** a yellow line passes down the picture, then it zooms in on the words. Photos show a "Photo" tag where videos show a time, and have no sound wave. This happens on the phone in the first screen, in Try it, and at the end of the scrolling video.
- **Wave edges:** bars swell with scroll speed and near the mouse.
- **Clicks on download buttons:** a small burst of bars. It must never delay the download.

**Rules**
- Animate only transform and opacity where possible. Aim for a steady 60 frames a second.
- Stop loops and timers when their section is out of view or the tab is hidden.
- Keep the pause button on the first screen.
- With reduced motion on, show the finished state with no movement. Everything must still work.
- The page must be readable, and the download links must work, without JavaScript.

## 7. Other pages

- **/privacy:** move the existing page over without changing its meaning. Google Play needs this link, so the address must not change later.
- **/terms, /refunds, /support:** write short, plain drafts in the same style. Terms cover the licence and the one-time unlock. Refunds explain that Google Play purchases follow Google's process, and computer purchases go through [PAYMENT PROVIDER], with the refund period as [REFUND PERIOD]. Support has the email address and the common questions. Mark all three as drafts in `DECISIONS.md`, for me to check.
- **404:** the character looking lost, with a link home.

Facts you may use on these pages:
- Free: every photo and screenshot, the 20 latest videos and every feature
- One payment unlocks every video. No subscription
- Android and computer versions are unlocked separately
- Videos and photos are never uploaded. There is no account, no ads and no tracking
- Computer versions go online only to check a licence key when it is unlocked or moved

## 8. Quality

- Works from 320 px to 1920 px wide with no sideways scrolling. Check 390 × 844, 768 × 1024, 1366 × 768 and 1440 × 900.
- Latest Chrome, Edge, Firefox and Safari, including iPhone Safari and Android Chrome. Mind the moving address bar on phones: use `svh`, not `vh`, for full-height sections.
- Full keyboard use, visible focus, a skip link, proper headings and labels, and text contrast of at least 4.5 to 1.
- Lighthouse on mobile: aim for 95 or more in every category. Report the real scores, even if they are lower.
- Load the drawings and lower sections without blocking the first screen. Preload only the main font file, and give images fixed sizes so nothing jumps.
- Title, description and sharing tags on every page, with full addresses built from `site.url`. Also add a sitemap, robots.txt, favicon and touch icon. If `site.url` is empty, leave out tags that need it and warn during the build.
- Sensible security headers in `vercel.json`, including a content security policy that this site passes.

## 9. Tests

Use Playwright on a computer size and a phone size:
- The download buttons are visible on the first screen without scrolling, and come first
- Every state in the button table shows the right label and action
- Searching "deposit" shows matches, opening a video lands on the right time, opening a photo shows the photo view with no sound wave, and an unknown word shows the empty message
- Typing during an animation, clearing it, and closing an opened result all end in the right place
- The switch, questions, moving window and pause button work with mouse and keyboard
- Reduced motion works, and so does the page without JavaScript
- No console errors, broken links or sideways scrolling on any page

Then open the design and your site side by side at 1440 × 900 and 390 × 844, scroll through both, and fix the differences.

## 10. Finished means

- `npm install`, `npm run dev`, `npm run build` and `npm test` all work from a fresh copy
- The production build passes the tests, not only the development version
- `README.md` explains, in simple steps, how to change the settings, run the site and put it on Vercel
- Your last message lists: what you built, the real test and Lighthouse results, anything you couldn't check, and every value I still need to fill in

## Start now

1. Read this whole document.
2. Open `design/index.html` and use every part of it at both sizes. Then read the three files in `design/source`.
3. Build it all, test it, compare it with the design, and finish with the summary above.
