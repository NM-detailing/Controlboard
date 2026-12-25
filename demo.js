/* The demo. It lives in the visitor's browser: made-up data, nothing kept, nothing sent.
   Words stay general on purpose ("job", "visit"). A customer names their own services in the real app. */
"use strict";
window.CBDemo = (() => {
  const LABELS = window.CB_CONFIG.tools;
  const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (cents) => (cents < 0 ? "-" : "") + "$" + (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
  const upper = (text) => text[0].toUpperCase() + text.slice(1);
  const a = (word) => (/^[aeiou]/i.test(word) ? "an " : "a ") + word;
  const STAGES = ["New", "Contacted", "Booked", "Done"], STAGE_TONE = ["r", "y", "b", "g"];
  const SLOTS = ["9:00 AM", "10:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"];
  const BUSINESS = "Riverside Services";
  /* Eight weeks of made-up ad results: dollars spent and leads that came in. */
  const ADS = { Meta: { spend: [140, 150, 145, 150, 155, 150, 150, 150], leads: [9, 11, 10, 12, 12, 13, 12, 14] }, Google: { spend: [95, 100, 100, 105, 100, 95, 100, 100], leads: [5, 4, 5, 4, 4, 3, 4, 3] } };
  const sum = (list) => list.reduce((total, value) => total + value, 0);

  /** The same estimate the app makes (src/lib/ad-estimates.ts): a range about 8 in 10 weeks should land in, never one number. */
  function estimate(weekly) {
    const spend = sum(ADS.Meta.spend) + sum(ADS.Google.spend), leads = sum(ADS.Meta.leads) + sum(ADS.Google.leads);
    const highest = Math.max(...ADS.Meta.spend.map((value, index) => value + ADS.Google.spend[index]));
    if (weekly > highest * 1.5) return null;
    const expected = weekly / (spend / leads), spread = 1.2816 * Math.sqrt(expected + (expected * expected) / leads);
    return [Math.max(0, Math.floor(expected - spread)), Math.ceil(expected + spread)];
  }

  function fresh(options) {
    const word = options.word || "job", mobile = options.kind !== "stationary";
    const services = [[`Small ${word}`, 6000], [`Standard ${word}`, 12000], [`Large ${word}`, 35000]];
    const place = (street) => (mobile ? street : "");
    const people = [{ name: "Taylor", hours: 31.5, rate: 1900, ok: false }, { name: "Morgan", hours: 24, rate: 2100, ok: true }];
    if (options.size === "company") people.push({ name: "Riley", hours: 38, rate: 2000, ok: false }, { name: "Quinn", hours: 40, rate: 2300, ok: true });
    return {
      word, mobile, services, size: options.size || "crew", tools: options.tools, tab: "board", open: 1, service: 1,
      leads: [
        { id: 1, name: "Jordan Pratt", stage: 0, place: place("14 Elm Street"), thread: [["in", "Missed call, 7:52 AM"], ["out", `${BUSINESS}: sorry we missed your call. You can book a time with us here: riverside.example/book`, "Sent by itself"], ["in", "Thanks! Do you have anything this week?"]] },
        { id: 2, name: "Sam Okafor", stage: 1, place: place("220 Lake Road"), thread: [["in", `Website form: How much is ${a(services[2][0].toLowerCase())}?`], ["out", "Usually around $350. I can take a look on Thursday."]] },
        { id: 3, name: "Alex Rivera", stage: 2, place: place("8 Mill Lane"), thread: [["in", "See you at 10:30!"]] },
      ],
      visits: [{ slot: "10:30 AM", name: "Alex Rivera", what: services[1][0], who: "Taylor", place: place("8 Mill Lane") }],
      invoices: [{ id: 101, name: "Casey Lind", cents: 12000, state: "Sent" }, { id: 100, name: "Robin Hale", cents: 35000, state: "Paid" }, { id: 99, name: "Drew Santos", cents: 28000, state: "Paid" }],
      spent: [[mobile ? "Fuel" : "Utilities", 5200], ["Supplies", 6400]],
      people, clocked: false, shift: 0, weekly: 250, ownRate: 30, adNote: "", fresh: "", forms: 0, tried: new Set(),
    };
  }

  const tag = (text, tone) => `<span class="tag ${tone || ""}">${esc(text)}</span>`;
  const row = (main, end) => `<li><span>${main}</span><span class="end">${end || ""}</span></li>`;
  const pay = (person) => Math.round(person.hours * person.rate);
  const has = (s, tool) => s.tools.includes(tool);
  const totals = (s) => {
    const income = sum(s.invoices.filter((item) => item.state === "Paid").map((item) => item.cents));
    const ads = has(s, "adControl") ? 25000 : 0;
    return { income, ads, costs: sum(s.spent.map((item) => item[1])) + ads };
  };

  const says = (s) => {
    const range = estimate(s.weekly), daily = Math.floor(s.weekly / 7) * 100;
    return `<p>${range ? `Expect <b>${range[0]} to ${range[1]} leads</b>. About 8 in 10 weeks should land in that range.` : "You've never spent this much in a week, so there's no honest estimate."}</p><p class="soft small">That's about ${money(daily)} a day. On a busy day it can reach ${money(daily * 2)}.</p>`;
  };

  const panes = {
    board(s) {
      const t = totals(s), newest = s.leads.filter((lead) => lead.stage === 0).length;
      const cards = {
        crm: [[["New", newest], ["In progress", s.leads.filter((lead) => lead.stage === 1 || lead.stage === 2).length]], s.leads.slice(0, 3).map((lead) => row(esc(lead.name), tag(STAGES[lead.stage], STAGE_TONE[lead.stage])))],
        bookingEngine: [[[s.mobile ? "Stops today" : "Booked today", s.visits.length], ["Times still open", SLOTS.length - s.visits.length]], s.visits.slice(0, 3).map((visit) => row(`${visit.slot}, ${esc(visit.name)}`, tag(visit.what)))],
        invoicingAndLedger: [[["Paid this month", money(t.income)], ["After expenses", money(t.income - t.costs)]], s.invoices.filter((item) => item.state === "Sent").map((item) => row(`${esc(item.name)}, ${money(item.cents)}`, tag("Waiting", "y")))],
        staffManagement: [[["Clocked in now", 1 + Number(s.clocked)], ["Pay this week", money(sum(s.people.map(pay)))]], s.people.filter((person) => !person.ok).map((person) => row(`${person.name}, ${person.hours} hours`, tag("To approve", "y")))],
        adControl: [[["Meta, per lead", money(1280)], ["Google, per lead", money(2484)]], [row("Meta", tag("Costs less", "g")), row("Google", tag("Costs more", "y"))]],
        apiAccess: [[["From your website", 4 + s.forms], ["Forms connected", 1]], [row("riverside.example", tag("Working", "g"))]],
      };
      return `<div class="cards">${s.tools.map((key) => { const [figures, lines] = cards[key]; return `<button type="button" class="card press" data-act="tab" data-value="${key}" id="d-card-${key}"><span class="card-title">${LABELS[key]}</span><span class="nums">${figures.map(([k, n]) => `<span><span class="k">${k}</span><span class="n">${n}</span></span>`).join("")}</span><span class="lines">${lines.length ? lines.join("").replace(/<li>/g, '<span class="li">').replace(/<\/li>/g, "</span>") : '<span class="li soft">Nothing waiting for you.</span>'}</span></button>`; }).join("")}</div>`;
    },
    crm(s) {
      const now = s.leads.find((lead) => lead.id === s.open) || s.leads[0];
      return `<div class="cards"><div class="card"><h3>Your customers</h3><ul class="lines">${s.leads.map((lead) => row(`<button type="button" class="linkish" data-act="open" data-value="${lead.id}" id="d-open-${lead.id}">${esc(lead.name)}</button>${lead.place ? `<br><span class="soft small">${lead.place}</span>` : ""}`, tag(STAGES[lead.stage], STAGE_TONE[lead.stage]) + (lead.stage < 3 ? `<button type="button" class="btn line sm" data-act="advance" data-value="${lead.id}" id="d-adv-${lead.id}">Move to ${STAGES[lead.stage + 1].toLowerCase()}</button>` : ""))).join("")}</ul></div>
<div class="card"><h3>${esc(now.name)}</h3><div class="thread">${now.thread.map(([side, text, note]) => `<div class="note-${side}">${note ? `<b>${note}</b>` : ""}${esc(text)}</div>`).join("")}</div>
<form class="say" data-act="reply"><input id="d-reply" aria-label="Write a reply to ${esc(now.name)}" placeholder="Write a reply" maxlength="160" autocomplete="off"><button class="btn sm" type="submit">Send</button></form><p class="soft small">Pretend only. No text leaves this page.</p></div></div>`;
    },
    bookingEngine(s) {
      const day = SLOTS.map((slot) => {
        const visit = s.visits.find((item) => item.slot === slot);
        if (!visit) return `<li><time>${slot}</time><span class="free">Open</span></li>`;
        return `<li><time>${slot}</time><span class="slot${s.fresh === slot ? " new" : ""}">${esc(visit.name)}, ${visit.what.toLowerCase()}<small>${visit.place ? visit.place : `With ${visit.who}`}</small></span></li>${s.mobile ? '<li><span></span><span class="gap">30 minutes to get to the next one</span></li>' : ""}`;
      }).join("");
      return `<div class="cards"><div class="card"><h3>What your customer sees</h3><div class="field-row"><label for="d-service">What do you need?</label><select class="field" id="d-service" data-act="service">${s.services.map(([name, cents], index) => `<option value="${index}"${index === s.service ? " selected" : ""}>${name}, ${money(cents)}</option>`).join("")}</select></div>
<p>Pick a time:</p><div class="slots">${SLOTS.map((slot, index) => { const taken = s.visits.some((item) => item.slot === slot); return `<button type="button" data-act="book" data-value="${slot}" id="d-slot-${index}"${taken ? " disabled" : ""}>${slot}</button>`; }).join("")}</div>
<p class="say-ok" role="status">${s.fresh ? `Booked for ${s.fresh}. A confirmation goes out by itself.` : ""}</p></div>
<div class="card"><h3>What you see</h3><ul class="agenda">${day}</ul></div></div>`;
    },
    invoicingAndLedger(s) {
      const t = totals(s), items = [...s.spent.map(([name, cents]) => [name, cents, ""]), ...(t.ads ? [["Ads", t.ads, "y"]] : [])];
      const most = Math.max(t.income, 1);
      return `<div class="cards"><div class="card"><h3>Invoices</h3><ul class="lines">${s.invoices.map((item) => row(`<b>${esc(item.name)}</b>, ${money(item.cents)}`, tag(item.state === "Sent" ? "Waiting" : "Paid", item.state === "Sent" ? "y" : "g") + (item.state === "Sent" ? `<button type="button" class="btn line sm" data-act="paid" data-value="${item.id}" id="d-paid-${item.id}">Customer pays</button>` : ""))).join("")}</ul><button type="button" class="btn sm" data-act="invoice" id="d-invoice">Send a new invoice</button></div>
<div class="card"><h3>This month</h3><div class="bars"><div class="bar"><span>Paid to you</span><i class="g" data-w="${(t.income / most) * 100}"></i><b>${money(t.income)}</b></div>${items.map(([name, cents, tone]) => `<div class="bar"><span>${name}</span><i class="${tone || "r"}" data-w="${(cents / most) * 100}"></i><b>${money(cents)}</b></div>`).join("")}</div><p class="total"><span>What's left</span><span>${money(t.income - t.costs)}</span></p><button type="button" class="btn line sm" data-act="expense" id="d-expense">Add a $45 expense</button>${t.ads ? '<p class="soft small">Ad spend is written in every Sunday.</p>' : ""}</div></div>`;
    },
    staffManagement(s) {
      const me = s.people[0];
      return `<div class="cards"><div class="card"><h3>Hours to approve</h3><ul class="lines">${s.people.map((person, index) => row(`<b>${person.name}</b><br><span class="soft small">${person.hours} hours at ${money(person.rate)}, ${money(pay(person))} before tax</span>`, person.ok ? tag("Approved", "g") : `<button type="button" class="btn sm" data-act="approve" data-value="${index}" id="d-ok-${index}">Approve</button>`)).join("")}</ul><p class="soft small">Approved hours go to your payroll provider as a file. The app never moves wages.</p></div>
<div class="card"><h3>What Taylor sees</h3><div class="phone"><p><b>${s.clocked ? "You're clocked in" : "Ready to start?"}</b></p><button type="button" class="btn${s.clocked ? " line" : ""}" data-act="clock" id="d-clock">${s.clocked ? "Clock out" : "Clock in"}</button><p class="small"><b>Next shifts</b><br>Wednesday, 8 AM to 4 PM<br>Thursday, 8 AM to noon</p><p class="small"><b>This week</b><br>${me.hours} hours, ${money(pay(me))} before tax</p></div></div></div>`;
    },
    adControl(s) {
      const cost = (name) => Math.round((sum(ADS[name].spend) / sum(ADS[name].leads)) * 100);
      return `<div class="cards"><div class="card"><h3>What one lead cost you</h3><div class="bars"><div class="bar"><span>Meta</span><i data-w="${(cost("Meta") / cost("Google")) * 100}"></i><b>${money(cost("Meta"))}</b></div><div class="bar"><span>Google</span><i class="r" data-w="100"></i><b>${money(cost("Google"))}</b></div></div><p class="soft small">From the last 8 weeks: ${sum(ADS.Meta.leads)} leads from Meta, ${sum(ADS.Google.leads)} from Google.</p></div>
<div class="card"><h3>Next week's budget</h3><label for="d-budget"><b class="price" id="d-price">${money(s.weekly * 100)}</b> a week</label><input type="range" id="d-budget" data-act="budget" min="50" max="600" step="10" value="${s.weekly}">
<div class="stack" id="d-says">${says(s)}</div>
<button type="button" class="btn sm" data-act="setbudget" id="d-set">Use this budget</button><p class="say-ok" role="status">${s.adNote}</p></div></div>`;
    },
    apiAccess(s) {
      return `<div class="cards"><div class="card"><h3>Your own website</h3><form class="stack" data-act="form"><div class="field-row"><label for="d-form-name">Name</label><input class="field" id="d-form-name" maxlength="40" value="Avery Quinn" autocomplete="off"></div><div class="field-row"><label for="d-form-text">Message</label><input class="field" id="d-form-text" maxlength="120" value="Could you call me back about ${a(s.word)} next week?" autocomplete="off"></div><button class="btn sm" type="submit">Send the form</button></form></div>
<div class="card"><h3>New on your board</h3>${s.forms ? `<ul class="lines">${s.leads.filter((lead) => lead.form).map((lead) => row(`<b>${esc(lead.name)}</b><br><span class="soft small">${esc(lead.thread[0][1])}</span>`, tag("New", "r"))).join("")}</ul><p class="say-ok" role="status">It got an automatic first reply too.</p>` : '<p class="soft">Send the form and watch this side.</p>'}</div></div>`;
    },
  };

  const TASKS = { crm: "Answer Jordan, who called while you were busy", bookingEngine: "Book a time the way a customer would", invoicingAndLedger: "Let Casey pay an invoice and watch what's left", staffManagement: "Approve Taylor's hours", adControl: "Try a different ad budget", apiAccess: "Send a message from your own website" };

  /** One press or change. Returns false when nothing has to be redrawn. */
  function act(s, name, value, element) {
    const lead = s.leads.find((item) => item.id === Number(value));
    if (name !== "book") s.fresh = "";
    if (name === "tab") s.tab = value;
    else if (name === "open") s.open = lead.id;
    else if (name === "advance") { lead.stage += 1; s.open = lead.id; }
    else if (name === "reply") {
      const text = element.querySelector("input").value.trim();
      if (!text) return false;
      const now = s.leads.find((item) => item.id === s.open);
      now.thread.push(["out", text]); if (now.stage === 0) now.stage = 1; s.tried.add("crm");
    }
    else if (name === "service") s.service = Number(element.value);
    else if (name === "book") {
      if (s.visits.some((visit) => visit.slot === value)) return false;
      s.visits.push({ slot: value, name: "You", what: s.services[s.service][0], who: s.visits.length % 2 ? "Morgan" : "Taylor", place: s.mobile ? "Your address" : "" });
      s.fresh = value; s.tried.add("bookingEngine");
    }
    else if (name === "paid") { s.invoices.find((item) => item.id === Number(value)).state = "Paid"; s.tried.add("invoicingAndLedger"); }
    else if (name === "invoice") s.invoices.unshift({ id: 101 + s.invoices.length, name: ["Jordan Pratt", "Sam Okafor", "Alex Rivera"][s.invoices.length % 3], cents: s.services[1][1], state: "Sent" });
    else if (name === "expense") { const same = s.spent.find((item) => item[0] === "Equipment"); if (same) same[1] += 4500; else s.spent.push(["Equipment", 4500]); }
    else if (name === "approve") { s.people[Number(value)].ok = true; s.tried.add("staffManagement"); }
    else if (name === "clock") { s.clocked = !s.clocked; if (!s.clocked) { s.people[0].hours += 0.5; s.people[0].ok = false; } }
    else if (name === "budget") { s.weekly = Number(element.value); s.adNote = ""; s.tried.add("adControl"); }
    else if (name === "setbudget") s.adNote = "Planned. In the real app this waits for your yes, and for Google and Meta to have approved the connection.";
    else if (name === "form") {
      const who = element.querySelector("#d-form-name").value.trim() || "Website visitor", text = element.querySelector("#d-form-text").value.trim() || "Please call me back.";
      s.forms += 1; s.leads.unshift({ id: 200 + s.forms, name: who, stage: 0, place: "", form: true, thread: [["in", "Website form: " + text], ["out", `Thanks for reaching out to ${BUSINESS}. Pick a time that suits you here: riverside.example/book`, "Sent by itself"]] });
      s.tried.add("apiAccess");
    }
    return true;
  }

  /** Redraws the box and puts the keyboard focus back where it was. */
  function paint(box, html) {
    const id = box.contains(document.activeElement) ? document.activeElement.id : "";
    const strip = box.querySelector(".tabs"), left = strip ? strip.scrollLeft : 0;
    box.innerHTML = html;
    box.querySelectorAll("[data-w]").forEach((bar) => { bar.style.width = Math.max(2, Math.min(100, Number(bar.dataset.w))) + "%"; });
    const next = box.querySelector(".tabs"); if (next) next.scrollLeft = left;
    if (id) { const back = document.getElementById(id); if (back && !back.disabled) back.focus({ preventScroll: true }); else { const pane = box.querySelector(".pane,.card"); if (pane) { pane.tabIndex = -1; pane.focus({ preventScroll: true }); } } }
  }
  function listen(box, state, draw) {
    box.onclick = (event) => { const el = event.target.closest("button[data-act]"); if (el && act(state(), el.dataset.act, el.dataset.value, el)) draw(el.dataset.act); };
    box.onsubmit = (event) => { event.preventDefault(); if (act(state(), event.target.dataset.act, "", event.target)) draw("submit"); };
    box.onchange = (event) => { const el = event.target; if (el.matches("select[data-act],input[type=range][data-act]") && act(state(), el.dataset.act, el.value, el)) draw("change"); };
    /* While the slider is being dragged only the words beside it change. Redrawing it would drop it from the finger. */
    box.oninput = (event) => { const el = event.target; if (!el.matches("input[type=range][data-act]")) return; act(state(), el.dataset.act, el.value, el); box.querySelector("#d-price").textContent = money(state().weekly * 100); box.querySelector("#d-says").innerHTML = says(state()); };
  }

  /** The whole board, set up from the survey's answers. */
  function mount(box, tryBox, options) {
    const s = fresh(options);
    const tasks = [...new Set([options.need, ...options.tools])].filter((key) => options.tools.includes(key)).slice(0, 3);
    if (options.need && options.tools.includes(options.need)) s.tab = options.need;
    const draw = () => {
      paint(box, `<div class="demo"><div class="demo-top"><span>${BUSINESS}</span><span>Demo with made-up data</span></div><div class="tabs" role="tablist" aria-label="Tools"><button type="button" role="tab" id="d-tab-board" data-act="tab" data-value="board" aria-selected="${s.tab === "board"}">The board</button>${s.tools.map((key) => `<button type="button" role="tab" id="d-tab-${key}" data-act="tab" data-value="${key}" aria-selected="${s.tab === key}">${LABELS[key]}</button>`).join("")}</div><div class="pane" role="tabpanel">${panes[s.tab](s)}</div></div>`);
      const strip = box.querySelector(".tabs"), chosen = strip.querySelector("[aria-selected=true]");
      if (chosen.offsetLeft < strip.scrollLeft || chosen.offsetLeft + chosen.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = chosen.offsetLeft - 12;
      const done = tasks.every((key) => s.tried.has(key));
      tryBox.innerHTML = `<p><b>${done ? "That's the heart of it. Look around as long as you like." : "Three things to try"}</b></p><ol>${tasks.map((key) => `<li class="${s.tried.has(key) ? "done" : ""}"><button type="button" data-go="${key}">${TASKS[key]}</button></li>`).join("")}</ol>`.replace("Three things", ["", "One thing", "Two things", "Three things"][tasks.length]);
    };
    tryBox.onclick = (event) => { const el = event.target.closest("[data-go]"); if (el) { s.tab = el.dataset.go; draw(); const tab = document.getElementById("d-tab-" + s.tab); tab.focus({ preventScroll: true }); if (box.scrollIntoView) box.scrollIntoView({ block: "nearest" }); } };
    listen(box, () => s, draw);
    draw();
    return s;
  }
  /** One tool on its own, for the showroom. */
  function single(box, tool, options) {
    const s = fresh({ ...options, tools: [tool] });
    const draw = () => paint(box, panes[tool](s));
    listen(box, () => s, draw);
    draw();
    return s;
  }

  /** The front page's board: one day in five moments. */
  function day(box, { kind, step, moved }) {
    const mobile = kind === "mobile", word = mobile ? "job" : "appointment";
    const text = (side, words, note) => `<div class="note-${side}">${note ? `<b>${note}</b>` : ""}${words}</div>`;
    const moments = [
      ["7:52", "7:52 AM: a call you couldn't take", `<p>${mobile ? "You're already driving" : "Someone's already at the counter"}. Jordan's call rings out, lands on the board and gets an answer anyway.</p>` + text("in", "Missed call from Jordan Pratt") + text("out", `${BUSINESS}: sorry we missed your call. You can book a time with us here.`, "Sent by itself"), [1, 2, 28000, 11600]],
      ["8:05", "8:05 AM: Jordan books in", `<p>${mobile ? "The page only offers times that leave you room to get there." : "The page only offers times when one of your people is free."}</p>` + text("in", `Jordan Pratt picked 1:00 PM${mobile ? ", 14 Elm Street" : ", with Taylor"}`) + text("out", "You're booked for 1:00 PM today.", "Confirmation, sent by itself"), [0, 3, 28000, 11600]],
      ["1:00", `1:00 PM: the ${word}`, `<p>${mobile ? "Name, address and what was asked for are on your phone. Taylor clocks in from the driveway." : "Taylor is clocked in and knows who's coming and what for. The next customer can already see that 1:00 is gone."}</p>` + text("in", mobile ? "Jordan Pratt, 14 Elm Street, standard job" : "Jordan Pratt, standard appointment, with Taylor"), [0, 3, 28000, 11600]],
      ["2:40", "2:40 PM: paid before you've packed up", `<p>You send the invoice from your phone. Jordan pays by card, straight into your own Stripe account.</p>` + text("out", "Invoice for $120.00, with a link to pay") + text("in", "Paid $120.00"), [0, 3, 40000, 11600]],
      ["6:00", "6:00 PM: nothing left to type up", `<p>${mobile ? "Fuel and supplies" : "Supplies"} go in, and the board shows what the day left you. Taylor's hours wait for your OK at the end of the week.</p>` + text("in", `${mobile ? "Fuel and supplies" : "Supplies"}, $62.00`), [0, 3, 40000, 17800]],
    ];
    const names = ["Waiting for a reply", mobile ? "Stops today" : "Booked today", "Paid this week", "Spent this week"];
    const show = (figures) => [figures[0], figures[1], money(figures[2]), money(figures[3])];
    const now = moments[step], before = show(moments[Math.max(0, step - 1)][3]), values = show(now[3]);
    box.querySelector(".hours").innerHTML = moments.map((moment, index) => `<button type="button" role="tab" data-step="${index}" id="h-${index}" aria-selected="${index === step}" tabindex="${index === step ? 0 : -1}">${moment[0]}</button>`).join("");
    box.querySelector(".scene").innerHTML = `<h3>${now[1]}</h3>${now[2]}`;
    box.querySelector(".figures").innerHTML = names.map((name, index) => `<div><dt>${name}</dt><dd${moved && step > 0 && before[index] !== values[index] ? ' class="changed"' : ""}>${values[index]}</dd></div>`).join("");
  }
  return { mount, single, day, estimate };
})();
