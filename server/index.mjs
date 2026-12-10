import { createServer } from "node:http";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "data");
const messagesFile = join(dataDir, "messages.jsonl");
const projectsFile = join(here, "..", "data", "projects.json");

const PORT = Number(process.env.PORT ?? 4100);
const HOST = process.env.HOST ?? "127.0.0.1";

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
   Contact form (demo: messages are appended to a local JSONL file)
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
    // Pretend success for bots without writing anything.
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

  try {
    await mkdir(dataDir, { recursive: true });
    await appendFile(messagesFile, `${JSON.stringify(entry)}\n`, "utf8");
    res.status(201).json({ ok: true, id: entry.id });
  } catch (cause) {
    console.error("[api] contact write failed:", cause.message);
    res.status(500).json({ error: "MESSAGE_NOT_SAVED" });
  }
});

/* --------------------------------------------------------------------------
   Health + fallbacks
   -------------------------------------------------------------------------- */

app.get("/api/health", async (_req, res) => {
  try {
    const data = await loadCatalogue();
    res.json({ ok: true, projects: data.projects.length, updated: data.updated });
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
