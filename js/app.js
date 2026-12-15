import assessment from "../data/assessment.js";
// scoring.js pulls in the full milestone register (~220KB). Nobody needs it
// until the assessment is submitted, so it is imported on demand below.

/* ----------------------------------------------------------------------
   State
   ---------------------------------------------------------------------- */
const state = {
  page: 0, // zero-based index into pages (session details, then assessment.pages)
  answers: {}, // questionId -> answer (see data/assessment.js for shapes)
};

const $ = (sel, root = document) => root.querySelector(sel);

const els = {
  product: $("#product-name"),
  subtitle: $("#product-subtitle"),
  version: $("#product-version"),
  pageTitle: $("#page-title"),
  pageCounter: $("#page-counter"),
  progress: $("#progress"),
  sections: $("#sections"),
  formError: $("#form-error"),
  btnBack: $("#btn-back"),
  btnNext: $("#btn-next"),
  form: $("#assessment-form"),
};

/* ----------------------------------------------------------------------
   Splash screen show / hide
   ---------------------------------------------------------------------- */
const splashEl = document.getElementById("splash-screen");

const showSplash = () => {
  document.body.classList.add("splash-active");
  splashEl.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
};

const hideSplash = () => {
  document.body.classList.remove("splash-active");
  splashEl.hidden = true;
};

window.startAssessment = () => {
  hideSplash();
  loadAssessmentArtwork();
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
  window.va?.("event", { name: "assessment_started" });
};

/* The sidebar artwork is ~580KB and belongs to the assessment, which nobody is
   looking at while the splash is up. `loading="lazy"` does not help here —
   Chromium fetches a lazy image inside a display:none container immediately —
   so the src is withheld in the markup and attached on the way in. */
function loadAssessmentArtwork() {
  document.querySelectorAll("img[data-src]").forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
}

const ICON_INFO = `
  <svg slot="trigger" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path d="M17 22 17 14 13 14 13 16 15 16 15 22 12 22 12 24 20 24 20 22 17 22z"/>
    <path d="M16,8a1.5,1.5,0,1,0,1.5,1.5A1.5,1.5,0,0,0,16,8Z"/>
    <path d="M16,30A14,14,0,1,1,30,16,14,14,0,0,1,16,30ZM16,4A12,12,0,1,0,28,16,12,12,0,0,0,16,4Z"/>
  </svg>`;

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/* ----------------------------------------------------------------------
   Templates
   ---------------------------------------------------------------------- */
const guidanceTemplate = (q) =>
  q.guidance
    ? `
    <div class="q-info">
      <cds-toggletip alignment="left" button-label="Show question guidance">
        ${ICON_INFO}
        <span slot="body-text" class="q-info__body">
          ${q.guidance.title ? `<strong>${escapeHtml(q.guidance.title)}</strong>` : ""}
          ${escapeHtml(q.guidance.body)}
        </span>
      </cds-toggletip>
    </div>`
    : "";

const questionHeadTemplate = (q) => `
  <div class="question__head">
    <div class="question__title-wrap">
      <h2 class="question__title" id="${q.id}-title">${escapeHtml(q.title)}</h2>
      ${q.required ? "" : `<span class="question__optional">(Optional)</span>`}
    </div>
    ${guidanceTemplate(q)}
  </div>`;

const matrixTemplate = (q) => {
  const answer = state.answers[q.id] ?? {};
  return `
  <div class="matrix" role="table" aria-labelledby="${q.id}-title" data-question="${q.id}" data-type="matrix"
       style="--matrix-cols: ${q.columns.length}">
    <div role="row" class="matrix__row matrix__row--head">
      <div role="columnheader" class="matrix__th matrix__th--theme">${escapeHtml(q.rowHeader ?? "")}</div>
      ${q.columns.map((c) => `<div role="columnheader" class="matrix__th">${escapeHtml(c.label)}</div>`).join("")}
    </div>
    ${q.rows
      .map(
        (row) => `
    <div role="row" class="matrix__row" data-row="${row.id}" ${q.required ? "data-required" : ""}>
      <div role="rowheader" class="matrix__td matrix__td--theme">
        <p class="matrix__theme">${escapeHtml(row.label)}</p>
        ${row.description ? `<p class="matrix__desc">${escapeHtml(row.description)}</p>` : ""}
        <p class="matrix__error">Select an option to continue</p>
      </div>
      ${q.columns
        .map(
          (c) => `
      <div role="cell" class="matrix__td">
        <cds-radio-button
          name="${q.id}:${row.id}"
          value="${escapeHtml(c.value)}"
          label-text="${escapeHtml(row.label)}: ${escapeHtml(c.label)}"
          hide-label
          data-autotrack-id="assessment__radio--${q.id}-${row.id}-${escapeHtml(c.value)}"
          ${answer[row.id] === c.value ? "checked" : ""}></cds-radio-button>
      </div>`
        )
        .join("")}
    </div>`
      )
      .join("")}
  </div>`;
};

