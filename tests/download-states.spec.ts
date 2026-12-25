import { expect, test } from "@playwright/test";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join } from "node:path";

const outDir = "dist-download-states";

function run(command: string, args: string[], env: NodeJS.ProcessEnv) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
      stdio: "inherit",
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else
        reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

function serve(root: string, port: number) {
  const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
  };
  const server = createServer((request, response) => {
    const url = new URL(request.url || "/", `http://127.0.0.1:${port}`);
    let file = join(root, url.pathname === "/" ? "index.html" : url.pathname);
    if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;
    if (!existsSync(file) && existsSync(join(file, "index.html"))) {
      file = join(file, "index.html");
    }
    if (!existsSync(file)) {
      response.writeHead(404);
      response.end("missing");
      return;
    }
    response.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
    });
    response.end(readFileSync(file));
  });
  return new Promise<Server>((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

test.describe("filled download links", () => {
  test("play test, store and computer links show the right label and action", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "computer");
    test.setTimeout(120000);

    await run("npx", ["astro", "build", "--outDir", outDir], {
      PEEKIT_PLAY: "",
      PEEKIT_PLAY_TEST: "https://example.com/android-test",
      PEEKIT_WINDOWS: "https://example.com/windows",
      PEEKIT_MAC: "https://example.com/mac",
    });
    const server = await serve(join(process.cwd(), outDir), 4323);
    try {
      await page.goto("http://127.0.0.1:4323/");
      const play = page.locator('#duo [data-dl="play"]');
      const windows = page.locator('#duo [data-dl="windows"]');
      const mac = page.locator('#top [data-dl="mac"]');
      await expect(play.locator("span")).toHaveText("Join the Android test");
      await expect(play).toHaveAttribute(
        "href",
        "https://example.com/android-test",
      );
      await expect(windows.locator("span")).toHaveText("Download for Windows");
      await expect(windows).toHaveAttribute(
        "href",
        "https://example.com/windows",
      );
      await expect(mac).toHaveAttribute("href", "https://example.com/mac");
      await expect(page.locator('#dock [data-dl="play"] span')).toHaveText(
        "Android test",
      );
    } finally {
      server.close();
    }

    await run("npx", ["astro", "build", "--outDir", outDir], {
      PEEKIT_PLAY: "https://play.google.com/store/apps/details?id=peekit",
      PEEKIT_PLAY_TEST: "https://example.com/android-test",
      PEEKIT_WINDOWS: "https://example.com/windows",
      PEEKIT_MAC: "https://example.com/mac",
    });
    const live = await serve(join(process.cwd(), outDir), 4324);
    try {
      await page.goto("http://127.0.0.1:4324/");
      const play = page.locator('#duo [data-dl="play"]');
      await expect(play.locator("span")).toHaveText("Get it on Google Play");
      await expect(play).toHaveAttribute(
        "href",
        "https://play.google.com/store/apps/details?id=peekit",
      );
    } finally {
      live.close();
    }
  });
});
