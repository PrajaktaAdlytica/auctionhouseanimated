import {test, expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("The salon can be toured by station or skipped to the collection", async ({page}) => {
  await page.goto("/o-nas");
  const walk = page.locator("#galeria");
  await expect(walk).toHaveClass(/walk/);
  for (const name of ["Gablota", "Szafir"]) {
    const step = walk.getByRole("link", {name, exact: true});
    await step.click();
    await expect(step).toHaveAttribute("aria-current", "step");
  }
  await walk.getByRole("link", {name: "Pomiń spacer"}).click();
  await expect(page.locator("#filozofia")).toBeFocused();
  await page.locator("#filozofia .action").click();
  await expect(page).toHaveURL("/kamienie-szlachetne");
});

test("Reduced motion keeps the mobile tour short and the text accessible", async ({page}) => {
  await page.setViewportSize({width: 320, height: 665});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/o-nas");
  await expect(page.locator("#galeria.walk")).toHaveCount(0);
  await expect(page.locator("#galeria h1")).toBeVisible();
  await expect(page.locator(".trail nav")).toBeHidden();
  await page.getByRole("link", {name: "Nasza filozofia"}).click();
  await expect(page.locator("#filozofia")).toBeInViewport();
});

test("The magnifier supports keyboard navigation, zoom, panning and focus return", async ({page}) => {
  await page.goto("/kamienie-szlachetne");
  const ruby = page.getByRole("link", {name: "Powiększ zdjęcie – Rubiny"});
  await ruby.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", {name: "Podgląd zdjęcia"});
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".viewer-title")).toHaveText("Rubiny");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".viewer-title")).toHaveText("Szafiry");
  const zoom = dialog.locator(".inspection-image");
  await zoom.focus();
  await page.keyboard.press("Space");
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(zoom.locator("img")).toHaveAttribute("style", /62% 50%/);
  await dialog.getByRole("button", {name: "Następne zdjęcie"}).click();
  await expect(zoom).toHaveAttribute("aria-pressed", "false");
  await expect(dialog.locator(".viewer-title")).toHaveText("Szmaragdy");
  await page.setViewportSize({width: 320, height: 640});
  await expect(zoom).toBeInViewport({ratio: 0.98});
  const audit = await new AxeBuilder({page}).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(ruby).toBeFocused();
});

test("The three collection rooms lead to the auction calendar and its enquiry", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/kamienie-szlachetne");
  for (const url of ["/high-jewellery", "/bizuteria-historyczna", "/aukcje"]) {
    await page.locator(".next-room a").click();
    await expect(page).toHaveURL(url);
    if (url === "/bizuteria-historyczna") await expect(page.locator(".era-ornament")).toHaveCount(3);
  }
  await page.locator('.auction-panel a[href*="temat=aukcje"]').first().click();
  await expect(page.locator("#topic")).toHaveValue("aukcje");
});

test("Supporting pages and unknown links offer a working return route", async ({page}) => {
  for (const [path, destination, status] of [
    ["/polityka-prywatnosci", "/kontakt", 200],
    ["/warunki-aukcji", "/aukcje", 200],
    ["/nieistniejaca-strona", "/", 404],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);
    await expect(page.locator("main h1")).toBeVisible();
    await page.locator("main .action").click();
    await expect(page).toHaveURL(destination);
  }
});

test("A script-free phone can navigate and never submits unprocessed form data", async ({browser, baseURL}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    viewport: {width: 390, height: 844},
  });
  try {
    const page = await context.newPage();
    await page.goto("/o-nas");
    await page.locator("summary.menu-toggle").click();
    await page.locator(".static-menu").getByRole("link", {name: "Kontakt"}).click();
    await expect(page).toHaveURL("/kontakt");
    await expect(page.getByText(/potrzebny jest JavaScript/)).toBeVisible();
    await expect(page.locator(".inquiry button")).toBeDisabled();
    await expect(page.locator("#email")).toBeHidden();
  } finally {
    await context.close();
  }
});

