import { expect, test, type Page } from "@playwright/test";

const pages = ["/", "/privacy", "/terms", "/support"];

async function noSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

test.describe("Peekit site", () => {
  test("download buttons are on the first screen and come first", async ({
    page,
  }) => {
    await page.goto("/");
    const windows = page.locator('#duo [data-dl="windows"]');
    const play = page.locator('#duo [data-dl="play"]');
    await expect(windows).toBeVisible();
    await expect(play).toBeVisible();
    const winBox = await windows.boundingBox();
    const playBox = await play.boundingBox();
    const heading = await page.locator("#top h1").boundingBox();
    expect(winBox && playBox && heading).toBeTruthy();
    expect(winBox!.y).toBeGreaterThan(heading!.y);
    expect(playBox!.y + playBox!.height).toBeLessThan(
      page.viewportSize()!.height,
    );
    const first = await page.evaluate(() => {
      const duo = document.querySelector("#duo");
      const buttons = [...(duo?.querySelectorAll("[data-dl]") ?? [])];
      return buttons.map((button) => button.getAttribute("data-dl"));
    });
    expect(first).toEqual(["windows", "play"]);
    if (page.viewportSize()!.width <= 820) {
      expect(playBox!.y).toBeLessThan(winBox!.y);
    }
  });

  test("empty download links show the coming-soon message", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator('#duo [data-dl="windows"]').click();
    await expect(page.locator("#note")).toHaveText(
      "Peekit for Windows isn’t out yet. It’s coming soon.",
    );
    await page.locator('#duo [data-dl="play"]').click();
    await expect(page.locator("#note")).toHaveText(
      "Peekit for Google Play isn’t out yet. It’s coming soon.",
    );
    await expect(page.locator('#duo [data-dl="windows"] span')).toHaveText(
      "Download for Windows",
    );
    await expect(page.locator('#duo [data-dl="play"] span')).toHaveText(
      "Get it on Google Play",
    );
  });

  test("searching deposit, opening a video and a photo, and an unknown word", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator("#try").scrollIntoViewIfNeeded();
    await page.locator("#q").fill("deposit");
    await expect(page.locator(".shot.hit").first()).toBeVisible();
    await expect(page.locator("#miss")).not.toHaveClass(/on/);
    const video = page.locator(".shot.hit").filter({ hasText: "00:" }).first();
    await video.click();
    await expect(page.locator("#land")).toBeVisible();
    await expect(page.locator("#land canvas")).toBeVisible();
    await expect(page.locator("#land p")).toContainText("deposit");
    await page.keyboard.press("Escape");
    await expect(page.locator("#land")).toBeHidden();
    const photo = page.getByRole("button", {
      name: "Play Photo of the lease.jpg",
    });
    await photo.click();
    await expect(page.locator("#land")).toBeVisible();
    await expect(page.locator("#land canvas")).toBeHidden();
    await expect(page.locator("#say")).toContainText("Found in a photo");
    await page.keyboard.press("Escape");
    await page.locator("#wipe").click();
    await page.locator("#q").fill("zzzz-not-a-word");
    await expect(page.locator("#miss")).toHaveClass(/on/);
    await expect(page.locator("#miss")).toHaveText(
      "Not in these eight samples. Try “deposit”.",
    );
  });

  test("typing during animation, clearing, and closing a result", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator("#try").scrollIntoViewIfNeeded();
    await page.locator("#q").click();
    await page.locator("#q").pressSequentially("dep", { delay: 20 });
    await page.locator("#q").fill("password");
    await expect(page.locator(".shot.hit")).toHaveCount(1);
    await page.locator(".shot.hit").click();
    await expect(page.locator("#land")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#land")).toBeHidden();
    await page.locator("#wipe").click();
    await expect(page.locator("#q")).toHaveValue("");
    await expect(page.locator("#land")).toBeHidden();
  });

  test("switch, questions, moving window and pause work with mouse and keyboard", async ({
    page,
  }) => {
    await page.goto("/");
    const pause = page.locator("#halt");
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(pause).toHaveAttribute("aria-label", "Play the animation");
    await pause.focus();
    await page.keyboard.press("Enter");
    await expect(pause).toHaveAttribute("aria-label", "Pause the animation");

    await page.locator("#asks").scrollIntoViewIfNeeded();
    const question = page.locator("#asks ol button").nth(1);
    await question.click();
    await expect(question).toHaveAttribute("aria-pressed", "true");
    await page.locator("#asks ol button").nth(2).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#asks ol button").nth(2)).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.locator("#private").scrollIntoViewIfNeeded();
    const fly = page.locator("#fly");
    await fly.click();
    await expect(fly).toHaveAttribute("aria-checked", "true");
    await fly.focus();
    await page.keyboard.press(" ");
    await expect(fly).toHaveAttribute("aria-checked", "false");

    await page.locator("#price").scrollIntoViewIfNeeded();
    await page.locator("#rec button").click();
    await expect(page.locator("#rec span")).toHaveText(
      "New one in. It’s free too.",
    );
    await page.locator("#rec button").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#rec span")).toHaveText(
      "New one in. It’s free too.",
    );
  });

  test("reduced motion still works", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator('#duo [data-dl="windows"]')).toBeVisible();
    await expect(page.locator("#halt")).toBeHidden();
    await page.locator("#q").fill("deposit");
    await expect(page.locator(".shot.hit").first()).toBeVisible();
  });

  test("pages work without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#top h1")).toHaveText(
      /Search\s+inside\s+videos\s+and\s+photos/,
    );
    await expect(page.locator('#duo [data-dl="windows"]')).toBeVisible();
    await expect(page.locator('#duo [data-dl="play"]')).toBeVisible();
    await expect(page.locator(".noscript-samples")).toBeVisible();
    await page.goto("/privacy");
    await expect(page.locator("h1")).toHaveText("Privacy policy");
    // Google Play checks this page, so nothing may be left to fill in.
    for (const path of pages) {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      expect(text, path).not.toMatch(/\[[A-Z ]{4,}/);
    }
    await context.close();
  });

  test("no console errors, broken links or sideways scrolling", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    for (const path of pages) {
      const response = await page.goto(path);
      expect(response?.ok() || path === "/missing-page").toBeTruthy();
      await noSidewaysScroll(page);
      const hrefs = await page.$$eval("a[href]", (links) =>
        links
          .map((link) => (link as HTMLAnchorElement).getAttribute("href") || "")
          .filter((href) => href.startsWith("/")),
      );
      for (const href of hrefs) {
        const check = await page.request.get(href);
        expect(check.ok(), href).toBeTruthy();
      }
    }
    expect(errors).toEqual([]);
    const missing = await page.goto("/this-page-is-not-here");
    expect(missing?.status()).toBe(404);
    await expect(page.locator("h1")).toContainText("This page isn’t here");
  });
});
