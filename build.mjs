// Turns src/ and site.config.json into the finished website in public/.
// Run it with:  node build.mjs      (needs Node.js 22 or newer, and nothing else)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { TOOLS, TOOL_KEYS } from "./src/content.mjs";
import * as art from "./src/art.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const config = JSON.parse(readFileSync(here("site.config.json"), "utf8"));
const out = process.argv[2] ?? here("public");
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (dollars) => `$${Number(dollars).toLocaleString("en-US")}`;
const people = (n) => (n === 1 ? "1 person" : `Up to ${n} people`);

// --- Checks on the settings, so a typo stops here and not in front of a customer ---
const stop = (why) => { console.error(`site.config.json: ${why}`); process.exit(1); };
for (const plan of config.plans) {
  if (!(plan.monthly > 0)) stop(`the plan "${plan.name}" needs a monthly price`);
  for (const tool of plan.tools) if (!TOOLS[tool]) stop(`"${tool}" is not a tool`);
}
for (const key of TOOL_KEYS) if (!(config.toolPrices[key] > 0)) stop(`"${key}" needs a price`);
if (!["major-bug", "no-questions"].includes(config.refundRule)) stop('refundRule must be "major-bug" or "no-questions"');
if (config.checkoutLive && /yourdomain\.com/.test(config.appUrl)) stop("set appUrl to your real address before checkoutLive is true");
if (/\b[sr]k_(live|test)_|whsec_/.test(JSON.stringify(config))) stop("a Stripe key does not belong in this file. Everybody can read the website's settings");

const packages = config.plans.filter((plan) => plan.key !== "custom");
const custom = config.plans.find((plan) => plan.key === "custom");
const months = config.prepaidMonths === 1 ? "month" : `${config.prepaidMonths} months`;
const lowest = Math.min(...Object.values(config.toolPrices));

// --- The purchase terms. Same words as src/server/platform/billing/terms.ts in the platform, with AUTO_HANDOVER on ---
const windowText = `For ${config.refundDays} days after you first open your workspace (or from 3 days after it was made, if you have not opened it by then)`;
const bug = "A major bug is a fault in the software, not caused by an outside service or by a setting you changed, that stops you from using a tool you paid for, loses or mixes up your data, or lets the wrong person see it, and that we have not fixed within two business days of your report.";
const afterwards = "After that, the prepayment is not refundable, unless the law where you live says otherwise.";
const refundLong = config.refundRule === "major-bug"
  ? `${windowText} you can get everything you paid back if a major bug disrupts your work. ${bug} ${afterwards}`
  : `${windowText} you can get everything you paid back, for any reason. ${afterwards}`;
const refundShort = config.refundRule === "major-bug"
  ? `If a major bug gets in the way of your work in the first ${config.refundDays} days after you open your workspace, you can ask for everything back. <a href="terms.html">What counts as a major bug</a>`
  : `If it isn't right for you, you can get everything back within ${config.refundDays} days of opening your workspace. <a href="terms.html">The full rule</a>`;
const terms = [
  `Today you pay for your first ${months}, in advance. It is a prepayment for those months, not a deposit that comes back.`,
  `After that, ${config.name} charges the monthly price to the same card, automatically, until you cancel. We email you at least 7 days before the first monthly charge.`,
  "You can cancel yourself, online, at any time under Settings > Plan and billing. You keep access until the end of the time you have paid for, and nothing more is charged.",
  "After you pay, your workspace is made automatically and a sign-in link is emailed to you. Your months are counted from the payment.",
  refundLong,
  "There is no free trial. You can try every tool with sample data in the demo before you pay.",
];