const tilesTemplate = (q) => {
  const isCheckbox = q.type === "checkbox";
  const answer = state.answers[q.id] ?? (isCheckbox ? [] : null);
  const tag = isCheckbox ? "cds-checkbox" : "cds-radio-button";
  return `
  <div class="tiles" role="${isCheckbox ? "group" : "radiogroup"}" aria-labelledby="${q.id}-title"
       data-question="${q.id}" data-type="${q.type}" ${q.required ? "data-required" : ""}>
    ${q.options
      .map((o) => {
        const checked = isCheckbox ? answer.includes(o.value) : answer === o.value;
        return `
    <div class="tile${checked ? " is-selected" : ""}">
      <${tag} name="${q.id}" value="${escapeHtml(o.value)}" label-text="${escapeHtml(o.label)}" data-autotrack-id="assessment__${isCheckbox ? "checkbox" : "radio"}--${q.id}-${escapeHtml(o.value)}" ${checked ? "checked" : ""}></${tag}>
    </div>`;
      })
      .join("")}
    <p class="tiles__error">Select ${isCheckbox ? "at least one option" : "an option"} to continue</p>
  </div>`;
};

const textFieldTemplate = (q) => `
  <div class="text-field" data-question="${q.id}" data-type="text" ${q.required ? "data-required" : ""}>
    <cds-text-input
      id="field-${q.id}"
      data-text-answer="${q.id}"
      label-text="${escapeHtml(q.title ?? "")}"
      placeholder="${escapeHtml(q.placeholder ?? "")}"
      value="${escapeHtml(state.answers[q.id] ?? "")}"
      autocomplete="${q.autocomplete ?? "off"}"
      invalid-text="${escapeHtml(q.error ?? "Enter an answer to continue")}"
      data-autotrack-id="assessment__text-input--${q.id}"
      ${q.required ? 'required' : ""}
    ></cds-text-input>
  </div>`;

// Fixed list for the session details page. The label is stored as the answer so
// it reads the same in the report, the exports and the by-industry analytics.
const INDUSTRIES = [
  "Utilities & Energy",
  "Manufacturing",
  "Transportation & Logistics",
  "Oil & Gas / Petrochemical",
  "Mining & Metals",
  "Aviation",
  "Nuclear",
  "Life Sciences / Pharmaceutical",
  "Public Sector / Government",
  "Facilities & Real Estate",
  "Other",
];

const selectFieldTemplate = (q) => `
  <div class="text-field" data-question="${q.id}" data-type="select" ${q.required ? "data-required" : ""}>
    <cds-select
      id="field-${q.id}"
      data-text-answer="${q.id}"
      label-text="${escapeHtml(q.title ?? "")}"
      hide-label
      placeholder="${escapeHtml(q.placeholder ?? "")}"
      value="${escapeHtml(state.answers[q.id] ?? "")}"
      invalid-text="${escapeHtml(q.error ?? "Select an option to continue")}"
      data-autotrack-id="assessment__select--${q.id}"
      ${q.required ? 'required' : ""}
    >
      ${q.options.map((o) => `<cds-select-item value="${escapeHtml(o)}">${escapeHtml(o)}</cds-select-item>`).join("")}
    </cds-select>
  </div>`;

