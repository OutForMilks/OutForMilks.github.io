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

// Firefox can't number printed pages with @page, so it gets an estimated
// total in a fixed footer instead.
window.addEventListener("beforeprint", () => {
  const footer = document.querySelector(".print-footer-text");
  const contentPerPagePx = (11 - 0.75 - 0.75) * 96; // letter paper minus margins
  let height = document.documentElement.scrollHeight;
  document.querySelectorAll(".print-skip").forEach((s) => (height -= s.offsetHeight));
  footer.textContent = `of ${Math.max(1, Math.ceil(height / contentPerPagePx))}`;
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
