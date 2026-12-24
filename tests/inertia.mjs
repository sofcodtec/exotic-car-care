import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { start, stop, wait } from "./helpers.mjs";
const base = "http://127.0.0.1:4173/";
let browser, frontend;
try {
  frontend = start(["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"]);
  await wait(base);
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH,args:["--no-sandbox"]}: {});
  const page = await browser.newPage({viewport:{width:1440,height:850},reducedMotion:"no-preference"});
  const errors=[];
  page.on("pageerror", err=>errors.push(err.message));
  const y=()=>page.evaluate(()=>window.scrollY);
  const go=async route=>{
    await page.goto(base+"#"+route);
    await page.locator(".af h1").waitFor();
    await page.waitForFunction(()=>document.querySelector("[data-ecc-reveal]") || matchMedia("(prefers-reduced-motion:reduce)").matches);
    await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
    await page.mouse.move(660,400);
  };
  const finish=async()=>{await page.waitForTimeout(1050);return y();};
  const closeTo=(actual,expected,description,tolerance=4)=>assert.ok(Math.abs(actual-expected)<=tolerance, description+": "+actual+" (expected "+expected+")");

  await go("home");
  // One hardware-like wheel event should keep travelling after the event.
  await page.mouse.wheel(0,100);
  await page.waitForFunction(()=>scrollY>0);
  const early=await y();
  await page.waitForTimeout(175);
  const middle=await y();
  const end=await finish();
  assert.ok(early<200 && middle>early && end>middle,"gradual wheel movement: "+[early,middle,end]);
  closeTo(end,220,"boosted mouse notch");
  await page.waitForTimeout(160);
  closeTo(await y(),end,"settles completely",1);
  console.log("Single 100px wheel event:",early,"→",middle,"→",end,"px");

  await page.evaluate(()=>scrollTo(0,0));
  await page.mouse.wheel(0,100);
  await page.mouse.wheel(0,100);
  closeTo(await finish(),440,"rapid events accumulate");

  await page.evaluate(()=>scrollTo(0,0));
  await page.mouse.wheel(0,100);
  await page.waitForTimeout(125);
  await page.mouse.wheel(0,-100);
  closeTo(await finish(),0,"reversal interrupts travel");

  await page.evaluate(()=>scrollTo(0,document.scrollingElement.scrollHeight));
  await page.waitForTimeout(80);
  const bottom=await page.evaluate(()=>document.scrollingElement.scrollHeight-innerHeight);
  closeTo(await y(),bottom,"bottom position",2);
  await page.mouse.wheel(0,100);
  const finalBottomPosition=await finish();
  // Below-fold reveal translations can slightly change scrollHeight while
  // settling. Compare to the final document boundary rather than an old one.
  const finalBottom=await page.evaluate(()=>document.scrollingElement.scrollHeight-innerHeight);
  closeTo(finalBottomPosition,finalBottom,"bottom clamp",2);

  // Same effect on a detail and a regular page; route transitions remove old handlers.
  for (const route of ["service/regular-maintenance","contact","services"]) {
    await go(route);
    await page.mouse.wheel(0,100);
    closeTo(await finish(),220,route+" single controller");
  }
  await go("home");
  await page.mouse.wheel(0,100);
  await page.waitForTimeout(80);
  await page.evaluate(()=>scrollTo(0,500));
  await page.waitForTimeout(950);
  closeTo(await y(),500,"programmatic scroll cancels glide",2);

  // Native browser behavior for fine wheel deltas (e.g. precision touchpads).
  await page.evaluate(()=>scrollTo(0,0));
  await page.mouse.wheel(0,15);
  await page.waitForTimeout(400);
  closeTo(await y(),15,"native fine wheel",3);

  // Nested scrolling bypasses the outer wheel controller.
  await page.evaluate(()=>{
    const area=document.createElement("div");
    area.id="test-scroll-area";
    area.style.cssText="position:fixed;top:120px;left:100px;width:240px;height:180px;overflow-y:auto;background:white;z-index:999;";
    area.innerHTML='<div style="height:1200px">Nested scroll</div>';
    document.querySelector(".af").append(area);
    scrollTo(0,0);
  });
  await page.mouse.move(180,180);
  await page.mouse.wheel(0,100);
  await page.waitForTimeout(400);
  closeTo(await page.locator("#test-scroll-area").evaluate(el=>el.scrollTop),100,"native nested scrolling",3);
  closeTo(await y(),0,"no outer scroll while nested",2);
  await page.locator("#test-scroll-area").evaluate(el=>el.remove());
  await page.mouse.move(660,400);

  // Opting out of animation must also disable wheel amplification.
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.mouse.wheel(0,100);
  await page.waitForTimeout(400);
  closeTo(await y(),100,"reduced-motion native wheel",3);
  await page.emulateMedia({reducedMotion:"no-preference"});

  // Admin pages do not mount the public scrolling engine.
  await page.goto(base+"admin");
  await page.getByRole("heading",{name:"Admin sign in"}).waitFor();
  await page.evaluate(()=>{
    const tall=document.createElement("div");
    tall.style.height="2000px";
    document.body.append(tall);
    scrollTo(0,0);
  });
  await page.mouse.move(680,500);
  await page.mouse.wheel(0,100);
  await page.waitForTimeout(400);
  closeTo(await y(),100,"admin retains native wheel",3);
  assert.deepEqual(errors,[]);
  console.log("PASS: inertia distance and glide, cumulative wheel, reversal, edges, public routes, native fine/nested scrolling, reduced motion, and admin isolation.");
} finally {
  if(browser) await browser.close();
  await stop(frontend);
}
