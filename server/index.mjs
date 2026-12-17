import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import nodemailer from "nodemailer";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "data");
const messagesFile = join(dataDir, "messages.jsonl");
const projectsFile = join(here, "..", "data", "projects.json");

try {
  // Load server-side secrets from web/.env when present (Node >= 20.12).
  process.loadEnvFile(join(here, "..", ".env"));
} catch {
  // No .env file: rely on real environment variables.
}

const PORT = Number(process.env.PORT ?? 4100);
const HOST = process.env.HOST ?? "127.0.0.1";
const CONTACT_TO = process.env.CONTACT_TO ?? "trandtan2604@gmail.com";
const CONTACT_FROM = process.env.CONTACT_FROM ?? process.env.SMTP_USER ?? CONTACT_TO;

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));

/* --------------------------------------------------------------------------
   Project index
   -------------------------------------------------------------------------- */

let catalogue = null;

async function loadCatalogue() {
  if (catalogue) return catalogue;
  const raw = await readFile(projectsFile, "utf8");
  catalogue = JSON.parse(raw);
  return catalogue;
}

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function haystack(project) {
  return normalize(
    [
      project.title.vi,
      project.title.en,
      project.summary.vi,
      project.summary.en,
      project.description.vi,
      project.description.en,
      project.role.vi,
      project.role.en,
      project.category,
      ...project.stack,
    ].join(" "),
  );
}

app.get("/api/projects", async (req, res) => {
  try {
    const data = await loadCatalogue();
    const category = typeof req.query.category === "string" ? req.query.category : "";
    const q = typeof req.query.q === "string" ? normalize(req.query.q) : "";

    const projects = data.projects.filter((project) => {
      if (category && project.category !== category) return false;
      if (q && !haystack(project).includes(q)) return false;
      return true;
    });

    res.set("cache-control", "no-store");
    res.json({ projects, total: data.projects.length, updated: data.updated });
  } catch (cause) {
    console.error("[api] projects failed:", cause.message);
    res.status(500).json({ error: "PROJECTS_UNAVAILABLE" });
  }
});

app.get("/api/projects/:slug", async (req, res) => {
  const data = await loadCatalogue();
  const project = data.projects.find((item) => item.slug === req.params.slug);
  if (!project) {
    res.status(404).json({ error: "PROJECT_NOT_FOUND" });
    return;
  }
  res.json({ project });
});

app.get("/api/catalogue", async (_req, res) => {
  const data = await loadCatalogue();
  res.json(data);
});

