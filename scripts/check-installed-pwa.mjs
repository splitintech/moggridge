import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { preview } from "vite";

const standalone = (page) =>
  page.evaluate(() => matchMedia("(display-mode: standalone)").matches);

async function windowForPage(cdp, page) {
  const session = await page.context().newCDPSession(page);
  try {
    const { targetInfo } = await session.send("Target.getTargetInfo");
    const { windowId } = await cdp.send("Browser.getWindowForTarget", {
      targetId: targetInfo.targetId,
    });
    return windowId;
  } finally {
    await session.detach();
  }
}

async function checkPointerDismissal(app) {
  const notice = app.getByText("Drag notice to dismiss");
  const bounds = await notice.boundingBox();
  assert.ok(bounds);
  const x = bounds.x + 20;
  const y = bounds.y + bounds.height / 2;
  await app.mouse.move(x, y);
  await app.mouse.down();
  await app.mouse.move(x + 160, y, { steps: 16 });
  await expect.poll(async () => (await notice.boundingBox())?.x ?? 0).toBeGreaterThan(bounds.x + 65);
  await app.mouse.up();
  await expect(notice).toHaveCount(0);
  await expect(app.getByText("Notice dismissed")).toBeVisible();
}

async function checkMediaContinuity(app) {
  const video = app.getByTestId("continuity-player");
  const player = await video.elementHandle();
  assert.ok(player);
  const parent = await player.evaluateHandle((element) => element.parentElement);
  const playbackTime = () => video.evaluate((element) => element.currentTime);
  const expectLanding = (slotId) => expect.poll(() => video.evaluate((element, id) => {
    const slot = document.querySelector(`[data-media-slot="${id}"]`).getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return Math.max(...["x", "y", "width", "height"].map((key) => Math.abs(rect[key] - slot[key])));
  }, slotId)).toBeLessThan(2);
  await expectLanding("inline");
  await app.getByRole("button", { name: "Play video" }).click();
  await expect.poll(playbackTime).toBeGreaterThan(0.1);
  const source = await video.evaluate((element) => element.currentSrc);
  const beforeDismissal = await playbackTime();
  const inlineTop = await video.evaluate((element) => element.getBoundingClientRect().top);
  await checkPointerDismissal(app);
  await expectLanding("inline");
  assert.notEqual(await video.evaluate((element) => element.getBoundingClientRect().top), inlineTop);
  await expect.poll(playbackTime).toBeGreaterThan(beforeDismissal + 0.05);

  for (const [control, slot] of [["Expand video", "expanded"], ["Return video", "inline"]]) {
    const before = await playbackTime();
    await app.getByRole("button", { name: control }).click();
    await expectLanding(slot);
    await expect.poll(playbackTime).toBeGreaterThan(before + 0.05);
    assert.equal(await video.evaluate((element, original) => element === original, player), true);
    assert.equal(await video.evaluate((element, original) => element.parentElement === original, parent), true);
    assert.equal(await video.evaluate((element) => element.currentSrc), source);
    assert.equal(await video.evaluate((element) => element.paused), false);
    await expect(app.locator("video")).toHaveCount(1);
  }
}

export async function checkInstalledPWA(root) {
  const server = await preview({ root, preview: { host: "127.0.0.1", port: 0 } });
  const { port } = server.httpServer.address();
  const startURL = `http://127.0.0.1:${port}/`;
  const manifestId = new URL("motion-consumer", startURL).href;

  const desktop = join(root, "os", "Desktop");
  const config = join(root, "os", "config");
  mkdirSync(desktop, { recursive: true });
  mkdirSync(config, { recursive: true });
  writeFileSync(join(config, "user-dirs.dirs"), `XDG_DESKTOP_DIR="${desktop}"\n`);
  let context;
  try {
    context = await chromium.launchPersistentContext(join(root, "chromium-profile"), {
      headless: false,
      env: {
        ...process.env,
        XDG_CONFIG_HOME: config,
        XDG_DATA_HOME: join(root, "os", "data"),
        XDG_CACHE_HOME: join(root, "os", "cache"),
      },
    });
    const browser = context.browser();
    assert.ok(browser, "Expected a Chromium browser session");
    const cdp = await browser.newBrowserCDPSession();
    const tab = context.pages()[0] ?? await context.newPage();
    await tab.goto(startURL);
    assert.equal(await standalone(tab), false);
    const browserWindow = await windowForPage(cdp, tab);

    await cdp.send("PWA.install", { manifestId, installUrlOrBundleUrl: startURL });
    let app;
    try {
      // CDP skips the Chrome install dialog, including its display-mode choice.
      await cdp.send("PWA.changeAppUserSettings", { manifestId, displayMode: "standalone" });
      const { targetId } = await cdp.send("PWA.launch", { manifestId });
      const { windowId: appWindow } = await cdp.send("Browser.getWindowForTarget", { targetId });
      assert.notEqual(appWindow, browserWindow);
      // PWA.launch identifies the tab target; Playwright attaches to its page target.
      await expect.poll(async () => {
        for (const page of context.pages()) {
          if (page !== tab && page.url() === startURL && await windowForPage(cdp, page) === appWindow) {
            app = page;
            return true;
          }
        }
        return false;
      }, { timeout: 10000, message: "Find the React page in the launched app window" }).toBe(true);
      await expect(app).toHaveURL(startURL);
      await expect.poll(() => standalone(app)).toBe(true);

      const trigger = app.getByRole("button", { name: "Open options" });
      const dialog = app.getByRole("dialog", { name: "Motion options" });
      await trigger.focus();
      for (const key of ["Enter", "Space"]) {
        await app.keyboard.press(key);
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(dialog.getByRole("button", { name: "Confirm options" })).toBeFocused();
        await app.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).toBeFocused();
      }
      await checkMediaContinuity(app);
    } finally {
      await cdp.send("PWA.uninstall", { manifestId });
    }
    await expect.poll(() => app.isClosed()).toBe(true);
    await assert.rejects(
      cdp.send("PWA.launch", { manifestId }),
      (error) => error.message.endsWith(`Failed to launch ${manifestId}`),
    );
    console.log(`Chromium ${browser.version()}: installed packed React 19 PWA, launched a standalone window, checked keyboard popover and focus, pointer dismissal, advancing media continuity, and uninstalled the app`);
  } finally {
    try {
      await context?.close();
    } finally {
      await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
    }
  }
}
