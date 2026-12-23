import { access, cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repositoryRoot = path.resolve(
  process.env.THEMES_REPOSITORY ?? path.join(projectRoot, "..", "..", "..", "..", "Themes_Repository"),
);
const outputRoot = path.join(projectRoot, "public", "theme-previews");
const manifestPath = path.join(projectRoot, "data", "themes.json");

const slugify = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const readJson = async (filePath) => JSON.parse(await readFile(filePath, "utf8"));
const isDirectory = (entry) => entry.isDirectory();

try {
  await access(repositoryRoot);
} catch {
  console.log(`Themes repository not found at ${repositoryRoot}; using committed previews.`);
  process.exit(0);
}

async function collectThemes() {
  const categories = await readdir(repositoryRoot, { withFileTypes: true });
  const themes = [];

  for (const categoryEntry of categories.filter(isDirectory).sort((a, b) => a.name.localeCompare(b.name))) {
    const categoryId = categoryEntry.name;
    const categorySlug = categoryId.replace(/^\d+-/, "");
    const categoryRoot = path.join(repositoryRoot, categoryId);
    const themeEntries = await readdir(categoryRoot, { withFileTypes: true });

    for (const themeEntry of themeEntries.filter(isDirectory).sort((a, b) => a.name.localeCompare(b.name))) {
      const sourceRoot = path.join(categoryRoot, themeEntry.name);
      const webRoot = path.join(sourceRoot, "web");
      const infoPath = path.join(sourceRoot, "info.json");

      try {
        const info = await readJson(infoPath).catch(() => ({}));
        const outputSlug = slugify(`${categorySlug}-${themeEntry.name}`);
        const destination = path.join(outputRoot, outputSlug);
        await cp(webRoot, destination, { recursive: true });

        themes.push({
          slug: outputSlug,
          name: info.name ?? themeEntry.name,
          category: categorySlug,
          description: info.description ?? info.tagline ?? "",
          author: info.author ?? "",
          previewUrl: `/theme-previews/${outputSlug}/index.html`,
          thumbnailUrl: `/theme-previews/${outputSlug}/assets/img/thumb.jpg`,
        });
      } catch (error) {
        console.warn(`Skipped ${categoryId}/${themeEntry.name}: ${error.message}`);
      }
    }
  }

  return themes;
}

await mkdir(path.dirname(manifestPath), { recursive: true });
await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

const themes = await collectThemes();
await writeFile(manifestPath, `${JSON.stringify({ updated: new Date().toISOString(), themes }, null, 2)}\n`);
console.log(`Synced ${themes.length} themes from ${repositoryRoot}`);
