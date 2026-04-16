// ── State ─────────────────────────────────────────────────────────────────
const state = {
  search: "",
  category: "All",
  activePrompt: null,
  builderValues: {},
  view: "library", // "library" | "builder"
};

// ── DOM refs ──────────────────────────────────────────────────────────────
const searchInput    = document.getElementById("search");
const categoryNav    = document.getElementById("category-nav");
const promptGrid     = document.getElementById("prompt-grid");
const emptyState     = document.getElementById("empty-state");
const modal          = document.getElementById("modal");
const modalTitle     = document.getElementById("modal-title");
const modalCategory  = document.getElementById("modal-category");
const modalDesc      = document.getElementById("modal-desc");
const modalTags      = document.getElementById("modal-tags");
const modalTemplate  = document.getElementById("modal-template");
const builderSection = document.getElementById("builder-section");
const builderFields  = document.getElementById("builder-fields");
const builderOutput  = document.getElementById("builder-output");
const copyRawBtn     = document.getElementById("copy-raw");
const copyBuiltBtn   = document.getElementById("copy-built");
const modalClose     = document.getElementById("modal-close");
const toastEl        = document.getElementById("toast");

// ── Boot ──────────────────────────────────────────────────────────────────
function init() {
  buildCategoryNav();
  renderGrid();

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value.toLowerCase();
    renderGrid();
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  copyRawBtn.addEventListener("click", () => {
    copyToClipboard(state.activePrompt.template, copyRawBtn);
  });

  copyBuiltBtn.addEventListener("click", () => {
    copyToClipboard(builderOutput.value, copyBuiltBtn);
  });
}

// ── Category nav ──────────────────────────────────────────────────────────
function buildCategoryNav() {
  const all = ["All", ...CATEGORIES];
  categoryNav.innerHTML = all
    .map(
      (cat) =>
        `<button class="cat-btn ${cat === state.category ? "active" : ""}"
                 data-cat="${cat}">${cat}</button>`
    )
    .join("");

  categoryNav.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.cat;
      categoryNav.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGrid();
    });
  });
}

// ── Grid ──────────────────────────────────────────────────────────────────
function renderGrid() {
  const filtered = PROMPTS.filter((p) => {
    const matchesCat = state.category === "All" || p.category === state.category;
    const matchesSearch =
      !state.search ||
      p.title.toLowerCase().includes(state.search) ||
      p.description.toLowerCase().includes(state.search) ||
      p.tags.some((t) => t.includes(state.search));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    promptGrid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  promptGrid.innerHTML = filtered.map(cardHTML).join("");
  promptGrid.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => openModal(+card.dataset.id));
  });
}

function cardHTML(p) {
  return `
    <article class="card" data-id="${p.id}" tabindex="0" role="button"
             aria-label="Open prompt: ${p.title}">
      <span class="card-category">${p.category}</span>
      <h3 class="card-title">${p.title}</h3>
      <p class="card-desc">${p.description}</p>
      <div class="card-tags">${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
    </article>`;
}

// ── Modal ─────────────────────────────────────────────────────────────────
function openModal(id) {
  const prompt = PROMPTS.find((p) => p.id === id);
  state.activePrompt = prompt;
  state.builderValues = {};

  modalTitle.textContent    = prompt.title;
  modalCategory.textContent = prompt.category;
  modalDesc.textContent     = prompt.description;
  modalTags.innerHTML       = prompt.tags.map((t) => `<span class="tag">${t}</span>`).join("");
  modalTemplate.textContent = prompt.template;

  // Builder
  if (prompt.variables.length > 0) {
    builderSection.hidden = false;
    builderFields.innerHTML = prompt.variables
      .map(
        (v) => `
        <label class="field-label" for="field-${v}">${formatVarName(v)}
          <input class="field-input" id="field-${v}" type="text"
                 placeholder="${formatVarName(v)}…" data-var="${v}" />
        </label>`
      )
      .join("");

    builderOutput.value = prompt.template;

    builderFields.querySelectorAll(".field-input").forEach((input) => {
      input.addEventListener("input", () => {
        state.builderValues[input.dataset.var] = input.value;
        updateBuilderOutput();
      });
    });

    copyBuiltBtn.hidden = false;
  } else {
    builderSection.hidden = true;
    copyBuiltBtn.hidden = true;
  }

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.activePrompt = null;
}

function updateBuilderOutput() {
  let result = state.activePrompt.template;
  for (const [key, value] of Object.entries(state.builderValues)) {
    if (value.trim()) {
      result = result.replaceAll(`{{${key}}}`, value.trim());
    }
  }
  builderOutput.value = result;
}

// ── Clipboard ─────────────────────────────────────────────────────────────
function copyToClipboard(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.textContent;
    btn.textContent = "Copied!";
    btn.classList.add("copied");
    showToast("Copied to clipboard");
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("copied");
    }, 1800);
  });
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2200);
}

// ── Helpers ───────────────────────────────────────────────────────────────
function formatVarName(v) {
  return v.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ── Run ───────────────────────────────────────────────────────────────────
init();
