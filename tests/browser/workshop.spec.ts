import { test, expect } from "@playwright/test";
test("all thirteen patterns render and keyboard alternatives change host state", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("article.scene")).toHaveCount(13);
  await page.getByRole("button", { name: "Continue →" }).click();
  await expect(page.locator(".diagnostics")).toContainText("press · completed");
  const mechanical = page.getByRole("button", { name: "Reserve your spot" });
  await mechanical.scrollIntoViewIfNeeded();
  const hit = await mechanical.boundingBox();
  await mechanical.hover();
  await page.mouse.down();
  await expect
    .poll(() =>
      mechanical
        .locator("span")
        .evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe("none");
  expect((await mechanical.boundingBox())?.y).toBe(hit?.y);
  await page.mouse.up();
  await page.getByRole("button", { name: "Yearly", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Yearly", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const homes = page.getByRole("region", { name: "Homes" });
  await homes.getByRole("button", { name: "Next" }).click();
  await expect(homes.getByRole("button", { name: "Previous" })).toBeEnabled();
  await homes.getByRole("button", { name: "Next" }).click();
  await expect(homes.getByRole("button", { name: "Next" })).toBeDisabled();
  await page.getByRole("button", { name: "Add room" }).click();
  await expect(page.getByRole("button", { name: "Room 4 ×" })).toBeVisible();
  await page.getByRole("button", { name: "Room 4 ×" }).click();
  await expect(page.getByRole("button", { name: "Room 4 ×" })).toHaveCount(0);
  await page.getByRole("slider", { name: "Confirmed progress" }).press("End");
  await expect(
    page.getByRole("progressbar", { name: "Profile completion" }),
  ).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("button", { name: "Toggle anticipation" }).click();
  await expect(page.locator(".anticipation-badge")).toBeVisible();
  await page.getByRole("button", { name: "Save home", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Save home", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Simulate rejection" }).click();
  await expect(
    page.getByRole("button", { name: "Save home", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await page
    .getByRole("button", { name: "Move item 1", exact: true })
    .press("ArrowDown");
  await expect(page.locator("[data-reorder-id]").nth(2)).toHaveAttribute(
    "data-reorder-id",
    "Kitchen",
  );
  await page.getByRole("button", { name: "Dismiss", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Restore notice" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirm milestone" }).click();
  await expect(page.locator(".reward-badge")).toContainText("100");
  expect(errors).toEqual([]);
});
test("keyboard opens nested surfaces and Escape restores focus in layer order", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const sheetTrigger = page.getByRole("button", { name: "Open sheet" });
  await sheetTrigger.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Home details" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Collapse sheet" })).toBeFocused();
  const menuTrigger = sheet.getByRole("button", { name: "Sheet options" });
  await menuTrigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Sheet options" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("button", { name: "Copy details" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await expect(menuTrigger).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(sheetTrigger).toBeFocused();
});

