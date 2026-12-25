// Drawings, all made for this site. Colours come from the stylesheet's variables.
const v = (n) => `var(--${n})`;
export const shop = `<svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
<rect x="24" y="52" width="312" height="220" fill="#fff"/><path d="M300 52h36v220h-36z" fill="#e9edf0"/>
<rect x="14" y="36" width="332" height="22" rx="3" fill="${v("ink")}"/>
<rect x="96" y="66" width="168" height="30" rx="4" fill="${v("blue")}"/><path d="M112 81h52M174 81h30M214 81h34" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
<path d="M30 104h300l16 42H14z" fill="${v("red")}"/><path d="M73 104h43l-6 42H61zM159 104h42v42h-42zM244 104h43l12 42h-49z" fill="#fff"/>
<path d="M14 146a23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.4 0 23.7 14 0 0 0 47.6 0z" fill="${v("red-deep")}"/>
<rect x="44" y="172" width="150" height="76" fill="${v("sky")}"/><path d="M44 172h70l-44 76H44z" fill="#fff" opacity=".45"/>
<path d="M70 248v-22h22v22M104 248v-34h20v34M136 248v-16h34v16" fill="none" stroke="${v("ink")}" stroke-width="5"/><rect x="44" y="172" width="150" height="76" fill="none" stroke="${v("ink")}" stroke-width="6"/>
<rect x="222" y="166" width="76" height="106" fill="${v("ink")}"/><rect x="232" y="176" width="56" height="60" fill="${v("sky")}"/><rect x="242" y="190" width="36" height="20" rx="2" fill="${v("sun")}"/><circle cx="284" cy="248" r="4" fill="${v("sun")}"/>
</svg>`;
export const van = `<svg viewBox="0 0 400 240" aria-hidden="true" focusable="false">
<path d="M52 44h196M74 44v16M220 44v16M60 36h190" stroke="${v("ink")}" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="M28 60h226c10 0 18 4 24 12l38 52 48 14c10 3 16 11 16 22v36H28c-8 0-14-6-14-14V74c0-8 6-14 14-14z" fill="#fff"/>
<path d="M14 152h366v44H28c-8 0-14-6-14-14z" fill="${v("blue")}"/><path d="M14 142h352c5 3 9 7 12 12H14z" fill="${v("sun-deep")}"/>
<path d="M256 78h6c4 0 8 2 10 5l30 41h-46z" fill="${v("sky")}" stroke="${v("ink")}" stroke-width="5" stroke-linejoin="round"/>
<path d="M242 66v126M110 66v80" stroke="#cfd6db" stroke-width="3"/><rect x="250" y="136" width="20" height="6" rx="3" fill="${v("ink")}"/>
<rect x="40" y="82" width="54" height="42" rx="4" fill="${v("red")}"/><path d="m52 104 10 10 20-22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M126 90h92M126 108h64" stroke="${v("ink")}" stroke-width="8" stroke-linecap="round"/>
<rect x="364" y="156" width="16" height="16" rx="3" fill="${v("sun")}"/>
<g fill="${v("ink")}"><circle cx="88" cy="198" r="30"/><circle cx="310" cy="198" r="30"/></g><g fill="#cfd6db"><circle cx="88" cy="198" r="13"/><circle cx="310" cy="198" r="13"/></g>
</svg>`;
// The street behind the hero: far roofs, a tree line, the road.
export const street = `<svg class="skyline" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<path d="M0 220V120h70V84l48-34 48 34v36h60V70h110v50h40V92l40-28 40 28v28h90V56h84v64h60V96h120v24h44V78l52-36 52 36v42h70V64h96v56h40V90l44-30 44 30v30h88V74h100v146z" fill="${v("sun-deep")}" opacity=".55"/>
<path d="M0 220v-64h90v-26h70v26h120v-40h80v40h200v-28h90v28h150v-44h76v44h180v-30h96v30h148v-40h70v40h70v64z" fill="${v("sun-deep")}"/>
<path d="M0 186h1440v34H0z" fill="${v("ink")}"/><path d="M20 203h60M140 203h60M260 203h60M380 203h60M500 203h60M620 203h60M740 203h60M860 203h60M980 203h60M1100 203h60M1220 203h60M1340 203h60" stroke="${v("sun")}" stroke-width="4"/>
</svg>`;
export const vault = `<svg viewBox="0 0 420 320" role="img" aria-label="Three businesses side by side, each behind its own locked door">
<rect x="10" y="40" width="400" height="270" rx="6" fill="#fff"/><path d="M10 46a6 6 0 0 1 6-6h388a6 6 0 0 1 6 6v18H10z" fill="${v("ink")}"/>
${[0, 1, 2].map((i) => { const x = 28 + i * 126; const c = ["red", "blue", "ink"][i]; return `<g><rect x="${x}" y="84" width="112" height="206" fill="${v(c)}"/><rect x="${x + 10}" y="94" width="92" height="80" fill="#fff" opacity=".16"/><rect x="${x + 10}" y="186" width="92" height="94" fill="#fff" opacity=".16"/><rect x="${x + 28}" y="146" width="56" height="50" rx="7" fill="${v("sun")}"/><path d="M${x + 40} 146v-14a16 16 0 0 1 32 0v14" fill="none" stroke="${v("sun")}" stroke-width="9"/><path d="M${x + 56} 164v14" stroke="${v("ink")}" stroke-width="8" stroke-linecap="round"/></g>`; }).join("")}
</svg>`;
const icon = (body) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
const S = `fill="none" stroke="${v("ink")}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
export const icons = {
  talk: icon(`<path d="M6 8h28v20H18l-8 7v-7H6z" fill="${v("sky")}"/><path d="M6 8h28v20H18l-8 7v-7H6z" ${S}/><path d="M40 18h2v16h-4v6l-7-6h-9" ${S}/><path d="M13 16h14M13 21h8" ${S}/>`),
  calendar: icon(`<path d="M6 10h36v32H6z" fill="#fff"/><path d="M6 10h36v9H6z" fill="${v("red")}"/><path d="M6 10h36v32H6zM15 5v9M33 5v9" ${S}/><path d="m16 30 6 6 11-11" ${S}/>`),
  money: icon(`<path d="M10 5h28v38l-5-4-4 4-5-4-5 4-4-4-5 4z" fill="#fff"/><path d="M10 5h28v38l-5-4-4 4-5-4-5 4-4-4-5 4z" ${S}/><path d="M17 14h14M17 21h14" ${S}/><path d="M24 28h7" stroke="${v("green")}" stroke-width="5" stroke-linecap="round"/>`),
  team: icon(`<circle cx="24" cy="24" r="18" fill="${v("sun")}"/><circle cx="24" cy="24" r="18" ${S}/><path d="M24 13v11l8 5" ${S}/>`),
  ads: icon(`<path d="M6 40V28h8v12zM20 40V18h8v22z" fill="${v("blue")}"/><path d="M34 40V8h8v32z" fill="${v("red")}"/><path d="M4 42h40M6 40V28h8v12M20 40V18h8v22M34 40V8h8v32" ${S}/>`),
  plug: icon(`<path d="M5 8h38v26H5z" fill="${v("sky")}"/><path d="M5 8h38v26H5zM5 15h38M17 42h14M24 34v8" ${S}/><path d="M19 21l-5 4 5 4M29 21l5 4-5 4" ${S}/>`),
};
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#ffc72c"/><path d="M7 8h8v7H7zM17 8h8v7h-8zM7 17h8v7H7z" fill="#15202b"/><path d="M17 17h8v7h-8z" fill="#d93a22"/></svg>`;
