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
    } finally {
      await cdp.send("PWA.uninstall", { manifestId });
    }
    await expect.poll(() => app.isClosed()).toBe(true);
    await assert.rejects(
      cdp.send("PWA.launch", { manifestId }),
      (error) => error.message.endsWith(`Failed to launch ${manifestId}`),
    );
    console.log(`Chromium ${browser.version()}: installed packed React 19 PWA, launched a standalone window, checked keyboard popover and focus, and uninstalled the app`);
  } finally {
    try {
      await context?.close();
    } finally {
      await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
    }
  }
}
