import fs from "node:fs";
import path from "node:path";
import { lessons, indicators } from "../src/content/content";

const root = path.resolve("out");
if (!fs.existsSync(root)) throw new Error("Static export directory 'out' is missing; run npm run build first.");

function listHtmlFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? listHtmlFiles(target) : entry.isFile() && entry.name.endsWith(".html") ? [target] : [];
  });
}

function listFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(target) : entry.isFile() ? [target] : [];
  });
}

function targetFile(url: URL, sourceFile: string): string | undefined {
  const rawPath = decodeURIComponent(url.pathname);
  const relativePath = rawPath.startsWith("/")
    ? rawPath.slice(1)
    : path.relative(root, path.resolve(path.dirname(sourceFile), rawPath));
  const requested = path.resolve(root, relativePath);
  if (requested !== root && !requested.startsWith(`${root}${path.sep}`)) return undefined;

  const candidates = path.extname(requested)
    ? [requested]
    : [requested, path.join(requested, "index.html"), `${requested}.html`];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

function linksIn(html: string): string[] {
  const links: string[] = [];
  for (const tag of html.matchAll(/<(?:a|link|img|script|source)\b[^>]*>/gi)) {
    for (const attribute of tag[0].matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) links.push(attribute[1]);
  }
  return links;
}

function idsIn(html: string): Set<string> {
  return new Set([...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]));
}

const htmlFiles = listHtmlFiles(root);
const exportedFiles = listFiles(root);
const failures: string[] = [];
let checkedLinks = 0;
const htmlIds = new Map<string, Set<string>>();
const textExtensions = new Set([".html", ".txt", ".js", ".json", ".css", ".svg", ".xml", ".webmanifest"]);
const privateMarkers = [
  /SMC_Master_Manuscript_v1_Draft\.docx/i,
  /\bneeds-review\b/i,
  /Source and review status/i,
  /View original manuscript paragraphs/i,
  /\bsourceReference\b/i,
  /\bsourceParagraphs\b/i,
  /\breviewStatus\b/i,
  /\bparagraph\s+\d+\b/i,
  /extracted for review/i,
  /source content is preserved/i,
  /Structural reference/i,
  /data-diagram=["']synthetic["']/i,
];

for (const file of exportedFiles) {
  const relative = path.relative(root, file).replace(/\\/g, "/");
  if (/\.docx$/i.test(file) || relative.startsWith("manuscript-figures/")) {
    failures.push(`Private source material was exported: ${relative}`);
  }
  if (!textExtensions.has(path.extname(file).toLowerCase())) continue;
  const content = fs.readFileSync(file, "utf8");
  for (const marker of privateMarkers) {
    if (marker.test(content)) failures.push(`Private source marker ${marker} found in ${relative}`);
  }
}

for (const sourceFile of htmlFiles) {
  const html = fs.readFileSync(sourceFile, "utf8");
  htmlIds.set(sourceFile, idsIn(html));
  for (const reference of linksIn(html)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(reference)) continue;
    checkedLinks += 1;
    let url: URL;
    try {
      url = new URL(reference, `https://static.local/${path.relative(root, sourceFile).replace(/\\/g, "/")}`);
    } catch {
      failures.push(`Invalid URL in ${path.relative(root, sourceFile)}: ${reference}`);
      continue;
    }

    const destination = targetFile(url, sourceFile);
    if (!destination) {
      failures.push(`Missing export target from ${path.relative(root, sourceFile)}: ${reference}`);
      continue;
    }
    if (url.hash && destination.endsWith(".html")) {
      const targetHtml = htmlIds.get(destination) ?? idsIn(fs.readFileSync(destination, "utf8"));
      if (!targetHtml.has(decodeURIComponent(url.hash.slice(1)))) {
        failures.push(`Missing fragment target from ${path.relative(root, sourceFile)}: ${reference}`);
      }
    }
  }
}

for (const lesson of lessons) {
  const route = path.join(root, "lessons", lesson.slug, "index.html");
  if (!fs.existsSync(route)) failures.push(`Missing generated lesson page: ${lesson.slug}`);
  else {
    const html = fs.readFileSync(route, "utf8");
    const diagram = html.match(new RegExp(`data-diagram="${lesson.id.replace(".", "\\.")}"`, "g")) ?? [];
    if (diagram.length !== 1) failures.push(`Expected exactly one explicit ${lesson.id} diagram in export, found ${diagram.length}`);
  }
}
for (const indicator of indicators) {
  const route = path.join(root, "indicators", indicator.slug, "index.html");
  if (!fs.existsSync(route)) failures.push(`Missing generated indicator page: ${indicator.slug}`);
  else {
    const html = fs.readFileSync(route, "utf8");
    const diagram = html.match(new RegExp(`data-diagram="${indicator.id}"`, "g")) ?? [];
    if (diagram.length !== 1) failures.push(`Expected exactly one explicit ${indicator.id} diagram in export, found ${diagram.length}`);
  }
}

if (failures.length) {
  throw new Error(`Static export validation failed:\n${failures.join("\n")}`);
}
console.log(`Static export validation passed: ${htmlFiles.length} HTML pages, ${checkedLinks} local links/assets, ${lessons.length} lessons, and ${indicators.length} indicators; no private source markers or source assets found.`);
