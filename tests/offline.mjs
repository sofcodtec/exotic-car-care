import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { start, stop, wait } from "./helpers.mjs";
const origin = "http://127.0.0.1:5173";
let api, frontend, browser;
try {
  // No API process at all: public pages must still render.
  frontend = start(["node_modules/vite/bin/vite.js"]);
  await wait(origin);
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
  const page = await browser.newPage();
  const outside = [];
  page.on("request", req => { if (/^https?:/.test(req.url()) && !req.url().startsWith(origin)) outside.push(req.url()); });
  await page.goto(origin);
  await page.locator(".af-hero h1").waitFor();
  assert.match(await page.locator(".af-hero h1").innerText(), /Expert Car Care/);
  for (const route of ["about","services","packages","doorstep","pickup","portfolio","contact"]) {
    await page.goto(origin + "/#" + route);
    await page.locator(".af-hero h1").waitFor();
  }
  await page.goto(origin + "/#service/mechanical-repair");
  await page.locator(".sd-hero h1").filter({hasText:"Mechanical Repair"}).waitFor();
  await page.goto(origin + "/#login");
  await page.getByRole("alert").filter({hasText:"Local API is unavailable"}).waitFor();
  await page.goto(origin + "/admin");
  await page.getByRole("heading",{name:"Admin sign in"}).waitFor();
  await page.getByRole("alert").filter({hasText:"Local API is unavailable"}).waitFor();
  // Start an API with a deliberately unused loopback DB port. It must stay up.
  api = start(["backend/src/server.mjs"], { DB_HOST:"127.0.0.1", DB_PORT:"1", DB_NAME:"ecc_offline_test", DB_PASSWORD:"unused" });
  await wait("http://127.0.0.1:4000/api/health", r=>r.status===503);
  await page.goto(origin + "/");
  await page.locator(".af-hero h1").waitFor();
  await page.goto(origin + "/#contact");
  await page.getByRole("status").filter({hasText:"Local PostgreSQL is unavailable"}).waitFor();
  await page.goto(origin + "/#login");
  await page.getByRole("alert").filter({hasText:"Local PostgreSQL is unavailable"}).waitFor();
  await page.goto(origin + "/admin");
  await page.getByRole("heading",{name:"Admin sign in"}).waitFor();
  await page.getByRole("alert").filter({hasText:"Local PostgreSQL is unavailable"}).waitFor();
  assert.deepEqual(outside,[], "No external runtime network requests");
  console.log("PASS: API down and PostgreSQL down; website pages still render and only database features report errors.");
} finally {
  if (browser) await browser.close();
  await stop(api); await stop(frontend);
}
