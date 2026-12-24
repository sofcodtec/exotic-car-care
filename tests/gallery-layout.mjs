import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { start, stop, wait } from "./helpers.mjs";
const base = "http://127.0.0.1:4173/";
let browser, frontend;
try {
  frontend = start(["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"]);
  await wait(base);
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH,args:["--no-sandbox"]}: {});
  const page = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  const checkBadges = async () => {
    const result = await page.locator(".ecc-grid article").evaluateAll(articles=>articles.filter(a=>a.querySelector(".sample-tag")).map(a=>{
      const badge=a.querySelector(".sample-tag");
      const b=badge.getBoundingClientRect(), img=a.querySelector("img").getBoundingClientRect(), label=a.querySelector("sup").getBoundingClientRect();
      const withinPhoto=b.top>=img.top-1&&b.bottom<=img.bottom+1&&b.left>=img.left-1&&b.right<=img.right+1;
      return {withinPhoto,overlap:!(b.right<=label.left || b.left>=label.right || b.bottom<=label.top || b.top>=label.bottom),anchored:badge.offsetParent===a};
    }));
    assert.ok(result.length>0,"sample cards present");
    assert.ok(result.every(b=>b.withinPhoto&&!b.overlap&&b.anchored),JSON.stringify(result));
  };
  for(const width of [1920,1440,768,375,320]){
    await page.setViewportSize({width,height:900});
    for(const route of ["home","portfolio"]){
      await page.goto(base+"#"+route);
      const first=page.locator(".ecc-grid article").first();
      await first.waitFor();
      await first.evaluate(a=>a.scrollIntoView({block:"center",behavior:"instant"}));
      await page.waitForTimeout(850);
      await checkBadges();
      if(width>=768){
        await first.hover();
        await page.waitForTimeout(500);
        await checkBadges();
        await page.mouse.move(0,0);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    }
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await checkBadges();
  console.log("PASS: sample labels remain inside gallery images, separate from category text, on home and portfolio at 5 viewport widths, with hover and reduced motion.");
} finally {
  if(browser) await browser.close();
  await stop(frontend);
}