/* --------------------------------------------------------------------------
   Contact form: validated server-side, emailed, then archived to JSONL
   -------------------------------------------------------------------------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function throttled(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const smtpConfig = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: process.env.SMTP_SECURE === "true" || Number(process.env.SMTP_PORT) === 465,
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
};

const hasSmtp = Boolean(smtpConfig.host && smtpConfig.user && smtpConfig.pass);
const hasResend = Boolean(process.env.RESEND_API_KEY);

let transporter = null;

function getTransporter() {
  if (!hasSmtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.secure,
      auth: { user: smtpConfig.user, pass: smtpConfig.pass },
    });
  }
  return transporter;
}

function composeMessage(entry) {
  const subject = `Portfolio contact — ${entry.name}${entry.company ? ` (${entry.company})` : ""}`;
  const lines = [
    `Name:    ${entry.name}`,
    `Email:   ${entry.email}`,
    `Company: ${entry.company || "—"}`,
    `Locale:  ${entry.locale}`,
    `Sent:    ${entry.receivedAt}`,
    "",
    entry.message,
  ];
  const html = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:15px;line-height:1.6;color:#101010">
      <p style="margin:0 0 16px"><strong>New message from the portfolio contact form</strong></p>
      <table style="border-collapse:collapse;margin:0 0 20px">
        <tr><td style="padding:2px 16px 2px 0;color:#555">Name</td><td>${escapeHtml(entry.name)}</td></tr>
        <tr><td style="padding:2px 16px 2px 0;color:#555">Email</td><td>${escapeHtml(entry.email)}</td></tr>
        <tr><td style="padding:2px 16px 2px 0;color:#555">Company</td><td>${escapeHtml(entry.company || "—")}</td></tr>
        <tr><td style="padding:2px 16px 2px 0;color:#555">Locale</td><td>${entry.locale}</td></tr>
        <tr><td style="padding:2px 16px 2px 0;color:#555">Sent</td><td>${entry.receivedAt}</td></tr>
      </table>
      <div style="white-space:pre-wrap;border-left:3px solid #f04400;padding-left:14px">${escapeHtml(entry.message)}</div>
    </div>`;
  return { subject, text: lines.join("\n"), html };
}

async function sendContactEmail(entry) {
  const { subject, text: body, html } = composeMessage(entry);

  if (hasResend) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: [CONTACT_TO],
        reply_to: entry.email,
        subject,
        text: body,
        html,
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`resend ${response.status}: ${detail.slice(0, 300)}`);
    }
    return "resend";
  }

  const mailer = getTransporter();
  if (!mailer) {
    throw new Error("no email provider configured (set SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY)");
  }

  await mailer.sendMail({
    from: CONTACT_FROM,
    to: CONTACT_TO,
    replyTo: entry.email,
    subject,
    text: body,
    html,
  });
  return "smtp";
}

app.post("/api/contact", async (req, res) => {
  const ip = req.ip ?? "unknown";
  if (throttled(ip)) {
    res.status(429).json({ error: "TOO_MANY_REQUESTS" });
    return;
  }

  const body = req.body ?? {};
  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const company = text(body.company, 160);
  const message = text(body.message, 4000);
  const locale = body.locale === "en" ? "en" : "vi";
  const honeypot = text(body.website, 200);

  const errors = {};
  if (name.length < 2) errors.name = "NAME_REQUIRED";
  if (!EMAIL.test(email)) errors.email = "EMAIL_INVALID";
  if (message.length < 20) errors.message = "MESSAGE_TOO_SHORT";
  if (Object.keys(errors).length > 0) {
    res.status(422).json({ error: "VALIDATION_FAILED", fields: errors });
    return;
  }

  if (honeypot) {
    // Pretend success for bots without sending anything.
    res.status(201).json({ ok: true, id: "ignored" });
    return;
  }

  const entry = {
    id: `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    receivedAt: new Date().toISOString(),
    locale,
    name,
    email,
    company,
    message,
    userAgent: text(req.get("user-agent"), 400),
  };

  let transport;
  try {
    transport = await sendContactEmail(entry);
  } catch (cause) {
    console.error("[api] contact email failed:", cause.message);
    res.status(502).json({ error: "EMAIL_NOT_SENT" });
    return;
  }

  try {
    await mkdir(dataDir, { recursive: true });
    await appendFile(messagesFile, `${JSON.stringify({ ...entry, transport })}\n`, "utf8");
  } catch (cause) {
    // The email is already delivered; the local archive is best-effort.
    console.warn("[api] contact archive failed:", cause.message);
  }

  res.status(201).json({ ok: true, id: entry.id, transport });
});

/* --------------------------------------------------------------------------
   Traffic store (internal): used by the Vercel deployment through API_ORIGIN
   when no Upstash Redis is connected. Callers must present the HMAC token
   derived from TRAFFIC_ADMIN_KEY, so these routes are inert without the key.
   -------------------------------------------------------------------------- */

const TRAFFIC_RETENTION = 10_000;
const trafficDir = join(dataDir, "traffic");
const trafficEventsFile = join(trafficDir, "events.jsonl");
const trafficExclusionsFile = join(trafficDir, "exclusions.json");

function trafficStoreToken() {
  const key = (process.env.TRAFFIC_ADMIN_KEY ?? "").trim();
  if (!key) return null;
  return createHmac("sha256", key).update("portfolio-traffic-store").digest("hex");
}