const questionTemplate = (q) => {
  const body =
    q.type === "matrix" ? matrixTemplate(q) :
    q.type === "text" ? textFieldTemplate(q) :
    q.type === "select" ? selectFieldTemplate(q) :
    tilesTemplate(q);
  const isField = q.type === "text" || q.type === "select";
  return `<div class="question${isField ? " question--field" : ""}" data-question-wrap="${q.id}">${questionHeadTemplate(q)}${body}</div>`;
};

const sectionTemplate = (s) => `
  <section class="section" aria-labelledby="${s.id}-label">
    <div class="divider">
      <p class="divider__label" id="${s.id}-label">${escapeHtml(s.label)}</p>
      <div class="divider__rule" role="presentation"></div>
    </div>
    ${s.questions.map(questionTemplate).join("")}
  </section>`;

/* ----------------------------------------------------------------------
   Session details — the page before the questions. Not part of the binder,
   so it lives here rather than in data/assessment.js. The answers ride along
   with the rest under reserved "__" keys that scoring.js reads for the report;
   report.js lists the same fields, in the same order, for the exports.
   ---------------------------------------------------------------------- */
const DETAILS_PAGE = {
  id: "details",
  title: "About this session",
  sections: [
    {
      id: "grp-details",
      label: "Session details",
      questions: [
        { id: "__contact_organization", type: "text", required: true, title: "Company", placeholder: "e.g. Acme Utilities", autocomplete: "organization", error: "Enter the company to continue" },
        { id: "__contact_industry", type: "select", required: true, title: "Industry", placeholder: "Select an industry", options: INDUSTRIES, error: "Select an industry to continue" },
        { id: "__facilitator_name", type: "text", title: "Facilitator’s name", placeholder: "e.g. Jane Smith", autocomplete: "name" },
      ],
    },
  ],
};

const pages = [DETAILS_PAGE, ...assessment.pages];

/* ----------------------------------------------------------------------
   Rendering
   ---------------------------------------------------------------------- */
const currentPage = () => pages[state.page];
const questionsOnPage = () => currentPage().sections.flatMap((s) => s.questions);
const questionById = (id) => questionsOnPage().find((q) => q.id === id);

const render = () => {
  const page = currentPage();
  const total = pages.length;

  els.pageTitle.textContent = page.title;
  els.pageCounter.textContent = `Page ${state.page + 1} of ${total}`;
  els.progress.value = Math.round(((state.page + 1) / total) * 100);
  els.btnBack.disabled = false;
  nextLabel.textContent = state.page === total - 1 ? "Submit" : "Next";
  els.formError.hidden = true;

  els.sections.innerHTML = page.sections.map(sectionTemplate).join("");
  els.sections.querySelectorAll('[data-type="checkbox"]').forEach((group) => {
    applyCheckboxRules(group, null);
    syncTiles(group);
  });
};

/* ----------------------------------------------------------------------
   Answer capture — one delegated listener per control type
   ---------------------------------------------------------------------- */
const readAnswer = (group) => {
  const id = group.dataset.question;
  switch (group.dataset.type) {
    case "matrix": {
      const value = {};
      group.querySelectorAll(".matrix__row[data-row]").forEach((row) => {
        const checked = Array.from(row.querySelectorAll("cds-radio-button")).find((r) => r.checked);
        if (checked) value[row.dataset.row] = checked.value;
      });
      state.answers[id] = value;
      break;
    }
    case "checkbox":
      state.answers[id] = Array.from(group.querySelectorAll("cds-checkbox"))
        .filter((c) => c.checked)
        .map((c) => c.value);
      break;
    case "radio":
      state.answers[id] =
        Array.from(group.querySelectorAll("cds-radio-button")).find((r) => r.checked)?.value ?? null;
      break;
  }
};

/**
 * Binder rules for multi-select questions:
 *  - an `exclusive` option ("None of the above") clears every other choice, and
 *    choosing anything else clears it;
 *  - `maxSelections` locks the remaining options once the limit is reached.
 */
