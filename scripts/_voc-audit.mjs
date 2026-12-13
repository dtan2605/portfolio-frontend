import { chromium } from "playwright";

const base = "http://127.0.0.1:5173";
const out = "C:/Users/trand/AppData/Local/Temp/opencode";
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

await page.goto(`${base}/auth`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/voc-auth.png`, fullPage: true });

// Login
await page.locator('input[type="email"]').first().fill("ui-audit@voc.local");
await page.locator('input[type="password"]').first().fill("Audit@12345");
await page.locator('button[type="submit"]').first().click();
await page.waitForURL("**/home", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/voc-home.png`, fullPage: true });

const pages = [
  ["vocabulary", "/vocabulary"],
  ["learning", "/learning"],
  ["grammar", "/grammar"],
  ["speaking", "/speaking"],
  ["writing", "/writing"],
  ["notes", "/notes"],
  ["profile", "/profile"],
];

for (const [name, path] of pages) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${out}/voc-${name}.png`, fullPage: true });
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}/home`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/voc-home-mobile.png`, fullPage: true });

await browser.close();
