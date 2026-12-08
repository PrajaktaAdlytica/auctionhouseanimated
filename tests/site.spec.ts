import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import content from "../content/pages.pl.json";

const widths = [1440,1024,768,390,320];
for (const entry of content.pages) {
  test(entry.route + " layout, assets, destinations and accessibility", async ({page}) => {
    await page.setViewportSize({width:1440,height:940});
    const response = await page.goto(entry.route);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("html")).toHaveAttribute("lang","pl");
    if (entry.route === "/") await page.getByRole("button",{name:"Pomiń"}).click();
    await expect(page.locator("h1")).toHaveText(entry.copy_pl[1]);
    for(const href of Object.values(entry.cta_routes)) {
      if(href.startsWith("/")) expect(await page.locator('main a[href="'+href+'"]').count()).toBeGreaterThan(0);
    }
    for (const width of widths) {
      await page.setViewportSize({width,height:940});
      await page.evaluate(async()=>{
        await document.fonts.ready;
        document.querySelectorAll("img").forEach(img=>{img.loading="eager"});
      });
      await expect.poll(()=>page.evaluate(()=>Array.from(document.images).every(i=>i.complete && i.naturalWidth>0))).toBeTruthy();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth), "Overflow at "+width).toBe(width);
      expect(await page.locator("header").innerText(), "Visible menu markup at " + width).not.toMatch(/<style>|<details\b/);
      if(process.env.SCREEN_DIR) {
        await page.screenshot({path:process.env.SCREEN_DIR+"/"+entry.id+"-"+width+".jpg",fullPage:true,quality:82});
      }
      if(width===1440 || width===390) {
        const result = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
        expect.soft(result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),"axe at "+width).toEqual([]);
      }
    }
  });
}

test("mobile menu, user journeys and safe preview", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.getByRole("button",{name:"Pomiń"}).click();
  const toggle = page.getByRole("button",{name:"Otwórz menu"});
  await toggle.click();
  await expect(page.locator("dialog")).toBeVisible();
  await expect(page.locator(".menu-group")).toHaveCount(3);
  const mobileLinks=await page.locator("dialog nav a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
  expect(mobileLinks.sort()).toEqual(["/",...content.nav.map(item=>item.href)].sort());
  if(process.env.SCREEN_DIR) await page.screenshot({path:process.env.SCREEN_DIR+"/menu.png"});
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await page.locator('.hero a[href="/sprzedaj-z-nami"]').click();
  await page.locator('main a[href*="temat=sprzedaz"]').click();
  await expect(page.locator("#topic")).toHaveValue("sprzedaz");
  const check=page.getByRole("button",{name:"Sprawdź formularz"});
  await check.click();
  await expect(page.locator("#email")).toBeFocused();
  await page.locator("#email").fill("test@example.com");
  await page.locator("#message").fill("Pytanie o biżuterię.");
  const requests:string[]=[];
  page.on("request",r=>{if(r.url().includes("/api/contact")) requests.push(r.url())});
  await check.click();
  await expect(page.getByRole("status")).toContainText("Dane są poprawne");
  expect(requests).toEqual([]);
  await toggle.click();
  await page.locator('dialog a[href="/aukcje"]').click();
  await page.locator('main a[href="/kupuj-z-nami"]').click();
  await page.locator('main a[href*="temat=zakup"]').click();
  await expect(page.locator("#topic")).toHaveValue("zakup");
  for (const topic of ["ekspertyza","aukcje","inne","unknown","constructor"]) {
    await page.goto("/kontakt?temat="+topic);
    await expect(page.locator("#topic")).toHaveValue(["unknown","constructor"].includes(topic) ? "" : topic);
  }
});

test("Emerald Nocturne hero composition and collection links",async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  for (const width of [1384,389,320,768,1024,1920]) {
    await page.setViewportSize({width,height:887});
    await page.goto("/");
    await page.evaluate(async()=>{ await document.fonts.ready; await document.querySelector<HTMLImageElement>(".hero img")?.decode(); });
    const hero = page.locator(".hero");
    expect(await hero.locator("img").evaluate(img=>(img as HTMLImageElement).currentSrc)).toContain(width<768?"01-emerald-mobile":"01-emerald-");
    expect(await hero.locator("img").evaluate(img=>getComputedStyle(img).animationName)).toBe("none");
    const title = hero.locator("h1");
    const lines=await title.evaluate(el=>el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight));
    if(process.env.SCREEN_DIR) await page.screenshot({path:process.env.SCREEN_DIR+"/hero-"+width+".png"});
    expect.soft(lines,"Hero heading at "+width).toBeCloseTo(2,1);
    if(width>=768){
      const edge=await title.evaluate(el=>{
        const r=document.createRange();
        r.selectNodeContents(el);
        return Math.max(...Array.from(r.getClientRects()).filter(rec=>rec.height>0 && rec.width<el.clientWidth-1).map(rec=>rec.right));
      });
      expect.soft(edge,"Headline clear of ring at "+width).toBeLessThan(width*.515);
    }
    const index=page.locator(".specialties .gallery");
    await expect(page.locator(".collection-index")).toHaveCount(0);
    await expect(index.getByRole("link")).toHaveCount(3);
    const destinations=await index.getByRole("link").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
    expect(destinations).toEqual(["/kamienie-szlachetne","/high-jewellery","/bizuteria-historyczna"]);
  }
  await page.locator(".specialties").getByRole("link",{name:"High Jewellery"}).click();
  await expect(page).toHaveURL(/high-jewellery$/);
});

test("collection feature, links and footer at intermediate sizes", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  for(const width of [320,375,430,639,640,720,768,899,1023,1024,1181,1366,1600]){
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth),"Overflow at "+width).toBe(width);
    const gallery = page.locator(".specialties .gallery");
    const history = gallery.getByRole("link",{name:"Biżuteria historyczna"});
    if(width<1024){
      const frame=await gallery.boundingBox(), card=await history.boundingBox();
      expect(card?.width).toBeCloseTo(frame!.width,0);
    }
    for(const card of await gallery.locator("a").all()){
      const photo=await card.locator("img").boundingBox();
      expect(photo!.width/photo!.height).toBeLessThan(1.8);
    }
  }
  for(const route of ["/kamienie-szlachetne","/high-jewellery","/bizuteria-historyczna"]){
    await page.locator('.specialties .gallery a[href="'+route+'"]').click();
    await expect(page).toHaveURL(route);
    await page.locator(".footer-brand").click();
    await expect(page).toHaveURL("/");
  }
  await page.locator("footer").getByRole("link",{name:"Kontakt"}).click();
  await expect(page).toHaveURL("/kontakt");
  await expect(page.locator("#topic")).toHaveValue("");
});