const applyCheckboxRules = (group, changed) => {
  const q = questionById(group.dataset.question);
  if (!q || q.type !== "checkbox") return;
  const boxes = Array.from(group.querySelectorAll("cds-checkbox"));
  const optionFor = (box) => q.options.find((o) => o.value === box.value) ?? {};
  // Not every "None of the above" row in the binder is flagged "Is None
  // Option", so go by the option itself as well as the flag.
  const exclusive = (box) => {
    const o = optionFor(box);
    return Boolean(o.exclusive) || o.value === "none-of-the-above";
  };

  if (changed?.checked) {
    const changedIsExclusive = exclusive(changed);
    boxes.forEach((box) => {
      if (box === changed) return;
      const isExclusive = exclusive(box);
      if (changedIsExclusive || isExclusive) box.checked = false;
    });
  }

  if (q.maxSelections) {
    const atLimit = boxes.filter((b) => b.checked).length >= q.maxSelections;
    boxes.forEach((box) => {
      box.disabled = atLimit && !box.checked;
    });
  }
};

const syncTiles = (group) => {
  group.querySelectorAll(".tile").forEach((tile) => {
    const control = tile.querySelector("cds-checkbox, cds-radio-button");
    tile.classList.toggle("is-selected", Boolean(control?.checked));
    tile.classList.toggle("is-disabled", Boolean(control?.disabled));
  });
};

const setInvalid = (el, invalid) => {
  el.classList.toggle("is-invalid", invalid);
  el.querySelectorAll("cds-text-input, cds-select, cds-radio-button, cds-checkbox").forEach((c) => {
    c.invalid = invalid;
  });
};

const onControlChanged = (event) => {
  const group = event.target.closest("[data-question]");
  if (!group) return;
  // Let the component finish its own checked/unchecked bookkeeping first
  // (a macrotask, not rAF, so it also runs while the tab is hidden).
  setTimeout(() => {
    if (group.dataset.type === "checkbox") applyCheckboxRules(group, event.target);
    readAnswer(group);
    if (group.dataset.type === "matrix") {
      const row = event.target.closest(".matrix__row");
      if (row) setInvalid(row, false);
    } else {
      syncTiles(group);
      setInvalid(group, false);
    }
    if (!findFirstInvalid(false)) els.formError.hidden = true;
  });
};

els.sections.addEventListener("cds-checkbox-changed", onControlChanged);
els.sections.addEventListener("cds-radio-button-changed", onControlChanged);
// Native "input" is composed, so it reaches here from the text input's shadow
// root with the host as target; current Carbon no longer emits a custom event.
els.sections.addEventListener("input", (event) => {
  const id = event.target?.dataset?.textAnswer;
  if (!id) return;
  state.answers[id] = (event.target.value ?? "").trim();
  const field = event.target.closest(".text-field");
  if (field?.classList.contains("is-invalid") && state.answers[id]) setInvalid(field, false);
  if (!findFirstInvalid(false)) els.formError.hidden = true;
});

// Same for the industry <cds-select>; it also announces its choice in its own event.
els.sections.addEventListener("cds-select-selected", (event) => {
  const field = event.target.closest?.(".text-field");
  const id = event.target?.dataset?.textAnswer;
  if (!id) return;
  state.answers[id] = (event.detail?.value ?? event.target.value ?? "").trim();
  if (field?.classList.contains("is-invalid") && state.answers[id]) setInvalid(field, false);
  if (!findFirstInvalid(false)) els.formError.hidden = true;
});

// Every splash clip starts transparent so a slow or failed load never shows as
// a black slab; reveal each one once it has a frame. `loop` keeps them running,
// but a clip that ends without looping (a decode hiccup, a stalled range) is
// nudged back to the start so the banner never freezes on its last frame.
document.querySelectorAll(".splash-screen video").forEach((video) => {
  const reveal = () => video.classList.add("is-ready");
  if (video.readyState >= 2) reveal();
  video.addEventListener("loadeddata", reveal);
  video.addEventListener("ended", () => {
    video.currentTime = 0;
    video.play().catch(() => {});
  });
});

// The card videos carry preload="none" so they cost nothing on first paint.
// Load and play each one as it comes into view, and stop it again on the way
// out so a long splash scroll is not decoding three clips at once.
const lazyVideos = document.querySelectorAll("video[data-lazy-video]");
if (lazyVideos.length) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        if (target.preload === "none") target.preload = "auto";
        target.play().catch(() => {}); // autoplay can be refused; not fatal
      } else {
        target.pause();
      }
    });
  }, { rootMargin: "200px 0px" });
  lazyVideos.forEach((v) => videoObserver.observe(v));
}

