import { examples, reviewRequest } from "./review.mjs";

const get = id => document.getElementById(id);
const request = get("request");
const form = get("intake");
const draft = get("draft");
const copyButton = get("copy");
const status = get("status");
const manual = get("manual");
const manualText = get("manual-text");

const sections = [
  ["confirmed", "Confirmed requirements", "Explicit asks and constraints from the request.", "confirmed"],
  ["unclear", "Unclear wording", "Phrases to review with the client.", "open"],
  ["missing", "Missing decisions", "Decisions to settle before you scope the work.", "open"],
  ["checklist", "Deliverables checklist", "Use [x] to mark items or edit the list.", "confirmed"],
  ["questions", "Questions for the client", "Copy these separately for a follow-up.", "neutral"],
  ["original", "Original request", "Unchanged wording from the request used for this draft.", "neutral"],
];
const inputs = new Map();
let source = "";
let sources = [];
let hasDraft = false;
let edited = false;
let toast;

function announce(message) {
  clearTimeout(toast);
  status.classList.toggle("toast", Boolean(message));
  status.textContent = message;
  if (message) {
    toast = setTimeout(() => {
      status.textContent = "";
      status.classList.remove("toast");
    }, 4200);
  }
}

function updateInputState() {
  get("length").textContent = request.value.length.toLocaleString("en-IN") + " / 5,000";
  get("clear").disabled = !request.value && !hasDraft;
  const stale = hasDraft && request.value !== source;
  get("stale").hidden = !stale;
  copyButton.disabled = !hasDraft || stale;
  if (hasDraft) get("copy-questions").disabled = stale;
  manual.hidden = true;
}

function setRequest(value) {
  request.value = value;
  request.setCustomValidity("");
  updateInputState();
  request.focus();
}

for (const [title, value] of Object.entries(examples)) {
  const option = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = title;
  button.addEventListener("click", () => {
    if (request.value.trim() && request.value !== value && !Object.values(examples).includes(request.value)) {
      if (!window.confirm("Replace the current request with this example?")) return;
    }
    setRequest(value);
    get("examples").parentElement.open = false;
  });
  option.append(button);
  get("examples").append(option);
}

function render(result) {
  const fragment = document.createDocumentFragment();
  for (const [key, title, help, tone] of sections) {
    const section = get("section-template").content.cloneNode(true);
    const field = section.querySelector("textarea");
    const heading = section.querySelector("label");
    section.querySelector("section").dataset.tone = tone;
    heading.htmlFor = "field-" + key;
    heading.textContent = title;
    const description = section.querySelector(".section-help");
    description.id = "help-" + key;
    description.textContent = help;
    field.id = heading.htmlFor;
    field.setAttribute("aria-describedby", description.id);
    field.value = key === "original" ? source : result[key];
    field.rows = Math.max(2, Math.min(8, field.value.split("\n").length + 1));
    field.readOnly = key === "original";
    if (!field.readOnly) field.addEventListener("input", () => { edited = true; manual.hidden = true; });
    inputs.set(key, field);

    if (key === "questions") {
      const button = document.createElement("button");
      button.id = "copy-questions";
      button.type = "button";
      button.className = "quiet";
      button.textContent = "Copy questions";
      button.addEventListener("click", () => copyText(field.value, "Questions copied."));
      section.querySelector(".section-head").append(button);
    }
    fragment.append(section);
  }
  draft.replaceChildren(fragment);
  get("sources").replaceChildren(...result.sources.map(({ id, quote }) => {
    const row = document.createElement("li");
    row.value = id;
    row.textContent = quote;
    return row;
  }));
  get("evidence").hidden = false;
  get("draft-guide").hidden = false;
  get("empty").hidden = true;
  draft.hidden = false;
}

function makeExport() {
  const body = sections.filter(([key]) => key !== "original").map(([key, title]) => (
    "## " + title + "\n" + inputs.get(key).value.trim()
  ));
  const reference = sources.map(({ id, quote }) => "[" + id + "] " + quote).join("\n");
  return ["# Project brief", ...body, "## Original request\n" + source,
    "## Source excerpts\n" + reference].join("\n\n");
}

async function copyText(value, confirmation) {
  if (!value.trim()) {
    announce("There is no text to copy.");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    announce(confirmation);
  } catch {
    manual.hidden = false;
    manualText.value = value;
    manualText.focus();
    manualText.select();
    announce("Text selected for manual copy.");
  }
}

request.addEventListener("input", () => {
  request.setCustomValidity("");
  updateInputState();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!request.value.trim()) {
    request.setCustomValidity("Paste a project request to draft a brief.");
    request.reportValidity();
    return;
  }
  if (edited && !window.confirm("Replace your draft edits with a new draft?")) return;
  source = request.value;
  const result = reviewRequest(source);
  sources = result.sources;
  hasDraft = true;
  edited = false;
  render(result);
  updateInputState();
  get("draft-title").focus();
});
copyButton.addEventListener("click", () => copyText(makeExport(), "Brief copied."));
get("clear").addEventListener("click", () => {
  if (edited && !window.confirm("Clear the request and your draft edits?")) return;
  hasDraft = false;
  edited = false;
  source = "";
  sources = [];
  inputs.clear();
  draft.replaceChildren();
  get("sources").replaceChildren();
  get("evidence").hidden = true;
  draft.hidden = true;
  get("draft-guide").hidden = true;
  get("empty").hidden = false;
  announce("");
  setRequest("");
});
updateInputState();
