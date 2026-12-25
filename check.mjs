// Checks the finished website without a browser:  node tests/check.mjs
// It fails when a link leads nowhere, when a page loads something from another company,
// when public/ is older than src/, or when a claim or a key slipped in that must not be there.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), site = join(root, "public"), problems = [];
const config = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const pages = readdirSync(site).filter((file) => file.endsWith(".html"));
const ids = Object.fromEntries(pages.map((file) => [file, new Set([...readFileSync(join(site, file), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

for (const file of pages) {
  const html = readFileSync(join(site, file), "utf8"), say = (text) => problems.push(`${file}: ${text}`);
  for (const [, attribute, value] of html.matchAll(/\s(href|src|action)="([^"]*)"/g)) {
    if (/^(https?:|mailto:)/.test(value)) {
      const ours = [config.websiteUrl, config.appUrl].some((url) => value.startsWith(url)) || value.startsWith("mailto:");
      if (!ours || attribute === "src") say(`points outside this website: ${value}`);
      continue;
    }
    const [path, hash] = value.split("#"), target = path.split("?")[0].replace(/^\//, "") || (path ? "index.html" : file);
    if (!existsSync(join(site, target))) say(`leads to a missing file: ${value}`);
    else if (hash && ids[target] && !ids[target].has(hash)) say(`leads to a missing place: ${value}`);
  }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) say("needs exactly one main heading");
  if (/\sstyle="|\son\w+="|<script>/.test(html)) say("has inline code or styling, which the server's security header blocks");
  if (/\{\{/.test(html)) say("has an unfilled placeholder");
  const words = html.replace(/<[^>]+>/g, " ");
  for (const claim of [/totally encrypted/i, /100 ?% secure/i, /unhackable/i, /bank[- ]level/i, /military[- ]grade/i, /guarantee/i, /SOC ?2/i, /HIPAA/i, /ISO ?27001/i, /trusted by/i, /testimonial/i]) if (claim.test(words)) say(`makes a claim nobody can back up: ${words.match(claim)[0]}`);
  const seen = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(seen)) if (seen.indexOf(id) !== seen.lastIndexOf(id)) say(`uses the id "${id}" twice`);
}
for (const file of readdirSync(join(site, "assets")).filter((name) => /\.(js|css)$/.test(name))) {
  const text = readFileSync(join(site, "assets", file), "utf8");
  if (/\b(sk|rk)_(live|test)_|whsec_/.test(text)) problems.push(`assets/${file}: holds a secret key`);
  if (/\bfetch\(|XMLHttpRequest|sendBeacon|document\.cookie|localStorage|sessionStorage/.test(text)) problems.push(`assets/${file}: stores or sends something, but the privacy page says it doesn't`);
}
// Is public/ what the sources say it should be?
const again = mkdtempSync(join(tmpdir(), "site-"));
execFileSync(process.execPath, [join(root, "build.mjs"), again]);
for (const folder of ["", "assets"]) for (const file of readdirSync(join(again, folder), { withFileTypes: true }).filter((entry) => entry.isFile() && !entry.name.endsWith(".svg"))) { // some storage adds its own label to pictures
  const path = join(folder, file.name);
  if (!existsSync(join(site, path)) || !readFileSync(join(site, path)).equals(readFileSync(join(again, path)))) problems.push(`public/${path} is out of date. Run: node build.mjs`);
}
rmSync(again, { recursive: true, force: true });

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`${pages.length} pages checked, nothing wrong.`);