// Carbon's toggletip only closes from its own button or the Escape key, so on a
// phone the guidance panel stays up after you tap somewhere else. Close any open
// one when a tap lands outside it. composedPath is what sees through the shadow
// root — a tap on the toggletip's own button would otherwise read as "outside"
// and close the panel in the same gesture that opens it.
document.addEventListener("pointerdown", (event) => {
  const open = document.querySelectorAll("cds-toggletip[open]");
  if (!open.length) return;
  const path = event.composedPath();
  open.forEach((tip) => {
    if (!path.includes(tip)) tip.open = false;
  });
});

// Guidance opens on hover for a mouse; touch and keyboard keep Carbon's own
// click/Enter toggle. The panel lives inside the toggletip, so pointerleave on it
// covers both the (i) button and the open panel; the short delay bridges the gap
// between them. A mouse click on the button would otherwise toggle the
// hover-opened panel shut, so mouse clicks are swallowed before they reach it.
const guidanceCloseTimers = new WeakMap();
const guidanceTip = (event) => event.target.closest?.(".q-info")?.querySelector("cds-toggletip");

document.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  const tip = guidanceTip(event);
  if (!tip) return;
  clearTimeout(guidanceCloseTimers.get(tip));
  tip.open = true;
}, true);

document.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  const tip = guidanceTip(event);
  if (!tip) return;
  guidanceCloseTimers.set(tip, setTimeout(() => { tip.open = false; }, 150));
}, true);
document.addEventListener("click", (event) => {
  if (event.pointerType !== "mouse") return;
  if (!event.composedPath().some((n) => n.classList?.contains("q-info"))) return;
  event.stopPropagation();
}, true);


// Whole-tile click: forward to the control's own <input> so the component runs
// its normal logic (radio group exclusivity, events, focus) instead of us
// poking `checked` from the outside.
els.sections.addEventListener("click", (event) => {
  const tile = event.target.closest(".tile, .matrix__td:not(.matrix__td--theme)");
  if (!tile) return;
  const control = tile.querySelector("cds-checkbox, cds-radio-button");
  if (!control || control.disabled) return;
  if (event.composedPath().includes(control)) return; // the control handles its own clicks
  control.shadowRoot?.querySelector("input")?.click();
});

/* ----------------------------------------------------------------------
   Validation
   ---------------------------------------------------------------------- */

/**
 * Flush any text-field values that were filled by browser autofill (which
 * doesn't fire `cds-text-input-input`) into state.answers before validating.
 */
const syncTextAnswers = () => {
  els.sections.querySelectorAll("[data-text-answer]").forEach((input) => {
    const id = input.dataset.textAnswer;
    if (id) state.answers[id] = (input.value ?? "").trim();
  });
};

const isAnswered = (q) => {
  const a = state.answers[q.id];
  switch (q.type) {
    case "matrix":
      return q.rows.every((r) => a && a[r.id]);
    case "checkbox":
      return Array.isArray(a) && a.length > 0;
    case "radio":
      return a != null;
    case "text":
    case "select":
      return typeof a === "string" && a.trim() !== "";
    default:
      return true;
  }
};

/** Marks invalid state on required, unanswered questions; returns the first offending element. */
const findFirstInvalid = (mark = true) => {
  let first = null;
  for (const q of questionsOnPage()) {
    if (!q.required) continue;
    const group = els.sections.querySelector(`[data-question="${q.id}"]`);
    if (!group) continue;
    if (q.type === "matrix") {
      const a = state.answers[q.id] ?? {};
      group.querySelectorAll(".matrix__row[data-row]").forEach((row) => {
        const ok = Boolean(a[row.dataset.row]);
        if (mark) setInvalid(row, !ok);
        if (!ok && !first) first = row;
      });
    } else {
      const ok = isAnswered(q);
      if (mark) setInvalid(group, !ok);
      if (!ok && !first) first = group;
    }
  }
  return first;
};

/* ----------------------------------------------------------------------
   Navigation
   ---------------------------------------------------------------------- */
