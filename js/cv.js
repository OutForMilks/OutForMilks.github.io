// CV page: renders the content, then wires up Back to Top, Contents and Print.
import { renderCv } from "./cv_content.js";

const container = document.querySelector(".container");
const backToTop = document.getElementById("back-to-top");
const contentsBtn = document.getElementById("contents-btn");
const contentsModal = document.getElementById("contents-modal");
const printModal = document.getElementById("print-modal");

// ---- modals ----
function openModal(modal) {
  modal.classList.add("open");
  // let display:flex apply before fading in
  requestAnimationFrame(() => modal.classList.add("active"));
  modal.querySelector(".close-modal").focus();
}

function closeModal(modal) {
  modal.classList.remove("active", "open");
}

document.querySelectorAll(".modal-overlay").forEach((modal) => {
  modal.querySelector(".close-modal").addEventListener("click", () => closeModal(modal));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(modal);
  });
});

window.addEventListener("keydown", (e) => {
  // Ctrl+P / Cmd+P opens the section picker first. Printing from the browser
  // menu skips it, but still uses the boxes as they were last ticked.
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
    e.preventDefault();
    openModal(printModal);
  } else if (e.key === "Escape") {
    closeModal(contentsModal);
    closeModal(printModal);
  }
});

// ---- Back to Top: shown only after scrolling down a bit ----
function updateBackToTop() {
  backToTop.classList.toggle("visible", window.scrollY > 300);
}
window.addEventListener("scroll", updateBackToTop, { passive: true });

backToTop.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---- Contents ----
contentsBtn.addEventListener("click", () => openModal(contentsModal));

function buildContents() {
  const list = document.createElement("ol");
  document.querySelectorAll("section").forEach((section) => {
    const h2 = section.querySelector("h2");
    if (!h2) return;

    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${section.id}`;
    a.textContent = h2.textContent;
    a.addEventListener("click", () => closeModal(contentsModal));
    li.appendChild(a);
    list.appendChild(li);
  });
  document.getElementById("modal-toc").appendChild(list);
}

// ---- Print: pick which sections to include ----
document.getElementById("print-btn").addEventListener("click", () => openModal(printModal));

document.getElementById("print-confirm").addEventListener("click", () => {
  // closes at once, so the dialog is gone before the browser's own print dialog
  closeModal(printModal);
  window.print();
});

function buildPrintOptions() {
  const list = document.getElementById("print-sections");
  document.querySelectorAll("section").forEach((section) => {
    const h2 = section.querySelector("h2");
    if (!h2) return;

    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = true;
    box.addEventListener("change", () => {
      section.classList.toggle("print-skip", !box.checked);
    });

    label.append(box, h2.textContent);
    list.appendChild(label);
  });
}

// ---- page numbers when printing ----
// Chrome and Edge number printed pages themselves ("3 of 5" in the bottom
// margin, from @page in styles/cv.css). Firefox and Safari can't, so just
// before printing the page works out where each printed page will end and
// ends each one itself: a gap with "3 of 5" at its bottom, followed by a
// page break. Nothing else is on the page below the gap, so the number never
// sits on top of text.

// The printable area of the smaller of Letter and A4, inside the @page
// margins (0.75in top and bottom, 1in each side), so the pages fit either.
const PRINT_AREA = { width: (8.27 - 2) * 96, height: (11 - 1.5) * 96 };
const FOOT_ROOM = 34; // px kept free at the bottom of each page for the number
const SLACK = 22; // the gap stops this far short of the page's end, in case print lays out a little lower

// Lay the page out as it will print: turn the print styles on (and the
// screen-only ones off) and narrow it to the paper. Returns an undo.
function printLayout() {
  const changed = [];
  const visit = (rules) => {
    for (const rule of rules) {
      if (rule.media) {
        const text = rule.media.mediaText;
        const wanted = /\bscreen\b/.test(text) ? "not all" : /\bprint\b/.test(text) ? "all" : null;
        if (wanted) {
          changed.push([rule, text]);
          rule.media.mediaText = wanted;
        }
      }
      if (rule.cssRules) visit(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      visit(sheet.cssRules);
    } catch {
      // another site's stylesheet (the fonts): can't be read, and doesn't matter
    }
  }
  const html = document.documentElement;
  html.style.width = PRINT_AREA.width + "px";
  return () => {
    html.style.width = "";
    for (const [rule, text] of changed) rule.media.mediaText = text;
  };
}

// The pieces the printout can break between, in order: the header, each
// entry, each publication. A section's heading stays with its first piece.
function printBlocks() {
  const blocks = [];
  const add = (start, el) => {
    const r = el.getBoundingClientRect();
    if (!r.height) return false; // not printed
    blocks.push({ start, bottom: r.bottom + window.scrollY });
    return true;
  };
  const header = container.querySelector(":scope > header");
  if (header) add(header, header);
  for (const section of container.querySelectorAll(":scope > section")) {
    let first = true;
    for (const child of section.querySelectorAll(".section-entries > *")) {
      for (const el of child.matches("ol, ul") ? child.children : [child]) {
        if (add(first ? section : el, el)) first = false;
      }
    }
  }
  return blocks;
}

function addPageNumbers() {
  if ("CSSMarginRule" in window) return; // the browser numbers pages itself
  const undo = printLayout();
  const ends = []; // where each page ends: before which piece, the room left, and the indent there
  let lastRoom;
  try {
    const box = container.getBoundingClientRect();
    // how far in from the text's edges a page end placed before `el` would sit
    // (inside a numbered list, say), so it can reach back out to them
    const indent = (el) => {
      const probe = document.createElement("div");
      el.before(probe);
      const r = probe.getBoundingClientRect();
      probe.remove();
      return [r.left - box.left, box.right - r.right];
    };
    const top0 = box.top + window.scrollY;
    let pageTop = top0;
    let prev = top0;
    for (const b of printBlocks()) {
      if (b.bottom - pageTop > PRINT_AREA.height - FOOT_ROOM && prev > pageTop) {
        ends.push({ before: b.start, room: pageTop + PRINT_AREA.height - prev, inset: indent(b.start) });
        pageTop = prev;
      }
      prev = b.bottom;
    }
    lastRoom = pageTop + PRINT_AREA.height - prev;
  } finally {
    undo();
  }

  const total = ends.length + 1;
  const pageEnd = (n, room, [left, right], breakAfter) => {
    const end = document.createElement("div");
    end.className = "page-end";
    end.setAttribute("aria-hidden", "true");
    end.style.height = Math.max(14, room - SLACK) + "px";
    end.style.margin = `0 ${-right}px 0 ${-left}px`; // the full width of the text
    if (breakAfter) end.style.breakAfter = "page";
    const label = document.createElement("span");
    label.textContent = `${n} of ${total}`;
    end.appendChild(label);
    return end;
  };
  ends.forEach((e, i) => e.before.before(pageEnd(i + 1, e.room, e.inset, true)));
  container.appendChild(pageEnd(total, lastRoom - 10, [0, 0], false));
}

window.addEventListener("beforeprint", addPageNumbers);
window.addEventListener("afterprint", () => {
  document.querySelectorAll(".page-end").forEach((e) => e.remove());
});

// ---- start ----
async function init() {
  try {
    await renderCv("../content/cv", container);
  } catch (error) {
    console.error(error);
    container.textContent = `Could not load the CV. ${error.message}`;
    return;
  }

  buildContents();
  buildPrintOptions();
  updateBackToTop();

  // a link such as #publications can only be followed once the section exists
  if (window.location.hash) {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }
}

init();
