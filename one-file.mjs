// Packs the finished website into one HTML file, for showing it to somebody by email.
//   node tools/one-file.mjs [where to write it]      (run node build.mjs first)
// The real website is public/. This file is only a preview of it.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFileSync(`${root}/public/${file}`, "utf8");
const config = JSON.parse(readFileSync(`${root}/site.config.json`, "utf8"));
const names = "index showroom mobile stationary get-started survey demo checkout how-it-works security questions terms privacy".split(" ");
const main = (html) => html.slice(html.indexOf('<main id="main">') + 16, html.indexOf("</main>")).trim();
const home = read("index.html");
const css = read("assets/site.css").replace(/url\(["']?archivo\.woff2["']?\)/, () => `url(data:font/woff2;base64,${readFileSync(`${root}/public/assets/archivo.woff2`).toString("base64")})`);
if (!css.includes("data:font/woff2")) throw new Error("The lettering was not packed in.");
const titles = Object.fromEntries(names.map((name) => [name, read(`${name}.html`).match(/<title>(.*?)<\/title>/)[1]]));
const header = home.slice(home.indexOf('<header class="top">'), home.indexOf("</header>") + 9), footer = home.slice(home.indexOf("<footer>"), home.indexOf("</footer>") + 9);
const router = `
{
  const main = document.getElementById("main"), strip = document.getElementById("strip"), nav = document.getElementById("nav");
  const titles = ${JSON.stringify(titles)}, asked = {};
  let shown = "";
  function show(page, search, place) {
    shown = page; asked[page] = search;
    main.replaceChildren(document.getElementById("page-" + page).content.cloneNode(true));
    document.title = titles[page].replace(/&amp;/g, "&");
    nav.classList.remove("open"); document.querySelector(".menu").setAttribute("aria-expanded", "false");
    nav.querySelectorAll("a").forEach((link) => { if (link.getAttribute("href") === page + ".html" && !link.classList.contains("btn")) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current"); });
    CB.start(main, page, search);
    const target = place && document.getElementById(place);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }
  function open(url) {
    const [, page, search = "", place = ""] = url.match(/^([\\w-]+)\\.html(\\?[^#]*)?(?:#(.*))?$/) || [];
    if (!titles[page]) return false;
    show(page, search, place);
    if (location.hash !== "#" + page) location.hash = page;
    return true;
  }
  CB.here.go = open;
  CB.here.replace = (url) => { asked[shown] = url.includes("?") ? url.slice(url.indexOf("?")) : ""; };
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.ctrlKey || event.metaKey) return;
    const url = link.getAttribute("href");
    event.preventDefault();
    if (url[0] === "#") { const target = document.getElementById(url.slice(1)); if (target) { target.scrollIntoView(); target.focus({ preventScroll: true }); } return; }
    if (!open(url)) strip.textContent = "That link goes to the app, which isn't on a server yet.";
  });
  const fromHash = () => { const page = location.hash.slice(1); return titles[page] ? page : "index"; };
  addEventListener("hashchange", () => { const page = fromHash(); if (page !== shown) show(page, asked[page] || "", ""); });
  show(fromHash(), "", "");
}`;
const safe = (js) => js.replace(/<\/script/gi, "<\\/script");
const page = `<!DOCTYPE html>
<html lang="en" class="js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${config.name} website preview</title>
<meta name="claude:search" content="Clickable preview of a customer website for ${config.name}, a dashboard for local service businesses. Visitors pick a plan, answer a short survey, try a sample demo, look at a showroom of six tools and reach a checkout page that charges nothing. Yellow, black and white with drawings of a shop and a van.">
<style>${css}
#strip{background:var(--ink);color:#fff;font-size:15px;padding:8px 16px;text-align:center;max-width:none}</style>
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<p id="strip" role="status">Preview of the website. Nothing here can charge or save anything.</p>
${header}
<main id="main" tabindex="-1"></main>
${footer}
${names.map((name) => `<template id="page-${name}">${main(read(`${name}.html`))}</template>`).join("\n")}
<script>${safe(read("assets/config.js"))}</script>
<script>${safe(read("assets/demo.js"))}</script>
<script>${safe(read("assets/app.js"))}</script>
<script>${safe(router)}</script>
</body>
</html>
`;
const out = process.argv[2] ?? `${root}/${config.name.replace(/\W+/g, "-")}-website-preview.html`;
writeFileSync(out, page);
console.log(`${out}: ${Math.round(page.length / 1024)} KB`);