test("controlled popover reverses a sampled exit, then settles animated and reduced-motion closes", async ({ page }) => {
  const start = new Date("2026-12-30T00:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start.getTime() + 1000);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const trigger = page.getByRole("button", { name: "Home options" });
  const menu = page.getByRole("dialog", { name: "Home options" });
  const action = menu.getByRole("button", { name: "Save this home" });
  const opacity = () => menu.evaluate((element) => Number(getComputedStyle(element).opacity));
  await trigger.focus();
  await page.keyboard.press("Enter");
  await page.clock.runFor(1000);
  await expect(action).toBeFocused();
  expect(await opacity()).toBe(1);
  expect(await trigger.getAttribute("aria-expanded")).toBe("true");

  await page.keyboard.press("Escape");
  await page.clock.runFor(48);
  const exitOpacity = await opacity();
  expect(exitOpacity).toBeGreaterThan(0);
  expect(exitOpacity).toBeLessThan(1);
  const retained = await menu.elementHandle();
  expect(await trigger.getAttribute("aria-expanded")).toBe("true");
  // Reopen through the actual trigger while the controlled exit owns the DOM.
  await trigger.dispatchEvent("click");
  await page.clock.runFor(1000);
  expect(await opacity()).toBe(1);
  expect(await retained?.evaluate((element) => element.isConnected)).toBe(true);
  await expect(action).toBeFocused();

  await page.keyboard.press("Escape");
  await page.clock.runFor(1000);
  await expect(menu).toHaveCount(0);
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Enter");
  await page.clock.runFor(1000);
  await page.keyboard.press("Escape");
  await page.clock.runFor(48);
  expect(await opacity()).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  // With RAF paused, changing the policy must still remove the retained dialog.
  await expect(menu).toHaveCount(0);
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await page.clock.runFor(1);
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(action).toBeFocused();
  expect(await opacity()).toBe(1);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});
test("morph reverses, lands, and returns focus under live reduced motion", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Spatial & media", exact: true })
    .click();
  const trigger = page.getByRole("button", { name: /fullscreen Source/ });
  await trigger.click();
  await page.getByRole("button", { name: "Reverse now" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const rect = await page.getByRole("dialog").boundingBox();
  expect(rect?.x).toBe(0);
  expect(rect?.y).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("video keeps its player, parent, source and time through route and browser Back", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: "Spatial & media", exact: true })
    .click();
  await page.getByRole("button", { name: "Show inline video" }).click();
  const video = page.getByTestId("persistent-video");
  await video.evaluate(async (element) => {
    const player = element as HTMLVideoElement;
    await player.play();
    (window as any).__player = player;
    (window as any).__parent = player.parentElement;
    (window as any).__src = player.currentSrc;
    (window as any).__reloads = 0;
    for (const event of ["loadstart", "emptied"]) {
      player.addEventListener(event, () => (window as any).__reloads++);
    }
  });
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0.1);
  const routeTrigger = page.getByRole("button", { name: "Open video route" });
  await routeTrigger.click();
  await expect(page).toHaveURL(/listing\/demo/);
  await expect(page.getByRole("dialog")).toBeVisible();
  // Visibility starts at the source card. Wait for the expanded player to land
  // before testing tab order: clipping can hide it during the opening spring.
  await expect.poll(() => page.getByRole("dialog").evaluate(element =>
    Math.abs(element.getBoundingClientRect().width - window.innerWidth),
  )).toBeLessThan(1);
  await expect(video).toBeVisible();
  expect(
    await video.evaluate((element) => element.closest('[aria-hidden="true"]')),
  ).toBeNull();
  await page.getByRole("button", { name: "Close", exact: true }).focus();
  await page.keyboard.press("Shift+Tab");
  for (
    let attempt = 0;
    attempt < 8 &&
    !(await video.evaluate((element) => document.activeElement === element));
    attempt++
  ) {
    await page.keyboard.press("Shift+Tab");
  }
  await expect(video).toBeFocused();
  // Chromium native video controls can consume Escape internally. The named
  // surface close control remains keyboard reachable outside that native UI.
  await page.getByRole("button", { name: "Close", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await routeTrigger.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/listing\/demo/);
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(routeTrigger).toBeFocused();

  expect(
    await video.evaluate(
      (element) =>
        element === (window as any).__player &&
        element.parentElement === (window as any).__parent &&
        (element as HTMLVideoElement).currentSrc === (window as any).__src &&
        (window as any).__reloads === 0,
    ),
  ).toBe(true);
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0.2);
  expect(
    await video.evaluate((element) => (element as HTMLVideoElement).paused),
  ).toBe(false);
});

test("lab desktop and mobile visual artifacts", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium");
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("article.scene")).toHaveCount(13);
  await page.screenshot({
    path: testInfo.outputPath("motion-lab-desktop.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("motion-lab-mobile.png"),
    fullPage: true,
  });
});

test("100 reduced-motion morph cycles release global listeners and overlays", async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    const add = EventTarget.prototype.addEventListener;
    const remove = EventTarget.prototype.removeEventListener;
    const ids = new WeakMap<object, number>();
    const active = new Set<string>();
    let nextId = 0;
    const key = (target: EventTarget, type: string, callback: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) => {
      if ((target !== window && target !== document) || !callback) return null;
      if (typeof options === "object" && options.once) return null;
      if (!ids.has(callback)) ids.set(callback, ++nextId);
      return `${target === window ? "window" : "document"}:${type}:${typeof options === "boolean" ? options : !!options?.capture}:${ids.get(callback)}`;
    };
    EventTarget.prototype.addEventListener = function(type, callback, options) {
      const id = key(this, type, callback, options);
      if (id) active.add(id);
      return add.call(this, type, callback, options);
    };
    EventTarget.prototype.removeEventListener = function(type, callback, options) {
      const id = key(this, type, callback, options);
      if (id) active.delete(id);
      return remove.call(this, type, callback, options);
    };
    (window as any).__motionGlobalListeners = () => [...active].sort();
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Spatial & media", exact: true }).click();
  const trigger = page.getByRole("button", { name: /fullscreen Source/ });
  const cycle = async () => {
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Reverse now" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  };
  // Warm lazy event registration before comparing lifecycle cleanup.
  await cycle();
  const baseline = await page.evaluate(() => ({
    listeners: (window as any).__motionGlobalListeners(),
    guards: document.querySelectorAll('[data-radix-focus-guard]').length,
  }));
  for (let cycleIndex = 0; cycleIndex < 100; cycleIndex++) await cycle();
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => (window as any).__motionGlobalListeners())).toEqual(baseline.listeners);
  expect(await page.locator('[data-radix-focus-guard]').count()).toBe(baseline.guards);
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running").length)).toBe(0);
});
