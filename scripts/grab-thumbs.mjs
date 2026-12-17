/**
 * Capture 16:10 hero thumbnails from the live Vercel deployments.
 * Usage: node scripts/grab-thumbs.mjs [voc fjob edp ecommerce]
 * Without arguments all four thumbnails are refreshed.
 */
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, "..");
const outDir = join(webRoot, "public", "thumbs");

const targets = [
  { name: "voc", file: "voc.jpg", url: "https://voc-frontend.vercel.app/auth", ready: "h1" },
  { name: "fjob", file: "fjob.jpg", url: "https://fjob-frontend.vercel.app/", ready: "h1" },
  { name: "edp", file: "edp.jpg", url: "https://edp-frontend-ten.vercel.app/login", ready: "h1" },
  {
    name: "ecommerce",
    file: "ecommerce.jpg",
    url: "https://ecommerce-frontend-sage-xi.vercel.app/",
    ready: "h1",
  },
];

const only = process.argv.slice(2);
const selected = only.length ? targets.filter((target) => only.includes(target.name)) : targets;

if (selected.length === 0) {
  console.error(`[thumbs] unknown target(s): ${only.join(", ")}`);
  process.exit(1);
}

const HIDE_CHROME = `
  html { scrollbar-width: none; }
  html::-webkit-scrollbar { display: none; }
  * { animation: none !important; transition: none !important; caret-color: transparent !important; }
`;

async function settle(page) {
  // Web fonts first so headings and body copy render in their final face.
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  // Decode visible images, then return to the top of the page.
  await page
    .evaluate(async () => {
      await Promise.all(
        Array.from(document.images)
          .filter((image) => image.loading !== "lazy" || image.getBoundingClientRect().top < window.innerHeight)
          .map((image) => (image.complete ? null : image.decode().catch(() => null))),
      );
      window.scrollTo(0, 0);
    })
    .catch(() => {});
  await page.waitForTimeout(1200);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "vi-VN",
  });

  for (const target of selected) {
    const page = await context.newPage();
    try {
      try {
        await page.goto(target.url, { waitUntil: "networkidle", timeout: 45000 });
      } catch {
        await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 45000 });
        await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      }
      await page.locator(target.ready).first().waitFor({ state: "visible", timeout: 20000 });
      await page.addStyleTag({ content: HIDE_CHROME }).catch(() => {});
      await settle(page);
      const buffer = await page.screenshot({ type: "png" });
      await sharp(buffer)
        .resize({ width: 1200, height: 750, fit: "cover", position: "top" })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(join(outDir, target.file));
      console.log(`[thumbs] ${target.file} <- ${target.url}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
}

main().catch((error) => {
  console.error("[thumbs] failed:", error.message);
  process.exit(1);
});