const toolNames = (keys) => `<ul class="plain">${keys.map((key) => `<li>${TOOLS[key].label}</li>`).join("")}</ul>`;
const planCard = (plan, full) => `<div class="plan"><h3>${esc(plan.name)}</h3><p class="soft">${esc(plan.tagline)}</p>
<p><span class="price">${money(plan.monthly)}<small> a month</small></span><br><span class="soft small">${money(plan.monthly * config.prepaidMonths)} today for the first ${months}</span></p>
${full ? `<div class="stack">${toolNames(plan.tools)}<p class="soft small">${people(plan.people)}. ${plan.texts.toLocaleString("en-US")} texts a month once texting is approved.</p></div>` : `<p>${people(plan.people)}, ${plan.tools.length} tools.</p>`}
<a class="btn${full ? "" : " line"}" href="survey.html?plan=${plan.key}" data-carry>${full ? `Try ${esc(plan.name)}` : `Look at ${esc(plan.name)}`}</a></div>`;
const tick = (key, checked, name) => `<label class="opt"><input type="checkbox" name="${name}" id="${name}-${key}" value="${key}"${checked ? " checked" : ""}><span>${TOOLS[key].label}</span><span class="p">+${money(config.toolPrices[key])}</span></label>`;

const NAV = [["showroom", "Showroom"], ["mobile", "Mobile"], ["stationary", "Fixed location"], ["security", "Security"], ["questions", "Questions"]];
const contact = config.contactEmail ? `<a href="mailto:${esc(config.contactEmail)}">${esc(config.contactEmail)}</a>` : "";

