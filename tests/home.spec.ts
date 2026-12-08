import {test, expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Grand Doors, gallery and footer form a single scroll journey", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/");
  await expect(page.locator("#site")).toHaveAttribute("inert", "");
  await expect(page.getByRole("button", {name: "Otwórz drzwi"})).toBeVisible();
  const result = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect.soft(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await page.mouse.wheel(0, 640);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".entry")).toBeHidden();
  await expect(page.locator("#tresc")).toBeFocused();
  await expect(page.getByRole("heading", {level: 1})).toBeInViewport();
  await page.getByRole("link", {name: "Wróć na górę"}).click();
  await expect(page.locator(".header")).toBeInViewport();
  await expect(page.locator(".entry")).toBeHidden();
  await page.locator(".house-portrait a").click();
  await expect(page).toHaveURL(/o-nas$/);
  await page.locator(".logo").click();
  await expect(page).toHaveURL("/");
  await expect(page.locator(".entry")).toBeHidden();
  await expect(page.locator(".header")).toBeInViewport();
});

test("The door button completes, then the auction enquiry selects the correct topic", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/");
  await expect(page.locator("#site")).toHaveAttribute("inert", "");
  await page.getByRole("button", {name: "Otwórz drzwi"}).click();
  await expect(page.locator(".entry")).toBeHidden({timeout: 7500});
  await expect(page.locator(".hero")).toBeInViewport();
  await page.locator(".sale-copy a").click();
  await expect(page).toHaveURL(/kontakt\?temat=aukcje$/);
  await expect(page.locator("#topic")).toHaveValue("aukcje");
});

test("Reduced motion bypasses the doors and keeps all three service paths usable", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/");
  await expect(page.locator(".entry")).toBeHidden();
  await expect(page.locator(".hero")).toBeInViewport();
  for (const width of [320, 390, 768, 800, 1024, 1280, 1440]) {
    await page.setViewportSize({width, height: 860});
    const service = page.getByRole("radiogroup");
    const option = service.getByRole("radio", {name: "Kupuj z nami"});
    await expect
      .poll(() =>
        page.evaluate(() =>
          Math.abs(
            document.documentElement.scrollHeight -
              (document.querySelector("footer")!.getBoundingClientRect().bottom + scrollY),
          ),
        ),
      )
      .toBeLessThan(2);
    await option.check();
    await option.focus();
    for (const route of ["/kupuj-z-nami", "/sprzedaj-z-nami", "/ekspertyza"]) {
      const action = page.locator(".service-text a:visible");
      await expect(action).toHaveCount(1);
      await expect(action).toHaveAttribute("href", route);
      const bounds = await service.evaluate((el) => ({w: el.clientWidth, full: el.scrollWidth}));
      expect.soft(bounds.full, "Service menu at " + width).toBeLessThanOrEqual(bounds.w + 1);
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), "Width at " + width)
        .toBe(width);
      await page.keyboard.press("ArrowRight");
    }
  }
  await page.getByRole("radio", {name: "Ekspertyza"}).check();
  await page.locator(".service-text a:visible").click();
  await expect(page).toHaveURL(/ekspertyza$/);
});

test("No script fallback keeps the Polish homepage and service controls accessible", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({javaScriptEnabled: false, baseURL});
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".entry")).toBeHidden();
    await expect(page.locator(".hero")).toBeInViewport();
    await page.getByRole("radio", {name: "Sprzedaj z nami"}).check();
    await expect(page.locator(".service-text a:visible")).toHaveAttribute("href", "/sprzedaj-z-nami");
    await page.keyboard.press("End");
    await expect(page.locator("footer")).toBeInViewport();
  } finally {
    await context.close();
  }
});

test("Portrait touch screens keep the continuous entrance without a WebGL startup", async ({browser, baseURL}) => {
  const context = await browser.newContext({
    baseURL, hasTouch: true, isMobile: true, viewport: {width: 390, height: 844}, deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#site")).toHaveAttribute("inert", "");
    await page.evaluate(() => scrollTo(0, innerHeight * 0.9));
    await expect(page.locator("#gate")).toHaveCSS("visibility", "hidden");
    await expect(page.locator(".room .wall")).toBeInViewport();
    await expect(page.locator(".room")).not.toHaveClass(/live/);
    await page.getByRole("button", {name: "Pomiń"}).tap();
    await expect(page.locator(".hero")).toBeInViewport();
    await expect(page.locator(".entry")).toBeHidden();
  } finally {
    await context.close();
  }
});
