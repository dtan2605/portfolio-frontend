/**
 * Runtime QA for the portfolio theme.
 * Usage: node scripts/qa.mjs [baseUrl]
 * Writes docs/qa/last-run.json and prints a PASS/FAIL table.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, "..");
const docsQa = join(webRoot, "..", "docs", "qa");
const base = process.argv[2] ?? "http://127.0.0.1:3000";

const results = [];
function record(id, title, ok, detail) {
  results.push({ id, title, status: ok ? "PASS" : "FAIL", detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${id}  ${title}${detail ? ` — ${detail}` : ""}`);
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: "vi-VN",
    colorScheme: "light",
  });
  const page = await context.newPage();

  const external = new Set();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(base) && !url.startsWith("data:")) external.add(url);
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text().slice(0, 120));
  });
  page.on("pageerror", (error) => pageErrors.push(error.message.slice(0, 120)));
  page.on("requestfailed", (request) => {
    const url = request.url();
    failedRequests.push(`${request.failure()?.errorText ?? "failed"} ${url.slice(0, 90)}`);
  });

  /* Q1 — routing / default locale ---------------------------------------- */
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  record("Q1", "Root redirects to Vietnamese", page.url() === `${base}/vi`, page.url());

  const statuses = {};
  for (const path of ["/vi", "/en", "/vi/projects", "/en/projects"]) {
    const response = await page.request.get(`${base}${path}`);
    statuses[path] = response.status();
  }
  record(
    "Q1b",
    "Both locales and both pages return 200",
    Object.values(statuses).every((code) => code === 200),
    JSON.stringify(statuses),
  );

  /* Q2 — first screen ---------------------------------------------------- */
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  const h1 = await page.locator("h1").first().boundingBox();
  record(
    "Q2",
    "Hero title visible in first screen at 1440x900",
    Boolean(h1 && h1.y + h1.height <= 900 && h1.y > 0),
    h1 ? `bottom=${Math.round(h1.y + h1.height)}` : "no h1",
  );
  const h1Count = await page.locator("h1").count();
  record("Q2b", "Exactly one h1 on the home page", h1Count === 1, `count=${h1Count}`);

  /* Q3 — API health ------------------------------------------------------ */
  const health = await page.request.get(`${base}/api/health`);
  const healthBody = await health.json();
  record(
    "Q3",
    "API health reports 4 projects",
    health.status() === 200 && healthBody.projects === 4,
    JSON.stringify(healthBody),
  );

  /* Q4 — index count, filter, search ------------------------------------- */
  await page.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  const initialCount = await page.locator(".project-card").count();
  record("Q4", "Index lists four projects", initialCount === 4, `count=${initialCount}`);

  const filterResponse = page.waitForResponse(
    (response) => response.url().includes("/api/projects?") && response.status() === 200,
  );
  await page.getByRole("button", { name: "AI / ML", exact: true }).click();
  await filterResponse;
  await page.waitForTimeout(350);
  const aiCount = await page.locator(".project-card").count();
  record("Q4b", "Filter AI / ML leaves one project", aiCount === 1, `count=${aiCount}`);

  await page.getByRole("button", { name: "Tất cả", exact: true }).click();
  await page.waitForTimeout(350);
  const searchResponse = page.waitForResponse(
    (response) => response.url().includes("q=") && response.status() === 200,
  );
  await page.fill("#project-search", "rust");
  await searchResponse;
  await page.waitForTimeout(350);
  const searchText = await page.locator(".project-grid").innerText();
  record(
    "Q4c",
    "Search 'rust' finds the EDP project",
    searchText.includes("EDP"),
    `matches=${searchText.includes("EDP")}`,
  );

  const emptyResponse = page.waitForResponse(
    (response) => response.url().includes("q=") && response.status() === 200,
  );
  await page.fill("#project-search", "zzzzz");
  await emptyResponse;
  await page.waitForTimeout(350);
  const emptyVisible = await page.locator(".state").filter({ hasText: "Không có dự án" }).count();
  record("Q4d", "Empty search shows the empty state", emptyVisible === 1, `states=${emptyVisible}`);

  await page.getByRole("button", { name: "Xoá bộ lọc", exact: true }).first().click();
  await page.waitForTimeout(350);

  /* Q5 — dialog ---------------------------------------------------------- */
  const trigger = page.locator(".project-card__cta").first();
  await trigger.click();
  const dialog = page.locator("dialog.project-dialog[open]");
  await dialog.waitFor({ state: "visible" });
  const overflowHidden = await page.evaluate(() => document.body.style.overflow);
  record(
    "Q5",
    "Detail dialog opens and locks page scroll",
    (await dialog.count()) === 1 && overflowHidden === "hidden",
    `overflow=${overflowHidden}`,
  );

  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  const dialogClosed = (await page.locator("dialog.project-dialog[open]").count()) === 0;
  const focused = await page.evaluate(() => document.activeElement?.className ?? "");
  record(
    "Q5b",
    "Escape closes the dialog and returns focus to the trigger",
    dialogClosed && focused.includes("project-card__cta"),
    `active=${focused}`,
  );

  /* Q6 — language switch keeps the page ---------------------------------- */
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await page.waitForURL("**/en/projects");
  await page.waitForLoadState("networkidle");
  const enLang = await page.getAttribute("html", "lang");
  const enHeading = await page.locator("h1").innerText();
  record(
    "Q6",
    "EN switch keeps /projects and translates the page",
    enLang === "en" && /projects/i.test(enHeading),
    `lang=${enLang} h1=${enHeading.slice(0, 40)}`,
  );

  await page.getByRole("link", { name: "VI", exact: true }).click();
  await page.waitForURL("**/vi/projects");
  const viLang = await page.getAttribute("html", "lang");
  record("Q6b", "VI switch returns to the Vietnamese page", viLang === "vi", `lang=${viLang}`);

  const cookies = await context.cookies(base);
  const localeCookie = cookies.find((cookie) => cookie.name === "portfolio_locale");
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  record(
    "Q6c",
    "Remembered locale redirects the root to the chosen language",
    localeCookie?.value === "vi" && page.url() === `${base}/vi`,
    `cookie=${localeCookie?.value} url=${page.url()}`,
  );

  /* Q7 — contact form ---------------------------------------------------- */
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.fill('input[name="name"]', "A");
  await page.fill('input[name="email"]', "not-an-email");
  await page.fill('textarea[name="message"]', "short");
  await page.locator(".contact__form button[type=submit]").click();
  await page.waitForTimeout(150);
  const fieldErrors = await page.locator(".field__error").count();
  record(
    "Q7",
    "Client validation blocks short name, bad email, short message",
    fieldErrors === 3,
    `errors=${fieldErrors}`,
  );

  const marker = `QA check ${Date.now()}`;
  await page.fill('input[name="name"]', "Tran QA");
  await page.fill('input[name="email"]', "qa@example.com");
  await page.fill('textarea[name="message"]', `${marker} — checking the contact form end to end.`);
  const contactResponse = page.waitForResponse(
    (response) => response.url().includes("/api/contact") && response.request().method() === "POST",
  );
  await page.locator(".contact__form button[type=submit]").click();
  const contact = await contactResponse;
  const successVisible = await page.locator(".form__status--ok").count();
  record(
    "Q7b",
    "Valid submission is saved (201) and confirms in the page",
    contact.status() === 201 && successVisible === 1,
    `status=${contact.status()}`,
  );

  await page.waitForTimeout(300);
  const log = await readFile(join(webRoot, "server", "data", "messages.jsonl"), "utf8");
  record("Q7c", "Message appended to messages.jsonl", log.includes(marker), `bytes=${log.length}`);

  const botMarker = `Bot trap ${Date.now()}`;
  const honeypot = await page.request.post(`${base}/api/contact`, {
    data: {
      name: "Spam Bot",
      email: "bot@example.com",
      message: `${botMarker} — a bot filling the hidden field should be ignored.`,
      website: "https://spam.example",
    },
  });
  const logAfterBot = await readFile(join(webRoot, "server", "data", "messages.jsonl"), "utf8");
  record(
    "Q7d",
    "Honeypot field returns success but writes nothing",
    honeypot.status() === 201 && !logAfterBot.includes(botMarker),
    `status=${honeypot.status()} written=${logAfterBot.includes(botMarker)}`,
  );

  const spamStatuses = [];
  for (let index = 0; index < 6; index += 1) {
    const response = await page.request.post(`${base}/api/contact`, {
      data: {
        name: "Rate Tester",
        email: "rate@example.com",
        message: `Rate limit probe ${index} — this message is intentionally repeated.`,
      },
    });
    spamStatuses.push(response.status());
  }
  record(
    "Q7e",
    "Sixth and later submissions in the window are throttled with 429",
    spamStatuses.includes(429),
    `statuses=${spamStatuses.join(",")}`,
  );

  /* Q8 — API failure state and retry ------------------------------------- */
  await page.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  await page.route("**/api/projects*", (route) => route.abort());
  await page.getByRole("button", { name: "Di động", exact: true }).click();
  await page.waitForTimeout(600);
  const errorVisible = await page.locator('.state[role="alert"]').count();
  record("Q8", "Server failure shows an error state with retry", errorVisible === 1, `states=${errorVisible}`);

  await page.unroute("**/api/projects*");
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await page.waitForTimeout(800);
  const recovered = await page.locator(".project-card").count();
  record("Q8b", "Retry recovers the index", recovered === 1, `cards=${recovered}`);

  /* Q9 — keyboard skip link ---------------------------------------------- */
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skipVisible = await page.evaluate(() => {
    const link = document.querySelector(".skip-link");
    if (!link) return false;
    const box = link.getBoundingClientRect();
    return document.activeElement === link && box.top >= 0 && box.height > 0;
  });
  record("Q9", "Skip link appears on first Tab", skipVisible, "");

  /* Q10 — reduced motion ------------------------------------------------- */
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector(".button"));
    return {
      duration: style.transitionDuration,
      behavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });
  const reducedOk = parseFloat(reduced.duration) < 0.01 || reduced.duration === "0s";
  record("Q10", "Reduced motion shortens transitions", reducedOk, JSON.stringify(reduced));
  await page.emulateMedia({ reducedMotion: "no-preference" });

  /* Q11 — responsive widths --------------------------------------------- */
  const widths = [320, 390, 768, 1024, 1280, 1440, 1920];
  const overflow = {};
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/vi", "/vi/projects"]) {
      await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      overflow[`${width}${path}`] = size.scroll - size.client;
      if (size.scroll > size.client) overflow.fail = `${width}${path}`;
    }
  }
  record(
    "Q11",
    "No horizontal overflow at 320–1920 px",
    !overflow.fail,
    overflow.fail ? `overflow at ${overflow.fail}` : `0px on ${Object.keys(overflow).length} page/width pairs`,
  );

  /* Q12 — 200% text zoom proxy ------------------------------------------- */
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  const zoomed = await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    return {
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    };
  });
  record(
    "Q12",
    "200% root font (text-zoom proxy) keeps the page inside the viewport",
    zoomed.scroll <= zoomed.client,
    `${zoomed.scroll}/${zoomed.client}`,
  );
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "";
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  const zoomMobile = await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    return {
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      headingClipped: [...document.querySelectorAll("h1, h2")].some((element) => element.scrollWidth > element.clientWidth + 1),
    };
  });
  record(
    "Q12b-zoom",
    "200% text at 390 px reflows without clipping headings",
    zoomMobile.scroll <= zoomMobile.client && !zoomMobile.headingClipped,
    JSON.stringify(zoomMobile),
  );
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "";
  });
  await page.setViewportSize({ width: 1440, height: 900 });

  /* Q12b — mobile menu and touch targets -------------------------------- */
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  const menuButton = page.locator(".menu-button");
  const menuButtonVisible = await menuButton.isVisible();
  await menuButton.click();
  const panelVisible = await page.locator(".mobile-menu").isVisible();
  record(
    "Q12b",
    "Mobile menu button opens the navigation panel at 390 px",
    menuButtonVisible && panelVisible,
    `button=${menuButtonVisible} panel=${panelVisible}`,
  );

  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const panelGone = (await page.locator(".mobile-menu").count()) === 0;
  record("Q12c", "Escape closes the mobile menu", panelGone, `panels=${await page.locator(".mobile-menu").count()}`);

  await page.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  const targets = await page.evaluate(() => {
    const selectors = [".lang-switch__link", ".button", ".chip", "#project-search"];
    const out = {};
    for (const selector of selectors) {
      const element = [...document.querySelectorAll(selector)].find((item) => {
        const box = item.getBoundingClientRect();
        return box.width > 0 && box.height > 0;
      });
      if (!element) continue;
      const box = element.getBoundingClientRect();
      out[selector] = `${Math.round(box.width)}x${Math.round(box.height)}`;
    }
    return out;
  });
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });
  const ctaSize = await page.evaluate(() => {
    const element = [...document.querySelectorAll(".button")].find((item) => {
      const box = item.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    });
    if (!element) return null;
    const box = element.getBoundingClientRect();
    return `${Math.round(box.width)}x${Math.round(box.height)}`;
  });
  if (ctaSize) targets[".button"] = ctaSize;
  const targetsOk =
    Object.keys(targets).length === 4 &&
    Object.entries(targets).every(([selector, size]) => {
      const height = Number(size.split("x")[1]);
      return selector === ".chip" ? height >= 36 : height >= 44;
    });
  record("Q12d", "Primary controls are at least 44 px tall (chips 36 px exception)", targetsOk, JSON.stringify(targets));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  const mobileTargets = await page.evaluate(() => {
    const selectors = [".menu-button", ".chip", "#project-search"];
    const out = {};
    for (const selector of selectors) {
      const element = [...document.querySelectorAll(selector)].find((item) => {
        const box = item.getBoundingClientRect();
        return box.width > 0 && box.height > 0;
      });
      if (!element) continue;
      const box = element.getBoundingClientRect();
      out[selector] = `${Math.round(box.width)}x${Math.round(box.height)}`;
    }
    return out;
  });
  const mobileTargetsOk =
    Object.keys(mobileTargets).length === 3 &&
    Object.entries(mobileTargets).every(([selector, size]) => {
      const height = Number(size.split("x")[1]);
      return selector === ".chip" ? height >= 36 : height >= 44;
    });
  record("Q12e", "Mobile controls meet the same minimum sizes at 390 px", mobileTargetsOk, JSON.stringify(mobileTargets));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/vi`, { waitUntil: "networkidle" });

  /* Q13 — accessible names ----------------------------------------------- */
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll("button, a")]
      .filter((element) => {
        const text = (element.textContent ?? "").trim();
        const label = element.getAttribute("aria-label");
        return text.length === 0 && !label;
      })
      .map((element) => element.outerHTML.slice(0, 80)),
  );
  record("Q13", "Every link and button has an accessible name", unnamed.length === 0, unnamed.join(" | "));

  /* Q14 — no external network -------------------------------------------- */
  record("Q14", "No requests leave the app origin", external.size === 0, [...external].slice(0, 4).join(", "));

  /* Q15 — load timing ---------------------------------------------------- */
  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    return nav ? Math.round(nav.loadEventEnd - nav.startTime) : -1;
  });
  record("Q15", "Home page load event under 2500 ms locally", timing > 0 && timing < 2500, `${timing} ms`);

  /* Q16 — console and network integrity on a clean pass ------------------ */
  const cleanContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: "vi-VN",
    colorScheme: "light",
  });
  const cleanPage = await cleanContext.newPage();
  const cleanErrors = [];
  const cleanFailed = [];
  cleanPage.on("console", (message) => {
    if (message.type() === "error") cleanErrors.push(message.text().slice(0, 120));
  });
  cleanPage.on("pageerror", (error) => cleanErrors.push(error.message.slice(0, 120)));
  cleanPage.on("requestfailed", (request) => {
    cleanFailed.push(`${request.failure()?.errorText ?? "failed"} ${request.url().slice(0, 90)}`);
  });
  for (const path of ["/vi", "/vi/projects", "/en", "/en/projects"]) {
    await cleanPage.goto(`${base}${path}`, { waitUntil: "networkidle" });
  }
  record(
    "Q16",
    "No console errors, page errors or failed asset requests on a clean pass",
    cleanErrors.length === 0 && cleanFailed.length === 0,
    `console=${cleanErrors.length} failed=${cleanFailed.length}${cleanErrors[0] ? ` first=${cleanErrors[0]}` : ""}`,
  );
  /* Q17 — axe accessibility scan ---------------------------------------- */
  const axeSource = readFileSync(join(webRoot, "node_modules", "axe-core", "axe.min.js"), "utf8");
  const scanAxe = async (target, label) => {
    await target.addScriptTag({ content: axeSource });
    const violations = await target.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      return result.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.length,
        target: violation.nodes[0]?.target?.join(" ") ?? "",
      }));
    });
    console.log(`  axe ${label}: ${violations.length} violation(s)`);
    return violations;
  };

  const axeResults = {};
  for (const [key, path] of [
    ["home-vi", "/vi"],
    ["projects-vi", "/vi/projects"],
    ["home-en", "/en"],
  ]) {
    await cleanPage.goto(`${base}${path}`, { waitUntil: "networkidle" });
    axeResults[key] = await scanAxe(cleanPage, key);
  }
  await cleanPage.goto(`${base}/vi/projects`, { waitUntil: "networkidle" });
  await cleanPage.locator(".project-card__cta").first().click();
  await cleanPage.locator("dialog.project-dialog[open]").waitFor({ state: "visible" });
  axeResults["dialog-vi"] = await scanAxe(cleanPage, "dialog-vi");

  const axeTotal = Object.values(axeResults).reduce((sum, list) => sum + list.length, 0);
  record(
    "Q17",
    "axe finds no WCAG 2.1 A/AA violations on key states",
    axeTotal === 0,
    JSON.stringify(axeResults),
  );

  await cleanContext.close();

  await browser.close();

  const failed = results.filter((item) => item.status === "FAIL");
  await mkdir(docsQa, { recursive: true });
  await writeFile(
    join(docsQa, "last-run.json"),
    JSON.stringify(
      { runAt: new Date().toISOString(), base, total: results.length, failed: failed.length, results },
      null,
      2,
    ),
    "utf8",
  );
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error("[qa] crashed:", error);
  process.exit(2);
});