const blocks = {
  name: esc(config.name),
  appUrl: esc(config.appUrl),
  prepaidMonths: config.prepaidMonths,
  favicon: art.favicon.replace("<svg ", '<svg aria-hidden="true" focusable="false" '),
  "art.shop": art.shop, "art.van": art.van, "art.street": art.street, "art.vault": art.vault,
  toolsList: `<ul class="tools">${TOOL_KEYS.map((key) => `<li>${art.icons[TOOLS[key].icon]}<h3>${TOOLS[key].label}</h3><p class="soft">${TOOLS[key].short}</p><a href="showroom.html#${key}">Try ${key === "crm" ? "it" : TOOLS[key].label.toLowerCase()}</a></li>`).join("")}</ul>`,
  sideNav: TOOL_KEYS.map((key) => `<a href="#${key}">${TOOLS[key].label}</a>`).join("") + '<a href="#together">Together</a>',
  exhibits: TOOL_KEYS.map((key) => { const tool = TOOLS[key]; return `<section class="exhibit" id="${key}"><header>${art.icons[tool.icon]}<h2>${tool.label}</h2><p class="lead soft">${tool.short}</p></header>
<div class="stage" data-tool="${key}"></div>
<div class="two"><ul class="plain">${tool.does.map((line) => `<li>${line}</li>`).join("")}</ul><p class="know"><b>Good to know.</b> ${tool.know}</p></div></section>`; }).join("\n"),
  plansTeaser: `<div class="plans">${packages.map((plan) => planCard(plan, false)).join("")}</div>`,
  plansFull: `<div class="plans">${packages.map((plan) => planCard(plan, true)).join("")}</div>`,
  buildYourOwn: `<form class="build" id="build" action="survey.html" method="get"><div><h2>${esc(custom.name)}</h2><p class="soft">${money(custom.monthly)} base, plus ${money(lowest)} or more for each tool. For ${custom.people} people, with ${custom.texts} texts a month once texting is approved.</p><input type="hidden" name="plan" value="custom"><div class="ticks">${TOOL_KEYS.map((key) => tick(key, key === "crm", "m")).join("")}</div></div>
<div class="sum"><p>Your price</p><p><span class="price" id="b-month">${money(custom.monthly + config.toolPrices.crm)}</span> a month</p><p id="b-today">${money((custom.monthly + config.toolPrices.crm) * config.prepaidMonths)} today for the first ${months}</p><p id="b-hint" role="status"></p><button class="btn" type="submit">Try this set</button></div></form>`,
  compare: `<table class="mid-cols"><thead><tr><th>&nbsp;</th>${packages.map((plan) => `<th>${esc(plan.name)}</th>`).join("")}</tr></thead><tbody>${TOOL_KEYS.map((key) => `<tr><th scope="row">${TOOLS[key].label}</th>${packages.map((plan) => (plan.tools.includes(key) ? '<td class="yes">Yes</td>' : '<td class="dash">No</td>')).join("")}</tr>`).join("")}
<tr><th scope="row">People included</th>${packages.map((plan) => `<td>${plan.people}</td>`).join("")}</tr><tr><th scope="row">Texts a month</th>${packages.map((plan) => `<td>${plan.texts.toLocaleString("en-US")}</td>`).join("")}</tr><tr><th scope="row">Import, export and help</th>${packages.map(() => '<td class="yes">Yes</td>').join("")}</tr></tbody></table>`,
  planOptions: config.plans.map((plan) => `<option value="${plan.key}">${esc(plan.name)}</option>`).join(""),
  toolTicks: TOOL_KEYS.map((key) => tick(key, false, "ct")).join(""),
  releaseChecks: `<ol class="time">${config.releaseChecks.filter((check) => check.on).map((check) => `<li><b>${esc(check.title)}</b><div><p>${esc(check.text)}</p></div></li>`).join("")}</ol>`,
  termsList: `<ul class="dots">${terms.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`,
  termsPrices: `<ul>${packages.map((plan) => `<li>${esc(plan.name)}: ${money(plan.monthly * config.prepaidMonths)} today for the first ${months}, then ${money(plan.monthly)} a month.</li>`).join("")}<li>${esc(custom.name)}: ${money(custom.monthly)} a month plus the price of each tool you pick, with the first ${months} paid together.</li></ul>`,
  refundLong: esc(refundLong), refundShort,
  securityContact: contact ? `<p>Found a weakness? Tell us first at ${contact}, and we'll fix it and keep you posted.</p>` : "",
  contactBand: contact ? `<section class="band mist tight"><div class="wrap stack"><h2>Didn't find yours?</h2><p>Write to ${contact}.</p></div></section>` : "",
};
const fill = (text, extra = {}) => text.replace(/\{\{([\w.]+)\}\}/g, (whole, key) => { const value = extra[key] ?? blocks[key]; if (value === undefined) throw new Error(`Unknown placeholder ${whole}`); return value; });

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/assets`, { recursive: true });
const layout = readFileSync(here("src/layout.html"), "utf8");
const pages = readdirSync(here("src/pages")).filter((file) => file.endsWith(".html")).sort();
for (const file of pages) {
  const raw = readFileSync(here(`src/pages/${file}`), "utf8");
  const meta = (key) => { const found = raw.match(new RegExp(`<!-- ${key}: (.*?) -->`)); if (!found) throw new Error(`${file} has no ${key}`); return fill(found[1]); };
  const page = file.replace(".html", "");
  const address = `${config.websiteUrl}/${page === "index" ? "" : file}`;
  const headExtra = ["404", "demo", "checkout", "survey"].includes(page) ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${esc(address)}">\n<meta property="og:title" content="${meta("title")}">\n<meta property="og:description" content="${meta("description")}">\n<meta property="og:type" content="website">\n<meta property="og:url" content="${esc(address)}">`;
  const nav = NAV.map(([key, label]) => `<a href="${key}.html"${key === page ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const body = fill(raw.replace(/<!-- (title|description): .*? -->\n?/g, ""));
  let html = fill(layout, { page, title: meta("title"), description: meta("description"), headExtra, nav, body });
  // The server shows this page for any wrong address, also one like /a/b, so its links start at the top.
  if (page === "404") html = html.replace(/ (href|src)="(?!#|\/|[a-z]+:)/g, ' $1="/');
  writeFileSync(`${out}/${file}`, html);
}
for (const file of readdirSync(here("src/assets"))) copyFileSync(here(`src/assets/${file}`), `${out}/assets/${file}`);
writeFileSync(`${out}/assets/favicon.svg`, art.favicon);
const { releaseChecks, contactEmail, websiteUrl, ...forBrowser } = config;
writeFileSync(`${out}/assets/config.js`, `// Made by build.mjs from site.config.json. Change that file, not this one.\nwindow.CB_CONFIG = ${JSON.stringify({ ...forBrowser, tools: Object.fromEntries(TOOL_KEYS.map((key) => [key, TOOLS[key].label])) }, null, 1)};\n`);
const listed = pages.map((file) => file.replace(".html", "")).filter((page) => !["404", "demo", "checkout", "survey"].includes(page));
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((page) => `<url><loc>${esc(config.websiteUrl)}/${page === "index" ? "" : `${page}.html`}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${config.websiteUrl}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into ${out}`);
