/* Everything the pages do, apart from the demo itself (demo.js). No libraries, no network calls, no cookies. */
"use strict";
window.CB = (() => {
  const config = window.CB_CONFIG;
  const TOOL_KEYS = Object.keys(config.tools);
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  const money = (dollars) => "$" + Number(dollars).toLocaleString("en-US");
  const months = config.prepaidMonths === 1 ? "month" : config.prepaidMonths + " months";

  /* The visitor's choices travel in the address: nothing is stored. Everything read back is checked against a list. */
  function choices(search) {
    const query = new URLSearchParams(search);
    const plan = pick(query.get("plan"), config.plans.map((row) => row.key), "");
    const asked = query.getAll("m").flatMap((part) => part.split(",")).filter((key) => TOOL_KEYS.includes(key));
    return {
      plan, m: TOOL_KEYS.filter((key) => asked.includes(key)),
      kind: pick(query.get("kind"), ["mobile", "stationary"], ""), size: pick(query.get("size"), ["solo", "crew", "company"], ""),
      need: pick(query.get("need"), TOOL_KEYS, ""), word: pick(query.get("word"), ["job", "appointment", "visit", "project"], ""),
    };
  }
  function address(page, now) {
    const query = new URLSearchParams();
    for (const key of ["plan", "kind", "size", "need", "word"]) if (now[key]) query.set(key, now[key]);
    if (now.plan === "custom" && now.m.length) query.set("m", now.m.join(","));
    const text = query.toString();
    return page + (text ? "?" + text : "");
  }
  function offer(now) {
    const plan = config.plans.find((row) => row.key === now.plan) || config.plans[1];
    const tools = plan.key === "custom" ? (now.m.length ? now.m : ["crm"]) : plan.tools;
    const monthly = plan.monthly + (plan.key === "custom" ? tools.reduce((sum, key) => sum + config.toolPrices[key], 0) : 0);
    return { plan, tools, monthly, today: monthly * config.prepaidMonths };
  }
  const seats = { solo: 1, crew: 2, company: 6 };
  /** The cheapest package with room for their people and every tool in use now. Null when the current one is fine. */
  function betterFit(now) {
    const current = offer(now);
    if (current.plan.people >= (seats[now.size] || 1)) return null;
    return config.plans.find((plan) => plan.key !== "custom" && plan.people >= seats[now.size] && current.tools.every((key) => plan.tools.includes(key))) || null;
  }
  function firstMonthlyCharge(from) {
    const day = from.getDate(), date = new Date(from.getFullYear(), from.getMonth() + config.prepaidMonths, 1);
    date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  const pages = {
    any(root, now) {
      const menu = document.querySelector(".menu"), nav = document.getElementById("nav");
      if (menu && !menu.dataset.ready) {
        menu.dataset.ready = "1";
        menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
        document.addEventListener("keydown", (event) => { if (event.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.focus(); } });
      }
      carry(root, now);
    },
    index(root, now) {
      let kind = now.kind || "mobile", step = 0;
      const day = root.querySelector("#day");
      const draw = (moved) => {
        window.CBDemo.day(day, { kind, step, moved });
        root.querySelectorAll("[data-side]").forEach((side) => side.classList.toggle("off", side.dataset.side !== kind));
      };
      kindButtons(root, kind, (next) => { kind = now.kind = next; draw(false); carry(root, now); });
      day.addEventListener("click", (event) => { const button = event.target.closest("[data-step]"); if (button) { step = Number(button.dataset.step); draw(true); day.querySelector(`[data-step="${step}"]`).focus(); } });
      day.addEventListener("keydown", (event) => {
        if (!event.target.closest("[data-step]") || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault(); step = (step + (event.key === "ArrowRight" ? 1 : 4)) % 5; draw(true); day.querySelector(`[data-step="${step}"]`).focus();
      });
      draw(false);
    },
    showroom(root, now) {
      let kind = now.kind || "mobile";
      const draw = () => root.querySelectorAll("[data-tool]").forEach((stage) => window.CBDemo.single(stage, stage.dataset.tool, { kind, word: kind === "mobile" ? "job" : "appointment" }));
      kindButtons(root, kind, (next) => { kind = now.kind = next; draw(); carry(root, now); });
      draw();
    },
    "get-started"(root) {
      const form = root.querySelector("#build");
      const update = () => {
        const m = [...form.querySelectorAll("[name=m]:checked")].map((box) => box.value);
        const now = offer({ plan: "custom", m: m.length ? m : ["crm"] });
        const total = m.length ? now.monthly : now.plan.monthly;
        form.querySelector("#b-month").textContent = money(total);
        form.querySelector("#b-today").textContent = money(total * config.prepaidMonths) + " today for the first " + months;
        const cheaper = config.plans.find((plan) => plan.key !== "custom" && plan.monthly <= total && plan.people >= now.plan.people && m.length && m.every((key) => plan.tools.includes(key)));
        form.querySelector("#b-hint").textContent = !m.length ? "Tick at least one tool." : cheaper ? `${cheaper.name} has all of these for ${money(cheaper.monthly)} a month, so it's the better deal.` : "";
        form.querySelector("button").disabled = !m.length;
      };
      form.addEventListener("change", update);
      form.addEventListener("submit", (event) => { event.preventDefault(); go(address("survey.html", { ...choices(location.search), ...here.now, plan: "custom", m: [...form.querySelectorAll("[name=m]:checked")].map((box) => box.value) })); });
      update();
    },
    survey(root, now) {
      const chosen = offer(now), form = root.querySelector("#survey");
      root.querySelector("#chosen").textContent = now.plan ? `Your plan: ${chosen.plan.name}.` : "You haven't picked a plan yet, so the demo will show Crew.";
      form.querySelector("#f-plan").value = chosen.plan.key;
      form.querySelector("#f-m").value = now.m.join(",");
      for (const key of ["kind", "size", "need", "word"]) if (now[key]) { const input = form.querySelector(`[name=${key}][value=${now[key]}]`); if (input) input.checked = true; }
      let worded = Boolean(now.word);
      form.addEventListener("change", (event) => {
        if (event.target.name === "word") worded = true;
        if (event.target.name === "kind" && !worded) form.querySelector(event.target.value === "mobile" ? "#w-job" : "#w-app").checked = true;
      });
      if (!worded && now.kind === "stationary") form.querySelector("#w-app").checked = true;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = (key) => form.querySelector(`[name=${key}]:checked`).value;
        go(address("demo.html", { plan: chosen.plan.key, m: now.m, kind: value("kind"), size: value("size"), need: value("need"), word: value("word") }));
      });
    },
    demo(root, now) {
      if (!now.plan) now.plan = "crew";
      const mine = offer(now);
      const kind = now.kind || "mobile", word = now.word || (kind === "mobile" ? "job" : "appointment");
      window.CBDemo.mount(root.querySelector("#demo"), root.querySelector("#try"), { kind, word, size: now.size || "crew", need: now.need, tools: mine.tools });
      const missing = now.need && !mine.tools.includes(now.need) ? config.tools[now.need] : "";
      if (missing) root.querySelector("#demo-intro").textContent += ` You asked about ${missing}, which isn't in ${mine.plan.name}.`;
      const fit = root.querySelector("#fit"), bigger = betterFit(now);
      const withNeed = missing ? config.plans.find((plan) => plan.key !== "custom" && plan.tools.includes(now.need) && plan.people >= (seats[now.size] || 1)) : null;
      const other = withNeed || bigger;
      fit.innerHTML = `<h2>If this fits</h2><p></p><p class="soft"></p><div class="row"><a class="btn wide">Go to checkout</a><a class="btn line wide">Compare plans</a></div>`;
      const [first, second] = fit.querySelectorAll("p"), links = fit.querySelectorAll("a");
      first.textContent = `You've been using ${mine.plan.name}: ${money(mine.monthly)} a month, with ${money(mine.today)} today for the first ${months}.`;
      second.textContent = other ? `${other.name}, at ${money(other.monthly)} a month, ${withNeed ? "adds " + config.tools[now.need] + " and covers" : "covers"} up to ${other.people} people.` : "There's no rush. This page's address holds your answers, so you can bookmark it and come back.";
      links[0].href = address("checkout.html", now); links[1].href = address("get-started.html", now);
      if (other) { const swap = document.createElement("a"); swap.className = "btn line wide"; swap.href = address("demo.html", { ...now, plan: other.key, m: [] }); swap.textContent = `Try ${other.name}`; links[0].after(swap); }
    },
    checkout(root, now) {
      if (!now.plan) now.plan = "crew";
      const at = (id) => root.querySelector("#" + id);
      const select = at("c-plan"), boxes = [...root.querySelectorAll("[name=ct]")];
      const draw = () => {
        const mine = offer(now);
        select.value = mine.plan.key;
        at("c-tools").hidden = mine.plan.key !== "custom";
        boxes.forEach((box) => { box.checked = mine.tools.includes(box.value); });
        at("c-includes").innerHTML = `<p><b>What you get</b></p><ul class="plain">${mine.tools.map((key) => `<li>${config.tools[key]}</li>`).join("")}<li>${mine.plan.people === 1 ? "One person" : "Up to " + mine.plan.people + " people"}</li><li>${mine.plan.texts.toLocaleString("en-US")} texts a month, once the phone carriers approve your business</li></ul>`;
        at("c-today").textContent = money(mine.today);
        at("c-month").textContent = money(mine.monthly);
        at("c-from").textContent = `From ${firstMonthlyCharge(new Date())}, each month`;
        at("c-note").innerHTML = "";
        /* When payments are on, the platform's own /buy page takes over: business name, email, agreement, then Stripe. */
        at("c-pay").innerHTML = config.checkoutLive
          ? `<a class="btn wide" href="${config.appUrl}/buy?plan=${mine.plan.key}&amp;m=${mine.tools.join(",")}">Continue to secure payment</a>`
          : `<button class="btn wide" type="button" id="c-go">Continue to secure payment</button>`;
        const button = root.querySelector("#c-go");
        if (button) button.addEventListener("click", () => { at("c-note").innerHTML = `<div class="notice"><p><b>We aren't taking payments yet.</b></p><p>Nothing was charged and nothing was sent. This page's address holds your plan, so you can bookmark it and pick up here.</p></div>`; });
      };
      const keep = () => { if (here.replace) here.replace(address("checkout.html", now)); draw(); };
      select.addEventListener("change", () => { const before = offer(now).tools; now.plan = select.value; if (now.plan === "custom" && !now.m.length) now.m = before; keep(); });
      boxes.forEach((box) => box.addEventListener("change", () => {
        const left = boxes.filter((row) => row.checked).map((row) => row.value);
        if (!left.length) { box.checked = true; return; }
        now.m = left; keep(); root.querySelector("#" + box.id).focus();
      }));
      draw();
    },
    security(root) {
      const locks = [...root.querySelectorAll(".lock")], result = root.querySelector("#break-result");
      const clear = () => { locks.forEach((lock) => lock.removeAttribute("data-state")); result.textContent = ""; };
      root.querySelector("#locks").addEventListener("change", clear);
      root.querySelector("#break-in").addEventListener("click", () => {
        clear();
        const working = locks.map((lock) => lock.querySelector("input").checked);
        const held = working.indexOf(true);
        locks.forEach((lock, index) => { if (held === -1 || index < held) lock.dataset.state = "open"; else if (index === held) lock.dataset.state = "held"; });
        result.textContent = held === 0 ? "Refused. The first lock already said no."
          : held > 0 ? `Refused. ${held === 1 ? "The first lock was broken, so the second" : "Two locks were broken, so the third"} one stopped it.`
          : "All three were switched off at once, so it would have got through. That takes three separate mistakes, and the break-in test runs before every version to catch even one.";
      });
    },
  };

  function kindButtons(root, kind, changed) {
    const buttons = [...root.querySelectorAll("[data-kind]")];
    const show = (now) => buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.kind === now)));
    buttons.forEach((button) => button.addEventListener("click", () => { show(button.dataset.kind); changed(button.dataset.kind); }));
    show(kind);
  }
  /** Links marked data-carry take the choices made so far along. A plan named in the link itself wins. */
  function carry(root, now) {
    root.querySelectorAll("a[data-carry]").forEach((link) => {
      const [page, query = ""] = link.getAttribute("href").split("?");
      const own = choices(query), next = { ...now };
      for (const key of ["plan", "kind", "size", "need", "word"]) if (own[key] && (key === "plan" || !next[key])) next[key] = own[key];
      link.setAttribute("href", address(page, next));
    });
  }

  const here = { now: {}, go: (url) => { location.href = url; }, replace: (url) => { try { history.replaceState(null, "", url); } catch { /* opened from a folder: the choice still holds on this page */ } } };
  const go = (url) => here.go(url);
  function start(root, page, search) {
    const now = here.now = choices(search);
    if (pages[page]) pages[page](root, now);
    pages.any(root, now);
  }
  return { start, here, choices, address, offer, betterFit, firstMonthlyCharge };
})();
if (document.body.dataset.page) window.CB.start(document.getElementById("main"), document.body.dataset.page, location.search);
