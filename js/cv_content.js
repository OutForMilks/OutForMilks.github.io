// Builds the CV from the TOML files in /content/cv:
// cv.toml holds the header and lists the sections, each with its own <name>.toml.
import { marked } from "https://cdn.jsdelivr.net/npm/marked@18.3.0/+esm";
import { loadToml, tabName } from "./content.js";

const inline = (text) => marked.parseInline(text.trim());

function header({ name, contact = [] }) {
  const items = contact
    .map(
      ({ label, value }) =>
        `<div class="contact-item"><span class="clabel">${label}:</span> ${inline(value)}</div>`
    )
    .join("");

  return `<header>
    <h1 class="name">${inline(name)}</h1>
    <div class="header-contact">${items}</div>
  </header>`;
}

// "Jul 2021–Apr 2023" -> "Jul 2021–", "Apr 2023"; print puts each on its own line.
// Day ranges such as "10–13" stay together.
const dateParts = (date) =>
  date
    .split(/(?<=;\s)|(?<=[–—])(?=[A-Za-z])/)
    .map((part) => `<span class="date-part">${part}</span>`)
    .join("");

function entryRow({ date, text }, labels) {
  const dateClass = labels ? "entry-date entry-label" : "entry-date";
  const dateBox = date
    ? `<div class="${dateClass}" lang="en">${labels ? date : dateParts(date)}</div>`
    : `<div class="entry-date"></div>`;
  return `<div class="entry-row">${dateBox}<div class="entry-content">${marked.parse(text)}</div></div>`;
}

function section(id, { title = tabName(id), text, items, entry = [], labels }) {
  let body = "";
  if (text) {
    body += `<div class="entry-content entry-note">${marked.parse(text)}</div>`;
  }
  if (items) {
    body += `<ol class="pub-list">${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ol>`;
  }
  body += entry.map((row) => entryRow(row, labels)).join("");

  return `<section id="${id}"><div class="section-row">
    <div class="section-label"><h2>${title}</h2></div>
    <div class="section-entries">${body}</div>
  </div></section>`;
}

export async function renderCv(folder, container) {
  const cv = await loadToml(`${folder}/cv.toml`);
  const sections = await Promise.all(
    cv.sections.map(async (id) => section(id, await loadToml(`${folder}/${id}.toml`)))
  );
  container.innerHTML = header(cv) + sections.join("");

  // open links to other sites in a new tab
  container.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}
