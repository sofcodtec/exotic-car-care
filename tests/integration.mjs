import { chromium } from "@playwright/test";
import { databaseName, dropTestDatabase, start, stop, wait } from "./helpers.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const name = databaseName();
const adminPassword = "test-local-admin-password";
const url = "http://127.0.0.1:4173/";
const processGroup = start(["scripts/dev.mjs", "--preview"], {
  DB_NAME: name, ADMIN_EMAIL: "admin@exotic.local", ADMIN_PASSWORD: adminPassword
});
let b;
try {
  await wait("http://127.0.0.1:4000/api/health");
  await wait(url);
  b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
  const p = await b.newPage({
    viewport: { width: 1366, height: 850 },
    deviceScaleFactor: 0.6,
  });
  await p.route("https://**", (r) => r.abort());
  p.setDefaultTimeout(6500);
  const errors = [];
  await p.addInitScript(() =>
    document.addEventListener(
      "error",
      (event) => {
        if (event.target instanceof HTMLVideoElement)
          console.log("video failure", event.target.error?.message);
      },
      true,
    ),
  );
  p.on("console", (m) => {
    if (m.text().startsWith("video failure")) console.log(m.text());
  });
  p.on("dialog", async (d) => {
    console.log(d.message());
    if(/Add three clearly labelled demo|Remove only the demo records/.test(d.message()))await d.accept();else await d.dismiss();
  });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const fill = (name, value) => p.fill("[name=" + name + "]", value);
  const go = async (k) => {
    await p.goto(url + "#" + k, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(220);
  };
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  for (const width of [1920, 1366, 375]) {
    await p.setViewportSize({ width, height: 850 });
    for (const k of [
      "home",
      "about",
      "services",
      "packages",
      "doorstep",
      "pickup",
      "portfolio",
      "contact",
    ]) {
      await go(k);
      await p.waitForSelector("h1");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width, k);
      const layout = await p.locator(".af-hero").evaluate((el) => {
        const photo = el.querySelector(".af-photo,img").getBoundingClientRect(),
          hero = el.getBoundingClientRect(),
          heading = el.querySelector("h1").getBoundingClientRect();
        return window.innerWidth > 800
          ? Math.abs(photo.right - hero.right) < 1 &&
              Math.abs(photo.top - hero.top) < 1 &&
              heading.top < photo.bottom
          : photo.top >= heading.bottom;
      });
      assert.ok(layout, "hero " + k + " " + width);
      if (k === "portfolio" || k === "home")
        assert.equal(
          await p.locator(".ecc-gallery .sample-tag").count(),
          k === "home" ? 3 : 6,
        );
      if (k === "home") {
        assert.equal(await p.locator('nav a[href="#packages"]').count(), 0);
        if (width === 375) await p.click(".af-menu");
        await p.click(".service-drop>button");
        await p.waitForSelector('.service-drop a[href="#doorstep"]');
        await p.keyboard.press("Escape");
        if (width === 375) await p.click(".af-menu");
        const tabs = p.locator(".vehicle-tabs button");
        assert.equal(await tabs.count(), 6);
        for (const i of [0, 2, 3, 4, 5, 1]) {
          await tabs.nth(i).click();
          await p.locator(".local-cars img").evaluate((img) => img.decode());
          assert.equal(
            await p.locator(".local-cars img").getAttribute("alt"),
            await p.locator(".local-cars h3").innerText(),
          );
        }
        await p.waitForSelector('img[alt="Toyota Hilux Vigo"]');
        await p.mouse.move(1, 1);
        const track = p.locator(".review-deck");
        const position = () =>
          track.evaluate((el) => el.getBoundingClientRect().x);
        const before = await position();
        await p.waitForTimeout(250);
        assert.ok((await position()) < before);
        await p.click('[aria-label="Next review"]');
        await p.waitForSelector(
          '.review-deck article:first-child:has-text("Mariam Khan")',
        );
        await p.evaluate(() => window.scrollTo(0, 0));
      }
      if (
        process.env.CAPTURE &&
        [
          "home",
          "services",
          "contact",
          "packages",
          "about",
          "doorstep",
          "pickup",
          "portfolio",
        ].includes(k)
      )
        await p.screenshot({
          path: k + width + ".jpg",
          quality: 80,
          fullPage: k === "home",
        });
    }
  }
  await fill("name", "Portal test");
  await fill("phone", "03000000000");
  await fill("email", "test@example.com");
  await fill("message", "Test message");
  await p.selectOption("select[name=service]", { index: 1 });
  await p.click("form button");
  await p.waitForSelector("text=Your message was received");
  await go("packages");
  await p.locator(".af-plans button").nth(1).click();
  await click("New to Exotic Car Care? Create an account");
  await fill("name", "Portal test");
  await fill("email", "test@example.com");
  await fill("password", "test-account-123");
  await p.click("form button");
  await fill("model", "Honda City");
  await fill("plate", "ABC-123");
  await fill("year", "2024");
  await fill("miles", "2222");
  await click("Save changes");
  await p.waitForSelector("[name=service]");
  assert.equal(await p.inputValue("[name=service]"), "Protection Care");
  await fill("date", "2030-09-02");
  await click("Save request");
  await p.waitForSelector("text=Requested");
  await p.reload();
  await p.waitForSelector("text=Requested");
  await go("client");
  await p.waitForSelector(".g-car");
  for (const width of [1440, 1160, 390]) {
    await p.setViewportSize({ width, height: 940 });
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    if (process.env.CAPTURE)
      await p.screenshot({
        path: "garage" + width + ".jpg",
        quality: 86,
        fullPage: true,
      });
  }
  await p.locator(".g-services button").first().click();
  await p.waitForSelector("[name=service]");
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Sign out", exact: true }).click();
  await p.waitForSelector(".af-hero");
  await go("login");
  await fill("email", "admin@exotic.local");
  await fill("password", adminPassword);
  await p.click("form button");
  await p.waitForSelector("text=Incorrect email or password");
  await p.goto(url + "admin");
  await fill("email", "admin@exotic.local");
  await fill(
    "password",
    adminPassword,
  );
  await p.click("form button");
  await p.waitForSelector("text=Workshop Dashboard");
  await p.goto(url + "admin#inbox");
  await p.waitForSelector("text=Test message");
  await p.waitForSelector("text=Protection Care");
  const bookingCount=await p.locator('[data-count="bookings"]').textContent();
  assert.equal(Number(bookingCount),1);
  await p.getByRole("button",{name:"Notifications",exact:true}).click();
  await p.locator('[aria-label="Unread notifications"]').waitFor({state:"detached"});
  await p.getByRole("button",{name:"Notifications",exact:true}).click();
  await p.getByRole("button",{name:"Confirm booking",exact:true}).click();
  await p.waitForSelector("input[name=amount]");
  const clientPage=await b.newPage();
  await clientPage.goto(url+"#login");
  await clientPage.locator("[name=email]").fill("test@example.com");
  await clientPage.locator("[name=password]").fill("test-account-123");
  await clientPage.locator("form button").click();
  await clientPage.locator('[aria-label="Unread client notifications"]').waitFor();
  await clientPage.getByRole("button",{name:"Client notifications"}).click();
  await clientPage.getByText("Appointment approved",{exact:true}).waitFor();
  await clientPage.locator('[aria-label="Unread client notifications"]').waitFor({state:"detached"});
  await clientPage.reload();
  await clientPage.getByRole("button",{name:"Client notifications"}).waitFor();
  assert.equal(await clientPage.locator('[aria-label="Unread client notifications"]').count(),0);
  await clientPage.close();
  await fill("amount", "8000");
  await fill("paid", "3000");
  await click("Complete & invoice");
  await p.waitForSelector('button:has-text("Update payment")');
  await fill("paid", "8000");
  await Promise.all([
    p.waitForResponse((r) => r.url().endsWith("/admin/booking") && r.ok()),
    click("Update payment"),
  ]);
  const inbox = await (await p.request.get(url + "api/admin/inbox")).json();
  assert.ok(
    inbox.customers.some((c) =>
      c.history.some((r) => r.amount === 8000 && r.paid === 8000),
    ),
  );
  await p.goto(url+"admin#dashboard");
  await p.locator(".ecc-ad-metric").first().waitFor();
  await p.setViewportSize({width:1366,height:900});
  if(process.env.CAPTURE_ADMIN)await p.screenshot({path:process.env.CAPTURE_ADMIN+"/dashboard.png",fullPage:true});
  await p.goto(url+"admin#bookings");
  await p.locator(".ecc-ad-booking-detail").waitFor();
  if(process.env.CAPTURE_ADMIN)await p.screenshot({path:process.env.CAPTURE_ADMIN+"/bookings.png",fullPage:true});
  await p.setViewportSize({width:390,height:844});
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);
  await p.waitForTimeout(250);
  assert.equal(await p.locator(".ecc-ad-sidebar").isVisible(),false);
  if(process.env.CAPTURE_ADMIN)await p.screenshot({path:process.env.CAPTURE_ADMIN+"/mobile.png",fullPage:true});
  await p.setViewportSize({width:1366,height:900});
  await p.goto(url+"admin#workshop-jobs");
  await p.getByRole("button",{name:"Add 3 demo records"}).click();
  await p.getByText("Demo record",{exact:true}).first().waitFor();
  assert.equal(await p.getByText("Demo record",{exact:true}).count(),3);
  await p.getByRole("button",{name:"Edit",exact:true}).first().click();
  await p.locator('input[name="name"]').fill("Edited demo job");
  await p.getByRole("button",{name:"Save changes",exact:true}).click();
  await p.getByText("Edited demo job",{exact:true}).waitFor();
  await p.getByRole("button",{name:"Clear demo records"}).click();
  await p.getByText("No records yet",{exact:true}).waitFor();
  assert.equal(await p.locator('[data-count="workshop-jobs"]').innerText(),"0");
  await p.goto(url + "admin#records");
  await p.getByRole("button",{name:"Add Part",exact:true}).click();
  await p.waitForSelector("input[name=SKU]");
  for (const [name, value] of Object.entries({
    name: "Oil filter",
    SKU: "OF1",
    Quantity: "12",
    "Unit price (PKR)": "350",
    Supplier: "Local",
  }))
    await p.locator('input[name="' + name + '"]').fill(value);
  await click("Save Part");
  await p.waitForSelector("text=OF1");
  await p.reload();
  await p.waitForSelector("text=OF1");
  for (const route of [
    "dashboard",
    "bookings",
    "home-services",
    "pickup-delivery",
    "finance",
    "reports",
    "vehicles",
    "customers",
    "inventory",
    "employees",
    "workshop-jobs",
    "crm-marketing",
    "settings",
  ]) {
    await p.goto(url + "admin#" + route);
    await p.waitForSelector("main h1");
    await p.waitForSelector(".ecc-ad-panel");
    assert.equal(await p.getByText("Preview sample layout",{exact:true}).count(),0);
    if (route === "finance") await p.waitForSelector("text=INV-");
    if (route === "inventory") await p.waitForSelector("text=OF1");
  }
  await p.goto(url + "admin#customize");
  await p.locator('input[name="whatsapp"]').fill("+923337777777");
  for (const group of ["services", "plans", "reviews"]) {
    const row = p.locator('[data-group="' + group + '"]').first();
    await row.locator("..").locator(":scope > summary").click();
    assert.equal(await row.locator("input").first().isVisible(), false);
    await row.locator("summary").click();
    assert.ok(await row.locator("input").first().isVisible());
    await row.locator("summary").click();
  }
  const serviceRow=p.locator('[data-group="services"]').first();
  await serviceRow.locator(":scope > summary").click();
  await serviceRow.getByLabel("Hero tagline").fill("Precision workshop care");
  await serviceRow.getByLabel("Full service description").fill("Detailed mechanical inspection and repair.");
  await serviceRow.getByLabel("Hero background image").setInputFiles("public/images/services/mechanical.webp");
  await serviceRow.locator("img[src^='/api/admin/media/']").waitFor();
  await serviceRow.getByLabel("Detail section image").setInputFiles("public/images/services/maintenance.webp");
  await serviceRow.locator("img[src^='/api/admin/media/']").nth(1).waitFor();
  await serviceRow.getByLabel("Estimated duration (optional)").fill("By appointment");
  await serviceRow.getByLabel("Price or quote text (optional)").fill("Request an estimate");
  await serviceRow.locator(":scope > summary").click();
  await fill("phone", "+92 333 7777777");
  await fill("announcement", "Workshop update");
  await click("Save changes");
  await p.waitForSelector("text=Changes saved.");
  const servicePage=await b.newPage({viewport:{width:1366,height:900}});
  await servicePage.goto(url+"#services");
  await servicePage.locator('.af-cards a[href="#service/mechanical-repair"]').click();
  await servicePage.locator(".sd-hero h1").filter({hasText:"Mechanical Repair"}).waitFor();
  await servicePage.getByText("Precision workshop care",{exact:true}).waitFor();
  await servicePage.locator(".sd-hero>img").evaluate(img=>img.decode());
  await servicePage.locator(".sd-overview-photo img").evaluate(img=>img.decode());
  assert.equal(await servicePage.locator(".sd-hero>img").getAttribute("src").then(x=>x.startsWith("/api/media/")),true);
  assert.equal(await servicePage.locator(".sd-overview-copy p").innerText(),"Detailed mechanical inspection and repair.");
  for(const width of [1366,375]){
    await servicePage.setViewportSize({width,height:850});
    assert.equal(await servicePage.evaluate(()=>document.documentElement.scrollWidth),width);
    if(process.env.CAPTURE) await servicePage.screenshot({path:process.env.CAPTURE+"/service-detail-"+width+".png",fullPage:true});
  }
  await servicePage.getByRole("button",{name:"Book this service"}).click();
  assert.equal(await servicePage.evaluate(()=>JSON.parse(sessionStorage.getItem("af-intent")).service),"Mechanical Repair");
  await servicePage.close();
  await p.goto(url + "admin#work");
  await click("+ Add work");
  await p
    .locator("input[type=file]")
    .first()
    .setInputFiles("public/exotic.png");
  await p.waitForSelector(".ecc-editor img[src^='/api/admin/media/']");
  await p.getByLabel("Project title").first().fill("Test ceramic coating");
  const clip = readFileSync(new URL("./test-clip.webm", import.meta.url));
  await click("+ Add work");
  await p
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "test.webm",
      mimeType: "video/webm",
      buffer: Buffer.from(clip),
    });
  await p
    .waitForSelector(".ecc-editor video", { timeout: 10000 })
    .catch(async (e) => {
      console.log(clip.length, await p.locator(".ecc-save").innerText());
      throw e;
    });
  await p.getByLabel("Project title").first().fill("Workshop video");
  await click("Save changes");
  await p.waitForSelector("text=Changes saved.");
  await p.goto(url + "#portfolio");
  await p.waitForSelector("text=Test ceramic coating");
  const src = await p.locator(".ecc-gallery video").getAttribute("src");
  const r = await p.request.get(url.slice(0, -1) + src, {
    headers: { Range: "bytes=0-" },
  });
  const buf = await r.body();
  assert.equal(r.status(), 206);
  assert.ok(buf.equals(Buffer.from(clip)));
  await p.locator(".ecc-gallery video").evaluate(async (v) => {
    v.muted = true;
    await v.play();
  });
  await p.waitForFunction(
    () => document.querySelector(".ecc-gallery video")?.videoWidth > 0,
  );
  await p.waitForFunction(
    () => document.querySelector(".ecc-gallery img")?.naturalWidth > 0,
  );
  await p.waitForSelector("text=Workshop update");
  assert.ok(
    await p
      .locator('a[href^="tel:"]')
      .first()
      .innerText()
      .then((v) => v.includes("7777777")),
  );
  await p.goto(url + "admin#customize");
  await p.locator("input[type=color]").first().fill("#003399");
  await click("Save theme");
  await p.waitForSelector("text=Theme saved");
  await go("home");
  await p.reload();
  await p.waitForSelector(".af-hero");
  await p.getByRole("link",{name:"Chat on WhatsApp"}).waitFor();
  assert.ok((await p.getByRole("link",{name:"Chat on WhatsApp"}).getAttribute("href")).startsWith("https://wa.me/923337777777"));
  // The public shell renders immediately; the persisted CMS theme arrives
  // asynchronously with /api/session, so wait for the actual saved value.
  await p.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--brand").trim() === "#003399");
  assert.equal(
    await p.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--brand"),
    ),
    "#003399",
  );
  await go("register");
  await fill("name", "Demo Client");
  await fill("email", "client@exotic.local");
  await fill("password", "test-client-password");
  await p.click("form button");
  await p.waitForSelector("text=Welcome back, Demo");
  await go("home");
  await p.hover('button[aria-label="Account"]');
  await p.hover('.user-drop a[href="#client/vehicles"]');
  assert.equal(await p.locator(".user-drop a").count(), 6);
  await p.click('.user-drop a[href="#client/vehicles"]');
  await p.waitForSelector("text=My garage (0)");
  await go("client");
  if (process.env.CAPTURE)
    await p.screenshot({
      path: "empty-garage.jpg",
      quality: 85,
      fullPage: true,
    });
  await p.goto(url + "admin");
  await p.waitForSelector("text=Workshop Dashboard");
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  if (b) await b.close();
  await stop(processGroup);
  await dropTestDatabase(name);
}
