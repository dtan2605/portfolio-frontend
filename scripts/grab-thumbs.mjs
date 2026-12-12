/**
 * Capture 16:10 hero thumbnails from the live Vercel deployments.
 * Usage: node scripts/grab-thumbs.mjs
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
  { file: "voc.jpg", url: "https://voc-frontend.vercel.app/auth" },
  { file: "fjob.jpg", url: "https://fjob-frontend.vercel.app/" },
  { file: "edp.jpg", url: "https://edp-frontend-ten.vercel.app/login" },
  { file: "ecommerce.jpg", url: "https://ecommerce-frontend-sage-xi.vercel.app/" },
];

const HIDE_CHROME = `
  html { scrollbar-width: none; }
  html::-webkit-scrollbar { display: none; }
  * { animation: none !important; transition: none !important; caret-color: transparent !important; }
`;

async function main() {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "vi-VN",
  });

  for (const target of targets) {
    const page = await context.newPage();
    try {
      await page.goto(target.url, { waitUntil: "networkidle", timeout: 45000 });
    } catch {
      await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 45000 });
    }
    await page.addStyleTag({ content: HIDE_CHROME }).catch(() => {});
    await page.waitForTimeout(1800);
    const buffer = await page.screenshot({ type: "png" });
    await sharp(buffer)
      .resize({ width: 1200, height: 750, fit: "cover", position: "top" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(join(outDir, target.file));
    console.log(`[thumbs] ${target.file} <- ${target.url}`);
    await page.close();
  }

  await browser.close();
}

main().catch((error) => {
  console.error("[thumbs] failed:", error.message);
  process.exit(1);
});
