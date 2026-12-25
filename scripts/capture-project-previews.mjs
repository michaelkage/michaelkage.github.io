import { createRequire } from "node:module";
import { mkdir, readFile, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH);
const owner = "michaelkage";
const outputDir = path.resolve("assets/project-previews");
const apiHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  "User-Agent": "michaelkage-project-preview-capture",
};
const excluded = new Set([`${owner}/michaelkage.github.io`, `${owner}/Daily-Log`]);
const maxProjects = 8;
const maxImageBytes = 480_000;

const addressCache = new Map();

function isPublicAddress(address) {
  if (address.includes(":")) {
    const normalized = address.toLowerCase();
    return /^[23]/.test(normalized) && !normalized.startsWith("2001:db8:");
  }
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some(value => !Number.isInteger(value) || value < 0 || value > 255)) return false;
  const [a, b] = parts;
  const privateOrReserved = a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  return !privateOrReserved;
}

async function assertPublicHttps(rawUrl) {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:" || url.username || url.password ||
      url.hostname === "localhost" || url.hostname.endsWith(".localhost") ||
      url.hostname.endsWith(".local") || url.hostname.endsWith(".internal")) {
    throw new Error("Only public HTTPS project URLs are eligible.");
  }
  if (isIP(url.hostname)) {
    if (!isPublicAddress(url.hostname)) throw new Error("Private IP targets are not allowed.");
    return url;
  }
  let addresses = addressCache.get(url.hostname);
  if (!addresses) {
    addresses = await lookup(url.hostname, { all: true, verbatim: true });
    addressCache.set(url.hostname, addresses);
  }
  if (!addresses.length || addresses.some(entry => !isPublicAddress(entry.address))) {
    throw new Error("The project hostname does not resolve exclusively to public addresses.");
  }
  return url;
}

async function githubJson(url) {
  const response = await fetch(url, { headers: apiHeaders, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status} for ${url}`);
  return response.json();
}

function resolveProjectUrl(repository) {
  const candidate = typeof repository.homepage === "string" ? repository.homepage.trim() : "";
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "https:" && parsed.hostname !== "github.com" &&
          !parsed.hostname.endsWith(".github.com")) return parsed.href;
    } catch {}
  }
  if (repository.has_pages) {
    return `https://${owner}.github.io/${repository.name}/`;
  }
  return null;
}

async function capture(browser, repository, url) {
  const safeUrl = await assertPublicHttps(url);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultNavigationTimeout(45_000);
  await page.route("**/*", async route => {
    const requestUrl = route.request().url();
    if (requestUrl.startsWith("data:") || requestUrl.startsWith("blob:")) return route.continue();
    try {
      await assertPublicHttps(requestUrl);
      return route.continue();
    } catch {
      return route.abort();
    }
  });

  try {
    const response = await page.goto(safeUrl.href, { waitUntil: "domcontentloaded", timeout: 45_000 });
    if (!response || response.status() < 200 || response.status() >= 400) {
      throw new Error(`Navigation returned ${response?.status() ?? "no response"}`);
    }
    await page.waitForLoadState("networkidle", { timeout: 7_000 }).catch(() => {});
    await page.waitForTimeout(1_800);
    await page.evaluate(() => document.fonts?.ready);
    await assertPublicHttps(page.url());

    const pageInfo = await page.evaluate(() => ({
      title: document.title || "",
      textLength: (document.body?.innerText || "").trim().length,
      width: document.documentElement.scrollWidth,
    }));
    if (pageInfo.textLength < 35) throw new Error("The rendered page contains too little visible content.");

    const base = path.join(outputDir, `${repository.name}.jpg`);
    let image;
    for (const quality of [76, 68, 58]) {
      image = await page.screenshot({
        type: "jpeg",
        quality,
        animations: "disabled",
        caret: "hide",
        scale: "css",
      });
      if (image.byteLength <= maxImageBytes) break;
    }
    if (!image || image.byteLength > maxImageBytes) throw new Error("Screenshot exceeds the 480 KB publishing budget.");
    await writeFile(base, image);

    return {
      path: `./assets/project-previews/${repository.name}.jpg`,
      source_url: safeUrl.href,
      captured_at: new Date().toISOString(),
      page_title: pageInfo.title.slice(0, 180),
      bytes: image.byteLength,
      viewport: "1440x810",
    };
  } finally {
    await context.close();
  }
}

await mkdir(outputDir, { recursive: true });
const repositories = await githubJson(`https://api.github.com/users/${owner}/repos?per_page=100&type=public&sort=updated&direction=desc`);
if (!Array.isArray(repositories)) throw new Error("GitHub repository inventory was not an array.");

const featured = repositories
  .filter(repository => repository && repository.owner?.login?.toLowerCase() === owner &&
    !repository.fork && !repository.archived && !repository.disabled &&
    !excluded.has(repository.full_name) && typeof repository.html_url === "string" &&
    Number.isFinite(Date.parse(repository.pushed_at)))
  .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
  .map(repository => ({ repository, url: resolveProjectUrl(repository) }))
  .filter(item => item.url)
  .slice(0, maxProjects);

console.log(`Found ${featured.length} featured repositories with a configured live homepage or GitHub Pages site.`);
let previousRepositories = {};
try {
  const previous = JSON.parse(await readFile(path.join(outputDir, "manifest.json"), "utf8"));
  previousRepositories = previous.repositories && typeof previous.repositories === "object" ? previous.repositories : {};
} catch {}
const browser = await chromium.launch({ headless: true });
const captured = {};
try {
  for (const item of featured) {
    const { repository, url } = item;
    try {
      console.log(`Capturing ${repository.full_name} → ${url}`);
      captured[repository.full_name] = await capture(browser, repository, url);
      console.log(`Saved ${captured[repository.full_name].path} (${captured[repository.full_name].bytes} bytes)`);
    } catch (error) {
      console.warn(`Skipped ${repository.full_name}: ${error.message}`);
      const previous = previousRepositories[repository.full_name];
      if (previous?.path?.startsWith("./assets/project-previews/")) {
        const previousPath = path.resolve(previous.path);
        if (previousPath.startsWith(`${outputDir}${path.sep}`)) {
          try {
            await stat(previousPath);
            captured[repository.full_name] = { ...previous, last_attempt_at: new Date().toISOString(), last_attempt_error: error.message.slice(0, 240) };
            console.log(`Retained last successful preview for ${repository.full_name}.`);
          } catch {}
        }
      }
    }
  }
} finally {
  await browser.close();
}

const manifest = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  capture_count: Object.keys(captured).length,
  repositories: captured,
};
await writeFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const currentFiles = new Set(["manifest.json", ...Object.values(captured).map(entry => path.basename(entry.path))]);
for (const filename of await readdir(outputDir)) {
  if (filename.endsWith(".jpg") && !currentFiles.has(filename)) {
    // Keep historical files out of the published tree once a repository leaves the current capture set.
    const filePath = path.join(outputDir, filename);
    const fileStat = await stat(filePath);
    if (Date.now() - fileStat.mtimeMs > 30 * 24 * 60 * 60 * 1000) {
      await unlink(filePath);
    }
  }
}
console.log(`Preview manifest written with ${manifest.capture_count} successful captures.`);
