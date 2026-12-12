/**
 * Presentation capture for the theme repository.
 * Usage: node scripts/capture.mjs [baseUrl]
 *
 * Produces:
 *   web/assets/img/thumb.jpg            16:9 first screen, 1600x900
 *   web/assets/img/screens/NN-*.webp    full-page captures, 800 px wide, cut at 3500 px
 *
 * Requires: the production site running (npm run build; API + next start).
 */

import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, "..");
const imgDir = join(webRoot, "assets", "img");
const screensDir = join(imgDir, "screens");
const base = process.argv[2] ?? "http://127.0.0.1:3000";

const HIDE_CHROME = `
  html { scrollbar-width: none; }
  html::-webkit-scrollbar { display: none; }
  * { animation: none !important; transition: none !important; caret-color: transparent !important; }
  .reveal { opacity: 1 !important; transform: none !important; }
`;

async function settleImages(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo(0, 0);
    await Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? null : img.decode().catch(() => null),
      ),
    );
  });
  await page.waitForTimeout(350);
}

const shots = [
  {
    name: "01-trang-chu.webp",
    url: `${base}/vi`,
    fullPage: true,
    note: "Home page, Vietnamese",
  },
  {
    name: "02-du-an.webp",
    url: `${base}/vi/projects`,
    fullPage: true,
    note: "Project index, Vietnamese",
  },
  {
    name: "03-chi-tiet-du-an.webp",
    url: `${base}/vi/projects`,
    fullPage: false,
    prepare: async (page) => {
      await page.locator(".project-card__cta").first().click();
      await page.locator("dialog.project-dialog[open]").waitFor({ state: "visible" });
      await page.waitForTimeout(400);
    },
    note: "Project detail dialog over the index",
  },
  {
    name: "04-trang-chu-en.webp",
    url: `${base}/en`,
    fullPage: true,
    note: "Home page, English",
  },
];

async function main() {
  await mkdir(screensDir, { recursive: true });

  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "vi-VN",
  });

  for (const shot of shots) {
    const page = await context.newPage();
    await page.goto(shot.url, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: HIDE_CHROME });
    await page.waitForTimeout(250);
    await settleImages(page);
    if (shot.prepare) await shot.prepare(page);

    const buffer = await page.screenshot({ fullPage: shot.fullPage, type: "png" });

    const resized = await sharp(buffer)
      .resize({ width: 800, withoutEnlargement: true })
      .toBuffer({ resolveWithObject: true });
    const cut = resized.info.height > 3500;
    const finalBuffer = cut
      ? await sharp(resized.data)
          .extract({ left: 0, top: 0, width: resized.info.width, height: 3500 })
          .toBuffer()
      : resized.data;

    const out = join(screensDir, shot.name);
    await sharp(finalBuffer).webp({ quality: 80, effort: 5 }).toFile(out);
    const final = await sharp(out).metadata();
    console.log(
      `[capture] ${shot.name} · ${final.width}x${final.height} · cut=${cut} · ${shot.note}`,
    );
    await page.close();
  }

  // Thumbnail: first screen of the home page at a desktop viewport, 16:9.
  const thumbPage = await context.newPage();
  await thumbPage.setViewportSize({ width: 1600, height: 900 });
  await thumbPage.goto(`${base}/vi`, { waitUntil: "networkidle" });
  await thumbPage.addStyleTag({ content: HIDE_CHROME });
  await thumbPage.waitForTimeout(250);
  const thumb = await thumbPage.screenshot({ type: "png" });
  await sharp(thumb)
    .resize({ width: 1600, height: 900, fit: "cover", position: "top" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(join(imgDir, "thumb.jpg"));
  console.log("[capture] thumb.jpg · 1600x900 · home first screen");
  await thumbPage.close();

  await browser.close();
}

main().catch((error) => {
  console.error("[capture] failed:", error.message);
  process.exit(1);
});