test("The arch, gemstones and necklace share one reversible scroll path", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/o-nas");
  const tour = page.locator("#galeria");
  await expect(tour).toHaveClass(/rendering|paper-scenes/);
  for (const [id, name] of [
    ["gablota", "Gablota"],
    ["szafir", "Szafir"],
    ["naszyjnik", "Naszyjnik"],
    ["art-deco", "Art déco"],
    ["gablota", "Gablota"],
  ]) {
    await page.locator("#" + id).evaluate((node) => node.scrollIntoView({behavior: "instant"}));
    await expect(tour.locator('[aria-current="step"]')).toHaveText(name);
  }
  await expect(page).toHaveURL("/o-nas");
  await tour.getByRole("link", {name: "Kamienie szlachetne"}).click();
  await expect(page).toHaveURL("/kamienie-szlachetne#kamienie");
  await expect(page.locator("#kamienie h1")).toBeInViewport();
  await page.locator(".next-room a").click();
  await expect(page).toHaveURL("/high-jewellery");
  await expect(page.locator('#galeria[data-entry="jewellery"]')).toBeInViewport();
  await page.locator("#down").click();
  await expect(page.locator("#galeria [aria-current=step]")).toHaveText("Szafir");
  await page.locator("#down").click();
  await expect(page.locator("#galeria [aria-current=step]")).toHaveText("Art déco");
  await page.locator("#down").click();
  await expect(page.locator("#bizuteria")).toBeFocused();
});
test("Masthead links land on the corresponding gallery frame", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/o-nas");
  for (const [path, stop] of [
    ["/kamienie-szlachetne", "Gablota"],
    ["/high-jewellery", "Naszyjnik"],
  ]) {
    await expect(page.locator("#galeria")).toHaveClass(/rendering|paper-scenes/);
    await page.locator('.desktop-nav a[href="' + path + '"]').click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("html[data-passage]")).toHaveCount(0);
    await expect(page.locator('#galeria [aria-current="step"]')).toHaveText(stop);
    await expect(page.locator(".room-title:visible")).toBeInViewport();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
});

test("A static collection keeps its editorial shortcut and has no scroll runway", async ({page}) => {
  await page.emulateMedia({reducedMotion: "reduce"});
  for (const [path, target] of [
    ["/kamienie-szlachetne", "kamienie"],
    ["/high-jewellery", "bizuteria"],
  ]) {
    await page.goto(path);
    await expect(page.locator("#galeria.walk")).toHaveCount(0);
    await expect(page.locator(".trail nav")).toBeHidden();
    await page.locator("#down").click();
    await expect(page.locator("#" + target)).toBeFocused();
    await expect(page.locator("#" + target + " h1")).toBeInViewport();
  }
});

test("A collector can walk from the necklace to reception without returning to the menu", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/high-jewellery");
  const tour = page.locator("#galeria");
  const art = tour.getByRole("link", {name: "Art déco", exact: true});
  await art.click();
  await expect(art).toHaveAttribute("aria-current", "step");
  await expect
    .poll(() =>
      page
        .locator(".camera-continuation")
        .evaluate((el) => Number((el as HTMLElement).style.getPropertyValue("--pass"))),
    )
    .toBeGreaterThan(0.98);
  await tour.getByRole("link", {name: "Wejdź do sali"}).click();
  for (const path of [
    "/bizuteria-historyczna",
    "/aukcje",
    "/sprzedaj-z-nami",
    "/kupuj-z-nami",
    "/ekspertyza",
    "/kontakt",
  ]) {
    await expect(page).toHaveURL(path);
    const room = page.locator('.wing-arrival[data-room="' + path + '"]');
    await expect(room).toBeInViewport({ratio: 0.98});
    await expect(page.locator("html[data-passage]")).toHaveCount(0);
    await expect
      .poll(() =>
        room.locator(".room-camera").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--pass"))),
      )
      .toBe(1);
    if (path !== "/kontakt") await room.locator(".wing-forward").click();
  }
  await page.locator(".wing-inspect").click();
  await expect(page.locator("#wiadomosc")).toBeFocused();
  await expect(page.locator("#topic")).toBeInViewport();
});

test("Doorways reverse with native scrolling and keep the current room when entering", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/bizuteria-historyczna");
  const gate = page.locator(".wing-door");
  const position = () =>
    gate.locator(".room-camera").evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--pass")));
  const approach = async (p: number) =>
    gate.evaluate(
      (el, p) =>
        scrollTo(
          0,
          scrollY + el.getBoundingClientRect().top + (el.clientHeight - el.firstElementChild!.clientHeight) * p,
        ),
      p,
    );
  await approach(0);
  await expect.poll(position).toBeLessThan(0.22);
  await approach(1);
  await expect.poll(position).toBeGreaterThan(0.98);
  await approach(0.5);
  await expect.poll(position).toBeCloseTo(0.59, 1);
  await gate.locator("a").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/aukcje");
  await expect(page.locator(".wing-arrival")).toBeInViewport();
  await page.locator(".wing-inspect").click();
  await expect(page.locator("#kalendarz")).toBeFocused();
  await page.locator('.auction-panel a[href*="temat=aukcje"]').first().click();
  await expect(page.locator("#topic")).toHaveValue("aukcje");
  await expect(page.locator(".wing-arrival")).toHaveCount(0);
});

test("The new rooms respect reduced motion and keep the reading links available", async ({page}) => {
  await page.setViewportSize({width: 320, height: 665});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/bizuteria-historyczna");
  const door = page.locator(".wing-door");
  expect(await door.evaluate((el) => el.clientHeight)).toBeLessThan(665);
  await page.locator(".wing-inspect").click();
  await expect(page.locator("#historia")).toBeFocused();
  await door.locator("a").click();
  await expect(page).toHaveURL("/aukcje");
  await expect(page.locator("html[data-passage]")).toHaveCount(0);
  await expect(page.locator(".wing-inspect")).toBeInViewport();
});