const goTo = (index) => {
  state.page = Math.max(0, Math.min(pages.length - 1, index));
  render();
  // Jump (not smooth-scroll) so the new page always opens on its first question.
  window.scrollTo({ top: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  requestAnimationFrame(() => { lastY = window.scrollY; updateScrollState(true); });
};

// The Carbon button's native <button> lives in its shadow root, so it is not
// form-associated: drive submission from the host's click (and Enter on the form).
const handleNext = (event) => {
  event.preventDefault();
  syncTextAnswers();
  const firstInvalid = findFirstInvalid(true);
  if (firstInvalid) {
    els.formError.hidden = false;
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalid.querySelector("cds-radio-button, cds-checkbox, cds-text-input, cds-select, input")?.focus();
    return;
  }
  if (state.page === pages.length - 1) {
    const answers = structuredClone(state.answers);
    document.dispatchEvent(new CustomEvent("assessment:submit", { detail: answers }));
    // The report's "Download responses" prints these back as a document. Saved
    // before scoring runs so a scoring failure cannot lose them.
    try {
      sessionStorage.setItem("assessmentResponses", JSON.stringify({
        submittedAt: new Date().toISOString(),
        answers,
      }));
    } catch {
      // storage unavailable — the report simply leaves "Download responses" off
    }
    // Track submission with industry for completion-by-industry breakdown.
    // __contact_industry is set on the session details page (DETAILS_PAGE above).
    const industry = answers["__contact_industry"] ?? null;
    window.va?.("event", { name: "assessment_submitted", ...(industry && { data: { industry } }) });
    // Run scoring engine and redirect to report page
    els.btnNext.disabled = true;
    import("./scoring.js")
      .then(({ score }) => score(answers, assessment))
      .then(result => {
        try {
          sessionStorage.setItem("scoringResult", JSON.stringify(result));
        } catch {
          // sessionStorage quota exceeded — proceed anyway, report falls back to mock
        }
        window.location.href = "report.html";
      })
      .catch(err => {
        console.error("Scoring failed:", err);
        // Still navigate to report — it will fall back to mock data
        window.location.href = "report.html?fallback=1";
      });
    return;
  }
  window.va?.("event", { name: "assessment_page_advance", data: { page: state.page + 1 } });
  goTo(state.page + 1);
};

els.btnNext.addEventListener("click", handleNext);
els.form.addEventListener("submit", handleNext);
els.btnBack.addEventListener("click", () => {
  if (state.page === 0) {
    showSplash();
  } else {
    window.va?.("event", { name: "assessment_page_back", data: { from: state.page } });
    goTo(state.page - 1);
  }
});

/* ----------------------------------------------------------------------
   Exit / stall tracking
   Fires once per tab when the user leaves the page mid-assessment.
   Records the page index so we can rank which question loses the most people.
   Uses pagehide (reliable on mobile Safari) with visibilitychange as backup.
   Only fires when they have started answering (page > 0) and have not yet
   submitted (submission navigates away before this can fire).
   ---------------------------------------------------------------------- */
let _submitted = false;
document.addEventListener("assessment:submit", () => { _submitted = true; });

function trackExit() {
  if (_submitted || state.page === 0) return;
  window.va?.("event", { name: "assessment_exit", data: { page: state.page } });
}

window.addEventListener("pagehide", trackExit);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") trackExit();
});

/* ----------------------------------------------------------------------
   Scroll behaviour
   - Action bar: pinned to the bottom; slides away while scrolling up, comes
     back while scrolling down, and always shows once the end is reached.
   - Mobile banner: fixed; collapses to product + stage + page once scrolled
     down, and expands again only when back at the top.
   - Progress bar: sticky under the banner (mobile) or at the top (desktop).
   ---------------------------------------------------------------------- */
const actionsBar = $("#actions-bar");
const sidebar = $(".sidebar");
const stackedLayout = window.matchMedia("(max-width: 767px)");
const SCROLL_DEADBAND = 6; // px — ignore tiny jitters when deciding direction
const COMPACT_AFTER = 96; // px — how far down before the banner may collapse
const SHOW_ACTIONS_WITHIN = 160; // px from the end of the page before the action bar appears

let lastY = window.scrollY;
let bannerExpandedH = 0; // tallest non-compact height seen; reset when the viewport changes

