import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { start, stop, wait } from "./helpers.mjs";
const base = "http://127.0.0.1:4173/";
let browser, frontend;
const pages = ["home","about","services","packages","doorstep","pickup","portfolio","contact","service/regular-maintenance","login","register"];
try {
  // Public animations work without a running API or PostgreSQL.
  frontend = start(["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"]);
  await wait(base);
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH,args:["--no-sandbox"]}: {});
  const page = await browser.newPage({viewport:{width:1440,height:850},reducedMotion:"no-preference"});
  const errors = [];
  page.on("pageerror", err=>errors.push(err.message));
  const visit = async route => {
    await page.goto(base+"#"+route);
    await page.locator(".af h1").waitFor();
    await page.waitForFunction(()=>document.querySelectorAll("[data-ecc-reveal]").length>0);
    await page.waitForTimeout(100);
  };
  for(const route of pages) {
    await visit(route);
    const pending = page.locator('[data-ecc-reveal="pending"]');
    assert.ok(await pending.count()>0, route+" has below-fold reveals");
    const below = await page.evaluate(()=>Array.from(document.querySelectorAll('[data-ecc-reveal="pending"]')).filter(el=>el.getBoundingClientRect().top>innerHeight+20).map(el=>getComputedStyle(el).opacity));
    assert.ok(below.length && below.every(opacity=>opacity==="0"),route+" below-fold items start hidden: "+below.join(","));
    // Scroll each target into view, simulating progressive exploration of the page.
    const total = await page.locator("[data-ecc-reveal]").count();
    for(let i=0; i<total+2 && await pending.count(); i++) {
      await pending.first().evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
      await page.waitForTimeout(60);
    }
    assert.equal(await pending.count(),0,route+" revealed every element");
    await page.waitForTimeout(1000);
    assert.equal(await page.locator('[data-ecc-reveal="shown"]').first().evaluate(el=>getComputedStyle(el).opacity),"1");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1440,route+" desktop overflow");
    const hero = page.locator(".af-hero,.sd-hero");
    if(await hero.count()) assert.equal(await hero.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(13, 13, 14)",route+" original black");
  }
  for(const width of [1920,1440,768,375,320]) {
    await page.setViewportSize({width,height:850});
    await visit("service/regular-maintenance");
    await page.evaluate(()=>scrollTo(0,0));
    await page.waitForTimeout(900);
    const hero = await page.locator(".sd-hero").boundingBox();
    const font = await page.locator(".sd-hero h1").evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(hero.height<=480, "compact hero "+width+": "+hero.height);
    assert.ok(font<=(width>800?58:43), "heading "+width+": "+font);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,"detail mobile overflow "+width);
    if(process.env.CAPTURE && [1920,375].includes(width)) await page.screenshot({path:process.env.CAPTURE+"/detail-hero-"+width+".png"});
  }
  await page.setViewportSize({width:1440,height:850});
  await visit("home");
  const hiddenLink = page.locator('[data-ecc-reveal="pending"] a,[data-ecc-reveal="pending"][href]').first();
  await hiddenLink.focus();
  assert.equal(await page.evaluate(()=>document.activeElement.closest("[data-ecc-reveal]").getAttribute("data-ecc-reveal")),"visible");
  // Live preference changes immediately restore content and stop animations.
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForFunction(()=>!document.querySelector("[data-ecc-reveal]"));
  assert.equal(await page.locator(".af-hero h1").evaluate(el=>getComputedStyle(el).animationDuration),"0s");
  await page.goto(base+"#service/regular-maintenance");
  await page.locator(".sd-hero h1").waitFor();
  assert.equal(await page.locator("[data-ecc-reveal]").count(),0);
  await page.getByRole("button",{name:"Book this service"}).click();
  assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("af-intent")).service),"Regular Maintenance");
  assert.deepEqual(errors,[]);
  console.log("PASS: black heroes; compact service detail on 5 widths; scroll reveals on 11 public routes; keyboard focus; reduced motion; booking.");
} finally {
  if(browser) await browser.close();
  await stop(frontend);
}