function trafficStoreAuthorized(req) {
  const expected = trafficStoreToken();
  if (!expected) return false;
  const given = req.get("x-traffic-token");
  if (typeof given !== "string") return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(given, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

function cleanExclusions(raw) {
  const value = raw && typeof raw === "object" ? raw : {};
  const clean = (record) => {
    const out = {};
    if (!record || typeof record !== "object") return out;
    for (const [key, at] of Object.entries(record)) {
      if (typeof key === "string" && key.length > 0 && key.length <= 80) out[key] = Number(at) || 0;
    }
    return out;
  };
  return { vids: clean(value.vids), ips: clean(value.ips) };
}

async function readTrafficEvents() {
  let raw;
  try {
    raw = await readFile(trafficEventsFile, "utf8");
  } catch (cause) {
    if (cause.code === "ENOENT") return [];
    throw cause;
  }
  const lines = raw.split("\n").filter(Boolean);
  const events = [];
  for (let index = lines.length - 1; index >= 0 && events.length < TRAFFIC_RETENTION; index -= 1) {
    try {
      const event = JSON.parse(lines[index]);
      if (event && typeof event === "object") events.push(event);
    } catch {
      // Skip corrupted lines instead of failing the whole dashboard.
    }
  }
  return events;
}

async function readTrafficExclusions() {
  try {
    const raw = await readFile(trafficExclusionsFile, "utf8");
    return cleanExclusions(JSON.parse(raw));
  } catch {
    return { vids: {}, ips: {} };
  }
}

app.post("/api/traffic/store/events", async (req, res) => {
  if (!trafficStoreAuthorized(req)) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  const event = req.body;
  if (!event || typeof event !== "object" || typeof event.ts !== "number" || typeof event.type !== "string") {
    res.status(400).json({ error: "BAD_EVENT" });
    return;
  }
  try {
    await mkdir(trafficDir, { recursive: true });
    await appendFile(trafficEventsFile, `${JSON.stringify(event)}\n`, "utf8");
    res.status(202).json({ ok: true });
  } catch (cause) {
    console.error("[traffic-store] append failed:", cause.message);
    res.status(503).json({ error: "STORE_UNAVAILABLE" });
  }
});

app.get("/api/traffic/store/snapshot", async (req, res) => {
  if (!trafficStoreAuthorized(req)) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  try {
    const [events, exclusions] = await Promise.all([readTrafficEvents(), readTrafficExclusions()]);
    res.set("cache-control", "no-store");
    res.json({ events, exclusions });
  } catch (cause) {
    console.error("[traffic-store] snapshot failed:", cause.message);
    res.status(503).json({ error: "STORE_UNAVAILABLE" });
  }
});

app.get("/api/traffic/store/exclusions", async (req, res) => {
  if (!trafficStoreAuthorized(req)) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  try {
    res.set("cache-control", "no-store");
    res.json({ exclusions: await readTrafficExclusions() });
  } catch (cause) {
    console.error("[traffic-store] exclusions read failed:", cause.message);
    res.status(503).json({ error: "STORE_UNAVAILABLE" });
  }
});

app.put("/api/traffic/store/exclusions", async (req, res) => {
  if (!trafficStoreAuthorized(req)) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  try {
    const next = cleanExclusions(req.body?.exclusions);
    await mkdir(trafficDir, { recursive: true });
    const temp = `${trafficExclusionsFile}.tmp`;
    await writeFile(temp, JSON.stringify(next, null, 2), "utf8");
    await rename(temp, trafficExclusionsFile);
    res.json({ ok: true });
  } catch (cause) {
    console.error("[traffic-store] exclusions write failed:", cause.message);
    res.status(503).json({ error: "STORE_UNAVAILABLE" });
  }
});

/* --------------------------------------------------------------------------
   Health + fallbacks
   -------------------------------------------------------------------------- */

app.get("/api/health", async (_req, res) => {
  try {
    const data = await loadCatalogue();
    res.json({
      ok: true,
      projects: data.projects.length,
      updated: data.updated,
      email: hasResend ? "resend" : hasSmtp ? "smtp" : "unconfigured",
    });
  } catch {
    res.status(500).json({ ok: false });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "NOT_FOUND" });
});

app.use((error, _req, res, _next) => {
  console.error("[api] unhandled:", error.message);
  res.status(500).json({ error: "INTERNAL" });
});

createServer(app).listen(PORT, HOST, () => {
  console.log(`[api] portfolio API on http://${HOST}:${PORT}`);
});
