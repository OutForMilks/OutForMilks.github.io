// Home page, below the hero, built from the same TOML files as the CV
// (content/cv), so each piece of work lives in one place:
//   Current work             research still running ("Present"), each a spread
//   Research & publications  every paper: conference, year, title, authors,
//                            laid out like a "latest press" page
//   Projects                 software projects, styled like a GitHub profile
import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.3.0/+esm";
import { loadToml } from "./content.js";

const FOLDER = "content/cv";
const inline = (text) => marked.parseInline(text.trim());

// "[1], [2]" in a research entry point at the numbered papers further down
const linkPubs = (html) => html.replace(/\[(\d+)\]/g, '<a href="#pub-$1">[$1]</a>');

// open links to other sites in a new tab
function outward(root) {
  root.querySelectorAll('a[href^="http"]').forEach((a) => {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
}

// The last year mentioned, for sorting: "May 2026–Aug 2026" -> 2026
const lastYear = (text) => Number((String(text).match(/\d{4}/g) || [0]).pop());

// One entry's Markdown, split for the layout: its bold first line becomes the
// title (anything after it the subtitle), the short lines under it the
// details, and the bullets onward the body.
function splitEntry(markdown) {
  const box = document.createElement("div");
  box.innerHTML = marked.parse(markdown);
  const first = box.firstElementChild;
  let title = "";
  let subtitle = "";
  if (first && first.tagName === "P" && first.querySelector("strong")) {
    const strong = first.querySelector("strong");
    title = strong.innerHTML;
    strong.remove();
    subtitle = first.innerHTML.replace(/^\s*[|:–—-]\s*/, "").trim();
    first.remove();
  }
  const meta = [];
  while (box.firstElementChild && box.firstElementChild.tagName === "P" && !/^Publications:/.test(box.firstElementChild.textContent)) {
    meta.push(box.firstElementChild.outerHTML);
    box.firstElementChild.remove();
  }
  const bullets = Array.from(box.querySelectorAll("li"), (li) => li.innerHTML);
  return { title, subtitle, meta: meta.join(""), body: linkPubs(box.innerHTML), bullets };
}

// ---------- Current work ----------

// a drawing for Salitag: the Taglish word nag-facebook as three plastic
// toy bricks. The Filipino "nag" and the hyphen are in place; the English
// "facebook" still hovers above its spot, because the work isn't done.
// (made by build/make_bricks.py)
const FIGURES = {
  taglish: `<div class="art wip" role="img" aria-label="Work in progress: the Taglish word nag-facebook as toy bricks. The Filipino brick nag and a hyphen are in place; the English brick facebook still hovers above its spot.">
      <svg class="wip-svg" viewBox="0 7 558 289" aria-hidden="true" focusable="false">
        <defs><filter id="brick-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="nag-f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f17752"/><stop offset="1" stop-color="#ee5527"/></linearGradient>
    <linearGradient id="nag-s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d73f11"/><stop offset="1" stop-color="#ba360f"/></linearGradient>
    <linearGradient id="nag-c" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f16f48"/><stop offset=".55" stop-color="#f38260"/><stop offset="1" stop-color="#e04112"/></linearGradient><linearGradient id="dash-f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b2b7bd"/><stop offset="1" stop-color="#99a0a8"/></linearGradient>
    <linearGradient id="dash-s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#808993"/><stop offset="1" stop-color="#717a84"/></linearGradient>
    <linearGradient id="dash-c" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#adb2b9"/><stop offset=".55" stop-color="#babfc4"/><stop offset="1" stop-color="#868e98"/></linearGradient><linearGradient id="fb-f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4c90da"/><stop offset="1" stop-color="#2b79cd"/></linearGradient>
    <linearGradient id="fb-s" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2363a7"/><stop offset="1" stop-color="#1e548d"/></linearGradient>
    <linearGradient id="fb-c" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#438bd8"/><stop offset=".55" stop-color="#5998dc"/><stop offset="1" stop-color="#2568af"/></linearGradient></defs>
        <path d="M24.0 250.0 L200.0 250.0 L226.4 201.6 L50.4 201.6 Z" transform="translate(6 6)" fill="#1a1a1a" opacity="0.35" filter="url(#brick-blur)"/><path d="M200.0 250.0 L244.0 250.0 L270.4 201.6 L226.4 201.6 Z" transform="translate(6 6)" fill="#1a1a1a" opacity="0.35" filter="url(#brick-blur)"/><path d="M250.0 250.0 L530.0 250.0 L556.4 201.6 L276.4 201.6 Z" transform="translate(6 6)" fill="#1a1a1a" opacity="0.18" filter="url(#brick-blur)"/><g class="brick brick-nag"><path d="M24.0 197.2 L200.0 197.2 L226.4 148.8 L50.4 148.8 Z" fill="#f38665"/><path d="M200.0 197.2 L226.4 148.8 L226.4 201.6 L200.0 250.0 Z" fill="url(#nag-s)"/><rect x="24.0" y="197.2" width="176" height="52.8" fill="url(#nag-f)"/><rect x="26.0" y="198.7" width="172" height="3" fill="#ffffff" opacity=".28"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 65.8 160.9)" fill="#d73f11"/><rect x="52.0" y="152.1" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 65.8 152.1)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 65.8 152.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 109.8 160.9)" fill="#d73f11"/><rect x="96.0" y="152.1" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 109.8 152.1)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 109.8 152.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 153.8 160.9)" fill="#d73f11"/><rect x="140.0" y="152.1" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 153.8 152.1)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 153.8 152.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 197.8 160.9)" fill="#d73f11"/><rect x="184.0" y="152.1" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 197.8 152.1)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 197.8 152.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 52.6 185.1)" fill="#d73f11"/><rect x="38.8" y="176.3" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 52.6 176.3)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 52.6 176.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 96.6 185.1)" fill="#d73f11"/><rect x="82.8" y="176.3" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 96.6 176.3)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 96.6 176.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 140.6 185.1)" fill="#d73f11"/><rect x="126.8" y="176.3" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 140.6 176.3)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 140.6 176.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 184.6 185.1)" fill="#d73f11"/><rect x="170.8" y="176.3" width="27.6" height="8.8" fill="url(#nag-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 184.6 176.3)" fill="#f49578"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 184.6 176.3)" fill="#ffffff" opacity=".12"/><text x="112.0" y="235.8" text-anchor="middle" class="brick-word" style="font-size:34px">nag</text></g><g class="brick brick-dash"><path d="M200.0 197.2 L244.0 197.2 L270.4 148.8 L226.4 148.8 Z" fill="#bdc2c7"/><path d="M244.0 197.2 L270.4 148.8 L270.4 201.6 L244.0 250.0 Z" fill="url(#dash-s)"/><rect x="200.0" y="197.2" width="44" height="52.8" fill="url(#dash-f)"/><rect x="202.0" y="198.7" width="40" height="3" fill="#ffffff" opacity=".28"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 241.8 160.9)" fill="#808993"/><rect x="228.0" y="152.1" width="27.6" height="8.8" fill="url(#dash-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 241.8 152.1)" fill="#c8ccd0"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 241.8 152.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 228.6 185.1)" fill="#808993"/><rect x="214.8" y="176.3" width="27.6" height="8.8" fill="url(#dash-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 228.6 176.3)" fill="#c8ccd0"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 228.6 176.3)" fill="#ffffff" opacity=".12"/><text x="222.0" y="238.0" text-anchor="middle" class="brick-word" style="font-size:40px">–</text></g><g class="brick-hover"><g class="brick brick-fb"><path d="M258.0 85.2 L522.0 85.2 L548.4 36.8 L284.4 36.8 Z" fill="#5d9bdd"/><path d="M522.0 85.2 L548.4 36.8 L548.4 89.6 L522.0 138.0 Z" fill="url(#fb-s)"/><rect x="258.0" y="85.2" width="264" height="52.8" fill="url(#fb-f)"/><rect x="260.0" y="86.7" width="260" height="3" fill="#ffffff" opacity=".28"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 299.8 48.9)" fill="#2363a7"/><rect x="286.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 299.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 299.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 343.8 48.9)" fill="#2363a7"/><rect x="330.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 343.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 343.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 387.8 48.9)" fill="#2363a7"/><rect x="374.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 387.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 387.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 431.8 48.9)" fill="#2363a7"/><rect x="418.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 431.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 431.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 475.8 48.9)" fill="#2363a7"/><rect x="462.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 475.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 475.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 519.8 48.9)" fill="#2363a7"/><rect x="506.0" y="40.1" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 519.8 40.1)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 519.8 40.1)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 286.6 73.1)" fill="#2363a7"/><rect x="272.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 286.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 286.6 64.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 330.6 73.1)" fill="#2363a7"/><rect x="316.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 330.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 330.6 64.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 374.6 73.1)" fill="#2363a7"/><rect x="360.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 374.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 374.6 64.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 418.6 73.1)" fill="#2363a7"/><rect x="404.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 418.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 418.6 64.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 462.6 73.1)" fill="#2363a7"/><rect x="448.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 462.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 462.6 64.3)" fill="#ffffff" opacity=".12"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 506.6 73.1)" fill="#2363a7"/><rect x="492.8" y="64.3" width="27.6" height="8.8" fill="url(#fb-c)"/><circle r="13.2" transform="matrix(1 0 0.3 -0.55 506.6 64.3)" fill="#6ea5e1"/><circle r="8.2" transform="matrix(1 0 0.3 -0.55 506.6 64.3)" fill="#ffffff" opacity=".12"/><text x="390.0" y="123.8" text-anchor="middle" class="brick-word" style="font-size:34px">facebook</text></g></g><text x="112.0" y="280" text-anchor="middle" class="brick-cap">FILIPINO</text><text x="390.0" y="280" text-anchor="middle" class="brick-cap">ENGLISH</text>
      </svg>
    </div>`,
};

// Each piece of current work is a spread: a big picture of the work
// against the page edge, and the story beside it.
function nowItem(entry, i) {
  let { title, subtitle, meta, bullets } = splitEntry(entry.text);
  // "Salitag: Language Tagging and ..." -> title "Salitag", the rest under it
  const named = !subtitle && title.match(/^([^:<]+):\s*(.+)$/s);
  if (named) [, title, subtitle] = named;
  let art = entry.art
    ? `<img class="art" src="${entry.art}" alt="${entry.art_alt || ""}" loading="lazy" decoding="async" />`
    : FIGURES[entry.figure] || "";
  // a picture of a website opens that website
  if (entry.art && entry.link) {
    art = `<a class="art-link" href="${entry.link}" title="${entry.link_label || "Open"}">${art}</a>`;
  }
  // the subtitle (on its band), then the date on a line of its own
  const sub = subtitle.replace(/^\((.*)\)$/, "$1");
  const tag = (sub ? `<span class="tag-sub">${sub}</span>` : "")
    + (entry.date ? `<span class="tag-date">${entry.date}</span>` : "");
  const pubs = entry.text.match(/^Publications:(.*)$/m);
  const theme = entry.theme ? ` theme-${entry.theme}` : "";
  return `<article class="feature${theme}" id="now-${i + 1}">
    <div class="feature-art">${art}</div>
    <div class="feature-text">
      <h3>${title}</h3>
      <p class="tag">${tag}</p>
      <div class="feature-body">${bullets.map((b) => `<p>${b}</p>`).join("")}</div>
      ${meta ? `<div class="meta">${meta}</div>` : ""}
      ${pubs ? `<p class="meta">Papers: ${linkPubs(inline(pubs[1]))}</p>` : ""}
      ${entry.link ? `<a class="cta" href="${entry.link}">${entry.link_label || "Have a look"}</a>` : ""}
    </div>
  </article>`;
}

// ---------- Research & publications ----------

// "29th Conference of ... (O-COCOSDA), Cebu, Philippines" ->
//   { short: "O-COCOSDA", place: "Cebu, Philippines" }
function venueParts(venue) {
  const parts = venue.split(/,\s*/);
  const place = parts.length > 2 ? parts.slice(-2).join(", ") : "";
  const name = parts.length > 2 ? parts.slice(0, -2).join(", ") : venue;
  const acronym = (name.match(/\(([^)]+)\)\s*[^()]*$/) || [])[1];
  let short;
  if (acronym) {
    const lead = (name.match(/\b(IEEE|ACM|[A-Z]{2,}-[A-Z]{2,})\b/) || [])[1];
    short = lead && lead !== acronym ? `${lead} ${acronym}` : acronym;
  } else {
    short = name.replace(/\b\d{4}\b/, "").trim();
  }
  return { short, place };
}

// "**Title** (authors), venue, place, 2026." -> conference and year, title,
// authors. A paper missing any of these is left out.
function paperItem(item, i) {
  const m = item.trim().match(/^\*\*(.+?)\*\*\s*\((.+?)\),\s*(.+?),\s*(\d{4})\.?$/s);
  if (!m) return null;
  const [, title, authors, venue, year] = m;
  const { short } = venueParts(venue);
  if (!short) return null;
  return {
    year: Number(year),
    html: `<li class="item" id="pub-${i + 1}">
      <p class="venue">${short} · ${year}</p>
      <h3 class="paper-title">${inline(title)}</h3>
      <p class="blurb"><em>${inline(authors)}</em></p>
    </li>`,
  };
}

function pressList(pubs) {
  const items = (pubs.items || []).map(paperItem).filter(Boolean);
  // newest first; papers keep their order within a year
  items.sort((a, b) => b.year - a.year);
  return `<ul class="press">${items.map((it) => it.html).join("")}</ul>`;
}

// ---------- Projects ----------

// GitHub's own icons (Octicons, MIT licence)
const ICON = {
  repo: '<svg class="oi" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/></svg>',
  calendar: '<svg class="oi" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4.75 0a.75.75 0 0 1 .75.75V2h5V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V3.75C1 2.784 1.784 2 2.75 2H4V.75A.75.75 0 0 1 4.75 0ZM2.5 7.5v6.75c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V7.5Zm10.75-4H2.75a.25.25 0 0 0-.25.25V6h11V3.75a.25.25 0 0 0-.25-.25Z"/></svg>',
  github: '<svg class="oi" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>',
};

// GitHub's colour for each language
const LANG_COLOR = { "Jupyter Notebook": "#DA5B0B", Kotlin: "#A97BFF", Java: "#b07219", Python: "#3572A5", JavaScript: "#f1e05a", "C++": "#f34b7d", TeX: "#3D6117" };

// a project's parts: its name, owner (from its GitHub link), description, bullets
function repoParts(text) {
  let { title, subtitle, bullets } = splitEntry(text);
  // "[Salo-salo](url): Cross-Lingual ..." -> name "Salo-salo", the rest its description
  const named = !subtitle && title.match(/^(<a [^>]+>[^<]+<\/a>)\s*:\s*(.+)$/s);
  if (named) [, title, subtitle] = named;
  const owner = (title.match(/href="https:\/\/github\.com\/([^/"]+)\//) || [])[1];
  return { title, subtitle, bullets, owner };
}

// a project as a pinned-repository card, striped in its language's colour
function workItem({ date, text, language }) {
  const { title, subtitle, bullets, owner } = repoParts(text);
  const name = /<a /.test(title) ? title : `<span>${title}</span>`;
  const isPublic = /href="https:\/\/github\.com\//.test(title);
  const colour = LANG_COLOR[language] || "#9198a1";
  return `<li class="gh-repo" style="--lang:${colour}">
    <h3 class="gh-name">${ICON.repo}${owner ? `<span class="gh-owner">${owner} /</span>` : ""}${name}${isPublic ? '<span class="gh-pill">Public</span>' : ""}</h3>
    ${subtitle ? `<p class="gh-desc">${subtitle}</p>` : ""}
    ${bullets.length ? `<ul class="gh-list">${bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
    <p class="gh-foot">
      ${language ? `<span class="gh-lang"><span class="gh-dot" style="background:${colour}"></span>${language}</span>` : ""}
      ${date ? `<span class="gh-date">${ICON.calendar}${date}</span>` : ""}
    </p>
  </li>`;
}

// "More of my projects are on my [GitHub](url)." becomes a GitHub button
function moreButton(text) {
  const href = (text.match(/\]\((https?:[^)]+)\)/) || [])[1];
  if (!href) return `<p class="band-note">${inline(text)}</p>`;
  return `<a class="gh-btn" href="${href}">${ICON.github}More projects on GitHub</a>`;
}

// ---------- start ----------

// fill a part of the page; a part that isn't on the page is skipped
function show(id, html) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = html;
  outward(el);
}

function failed(id, error) {
  console.error(error);
  show(id, `<p class="load-error">This part could not load. It is also on the <a href="pages/cv.html">CV</a>.</p>`);
}

async function start() {
  let research, pubs;
  try {
    [research, pubs] = await Promise.all([
      loadToml(`${FOLDER}/research_experience.toml`),
      loadToml(`${FOLDER}/publications.toml`),
    ]);
  } catch (error) {
    failed("now-list", error);
    failed("press-list", error);
  }
  if (research) {
    const entries = research.entry || [];
    const current = entries.filter((e) => /present/i.test(e.date || ""));
    show("now-list", current.map(nowItem).join(""));
    show("press-list", pressList(pubs));
    // the note on the authors ("* co-first author"), at the bottom right
    const legend = document.getElementById("press-legend");
    if (legend && pubs.text) legend.innerHTML = inline(pubs.text);
  }

  try {
    const { entry = [] } = await loadToml(`${FOLDER}/projects.toml`);
    const fromResearch = (research?.entry || []).filter((e) => e.in_projects);
    // newest first, by the year each ended; ties keep the file's order
    const dated = [...fromResearch, ...entry.filter((e) => e.date)].sort((a, b) => lastYear(b.date) - lastYear(a.date));
    const notes = entry.filter((e) => !e.date);
    show(
      "project-list",
      `<ul class="gh-repos">${dated.map(workItem).join("")}</ul>` +
        notes.map((e) => moreButton(e.text)).join("")
    );
    // "2+": these, and more on GitHub
    const count = document.getElementById("project-count");
    if (count) count.textContent = `${dated.length}${notes.length ? "+" : ""}`;
  } catch (error) {
    failed("project-list", error);
  }

  // a link such as #pub-3 can only be followed once the list exists
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

start();