const updateProgressOffset = () => {
  const root = document.documentElement.style;
  if (!stackedLayout.matches) {
    root.setProperty("--progress-top", "0px");
    root.setProperty("--banner-h", "0px");
    return;
  }
  const h = Math.round(sidebar.getBoundingClientRect().height);
  root.setProperty("--progress-top", `${h}px`); // follows the banner as it collapses
  // The expand transition reports intermediate heights, so keep the max rather
  // than the latest reading; the page offset must match the fully expanded banner.
  if (!sidebar.classList.contains("is-compact")) bannerExpandedH = Math.max(bannerExpandedH, h);
  if (bannerExpandedH) root.setProperty("--banner-h", `${bannerExpandedH}px`);
};

const updateScrollState = (force = false) => {
  const y = window.scrollY;
  const delta = y - lastY;
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight > window.innerHeight + 8;
  const atBottom = window.innerHeight + y >= doc.scrollHeight - 8;
  const nearEnd = window.innerHeight + y >= doc.scrollHeight - SHOW_ACTIONS_WITHIN;
  const atTop = y <= 4;

  if (force || Math.abs(delta) > SCROLL_DEADBAND || atBottom || atTop) {
    // Action bar: only once the reader reaches the end; scrolling back up hides it.
    actionsBar.classList.toggle("is-hidden", scrollable && !nearEnd);
    actionsBar.classList.toggle("is-docked", atBottom || !scrollable);

    // Mobile banner: collapsed once the page is scrolled past the threshold,
    // expanded only when the reader is back at the top (direction is ignored,
    // so overscroll bounce at the bottom can't pop it open).
    sidebar.classList.toggle("is-compact", stackedLayout.matches && y > COMPACT_AFTER);
    lastY = y;
  }
};

window.addEventListener("scroll", () => updateScrollState(), { passive: true });
window.addEventListener("resize", () => { bannerExpandedH = 0; updateProgressOffset(); updateScrollState(true); });
stackedLayout.addEventListener("change", () => { sidebar.classList.remove("is-compact"); bannerExpandedH = 0; updateProgressOffset(); });
new ResizeObserver(updateProgressOffset).observe(sidebar);

/* ----------------------------------------------------------------------
   Prevent iOS Safari from zooming when tapping a text input. iOS zooms
   whenever the focused input's font-size is below 16px. Carbon renders
   its own <input> inside the shadow root at a smaller size, so we pierce
   the shadow and inject a minimal stylesheet that bumps it to 16px.
   A MutationObserver ensures any inputs added by render() later are
   also patched. The override only activates on touch devices so desktop
   rendering is unchanged.
   ---------------------------------------------------------------------- */
function preventInputZoom() {
  // Only apply on touch-capable devices (avoids unnecessary shadow patching on desktop)
  if (!("ontouchstart" in window)) return;
  const STYLE_MARKER = "data-no-zoom";
  const patch = (el) => {
    if (!el.shadowRoot) return;
    if (el.shadowRoot.querySelector(`style[${STYLE_MARKER}]`)) return;
    const s = document.createElement("style");
    s.setAttribute(STYLE_MARKER, "");
    s.textContent = "input { font-size: 16px !important; }";
    el.shadowRoot.append(s);
  };
  const patchAll = () =>
    document.querySelectorAll("cds-text-input").forEach(patch);

  customElements.whenDefined("cds-text-input").then(() => {
    patchAll();
    // Watch for inputs added dynamically (page navigation re-renders the form)
    new MutationObserver(patchAll).observe(els.sections, {
      childList: true,
      subtree: true,
    });
  });
}
preventInputZoom();

/* ----------------------------------------------------------------------
   Boot
   ---------------------------------------------------------------------- */
els.product.textContent = assessment.product;
els.subtitle.textContent = assessment.subtitle;
els.version.textContent = assessment.version;
document.title = `${assessment.product} — ${assessment.subtitle}`;

const nextLabel = Array.from(els.btnNext.childNodes).find(
  (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
);

await Promise.all(
  ["cds-checkbox", "cds-radio-button", "cds-button", "cds-progress-bar", "cds-toggletip"].map((t) =>
    customElements.whenDefined(t)
  )
);
render();
updateProgressOffset();
updateScrollState(true);
