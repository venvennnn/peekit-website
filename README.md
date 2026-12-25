# Peekit website

This is the public website for Peekit, the app that searches inside videos and photos. Everything on the site is static. There is no tracking, no cookies and no outside fonts.

## Change the settings

Open `src/config.ts`. That file holds the site address, download links, price, email, developer name, payment provider and the “last updated” date.

| Setting           | What to put there                                           |
| ----------------- | ----------------------------------------------------------- |
| `url`             | The full site address, such as `https://example.com`        |
| `links.play`      | The Google Play page, once the app is live                  |
| `links.playTest`  | The closed-test link or sign-up form, while you are testing |
| `links.windows`   | The Windows download or Microsoft Store page                |
| `links.mac`       | The Mac download                                            |
| `price`           | The one-time unlock price                                   |
| `email`           | The support email                                           |
| `developer`       | Your legal or developer name                                |
| `paymentProvider` | The computer payment provider                               |
| `updated`         | The date on the legal pages                                 |

While a download link is empty, the button still shows. Clicking it says that version isn’t out yet.

If `play` is empty and `playTest` is filled in, the Google Play button becomes “Join the Android test”.

For Google Play, keep the plain button until the app is live. The devices section has a marked place for Google’s official badge. Do not draw or imitate that badge.

The refunds draft still uses `[REFUND PERIOD]`. The privacy page still uses `[HOSTING PROVIDER]` and a `[CHECK BEFORE LAUNCH: …]` note.

## Run the site

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open the address Astro prints.

Other commands:

```bash
npm run build
npm test
npm run lint
```

`npm test` builds the production site and checks it in a browser.

## Put it on Vercel

1. Push this repository to GitHub.
2. In Vercel, import the repository.
3. Leave the framework as Astro. The build command is `npm run build` and the output folder is `dist`.
4. After the first deploy, put the real address in `src/config.ts` as `url`, then deploy again.

`design/` is only a reference. It is not part of the live site.

## Pages

- `/` home
- `/privacy` privacy policy
- `/terms` draft terms
- `/refunds` draft refunds
- `/support` draft support
