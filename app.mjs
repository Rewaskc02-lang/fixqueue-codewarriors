import { examples, reviewRequest } from "./review.mjs?v=round2-workspace";

const get = id => document.getElementById(id);
const request = get("request");
const form = get("intake");
const draft = get("draft");
const brief = get("brief");
const copyButton = get("copy");
const status = get("status");
const manual = get("manual");
const manualText = get("manual-text");

const sections = [
  ["confirmed", "Confirmed requirements", "confirmed"],
  ["unclear", "Unclear wording", "open"],
  ["missing", "Missing decisions", "open"],
  ["checklist", "Deliverables checklist", "confirmed"],
  ["questions", "Questions for the client", "neutral"],
];
const fields = new Map();
const snippets = new Map();
let source = "";
let hasDraft = false;
let edited = false;
let exampleTitle = "";
let backToReference;
let toast;

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function announce(message) {
  clearTimeout(toast);
  status.classList.toggle("toast", Boolean(message));
  status.textContent = message;
  if (message) toast = setTimeout(() => announce(""), 3500);
}

function showSource(excerpts) {
  form.hidden = excerpts;
  get("evidence").hidden = !excerpts;
  get("show-request").setAttribute("aria-pressed", String(!excerpts));
  get("show-evidence").setAttribute("aria-pressed", String(excerpts));
}

function showSnippet(id, button) {
  const selected = snippets.get(id);
  if (!selected) return;
  if (backToReference) backToReference.remove();
  backToReference = node("button", "Back to review", "button inline");
  backToReference.type = "button";
  backToReference.addEventListener("click", () => { showSource(false); button.focus(); });
  get("evidence").prepend(backToReference);
  for (const excerpt of snippets.values()) excerpt.classList.toggle("is-selected", excerpt === selected);
  showSource(true);
  selected.focus();
  selected.scrollIntoView({ block: "nearest" });
}

function updateInputState() {
  get("length").textContent = request.value.length.toLocaleString("en-IN") + " / 5,000";
  get("clear").disabled = !request.value && !hasDraft;
  get("example-label").hidden = !exampleTitle;
  get("example-label").textContent = exampleTitle ? "Sample · " + exampleTitle : "";
  get("show-evidence").disabled = !hasDraft;
  get("show-brief").disabled = !hasDraft;
  const stale = hasDraft && request.value !== source;
  get("generate").firstChild.textContent = hasDraft && !stale ? "Review brief " : "Draft brief ";
  get("stale").hidden = !stale;
  get("questions-tab").disabled = !hasDraft;
  get("download").disabled = copyButton.disabled = !hasDraft || stale;
  if (hasDraft) get("copy-questions").disabled = stale;
  manual.hidden = true;
}

function showReview(preview, questions = false) {
  draft.classList.toggle("questions", questions);
  get("questions-tab").setAttribute("aria-pressed", String(questions));
  if (preview) renderBrief();
  draft.hidden = preview || !hasDraft;
  brief.hidden = !preview || !hasDraft;
  get("show-review").setAttribute("aria-pressed", String(!preview && !questions));
  get("show-brief").setAttribute("aria-pressed", String(preview));
}

function renderReadView(target, key, field) {
  const rawLines = field.value.split("\n");
  const list = node("ul");
  for (const [index, raw] of rawLines.entries()) {
    if (!raw.trim()) continue;
    const checkbox = key === "checklist" ? /^-\s+\[([ xX])\]\s+/.exec(raw) : null;
    const number = key === "questions" ? /^(\d+)\.\s+/.exec(raw) : null;
    let text = raw.replace(/^-\s+/, "");
    if (checkbox) text = raw.slice(checkbox[0].length);
    if (number) text = raw.slice(number[0].length);
    const reference = /\s\[(\d+)\]$/.exec(text);
    const snippetId = reference && Number(reference[1]);
    if (reference && snippets.has(snippetId)) text = text.slice(0, reference.index);
    const row = node("li");
    const label = node(checkbox ? "label" : "span", text, "row-text");

    if (checkbox) {
      const input = node("input");
      input.type = "checkbox";
      input.id = "deliverable-" + index;
      input.checked = checkbox[1].toLowerCase() === "x";
      row.classList.toggle("completed", input.checked);
      label.htmlFor = input.id;
      input.addEventListener("change", () => {
        const lines = field.value.split("\n");
        lines[index] = lines[index].replace(/^-\s+\[[ xX]\]/, input.checked ? "- [x]" : "- [ ]");
        field.value = lines.join("\n");
        row.classList.toggle("completed", input.checked);
        edited = true;
        manual.hidden = true;
      });
      row.append(input);
    } else if (number) {
      row.append(node("span", number[1] + ".", "row-index"));
    }
    if (key === "unclear" && text.includes("” — ")) {
      const [quote, reason] = text.split("” — ");
      label.replaceChildren(node("strong", quote + "”"),node("small",reason));
    }
    if (key === "missing") label.textContent = text.replace(/ — (To clarify|To be confirmed)\.$/, "");
    row.append(label);
    if (snippetId && snippets.has(snippetId)) {
      const button = node("button", String(snippetId), "reference");
      button.type = "button";
      button.setAttribute("aria-label", "Show source excerpt " + snippetId);
      button.addEventListener("click", () => showSnippet(snippetId, button));
      row.append(button);
    }
    list.append(row);
  }
  target.replaceChildren(list.childElementCount ? list : node("p", "No items in this section."));
}

function renderSection(key, title, tone, value) {
  const section = get("section-template").content.firstElementChild.cloneNode(true);
  const field = section.querySelector("textarea");
  const content = section.querySelector(".section-content");
  const editButton = section.querySelector(".edit");
  section.dataset.key = key;
  section.dataset.tone = tone;
  section.querySelector("h3").textContent = title;
  field.value = value;
  field.id = "field-" + key;
  field.setAttribute("aria-label", "Edit " + title.toLowerCase());
  editButton.setAttribute("aria-controls", field.id);
  editButton.setAttribute("aria-expanded", "false");
  editButton.setAttribute("aria-label", "Edit " + title.toLowerCase());
  editButton.addEventListener("click", () => {
    const editing = field.hidden;
    field.hidden = !editing;
    content.hidden = editing;
    editButton.textContent = editing ? "Done" : "Edit";
    editButton.setAttribute("aria-expanded", String(editing));
    editButton.setAttribute("aria-label", (editing ? "Finish editing " : "Edit ") + title.toLowerCase());
    if (editing) field.focus();
    else renderReadView(content, key, field);
  });
  field.addEventListener("input", () => {
    edited = true;
    manual.hidden = true;
  });

  if (key === "questions") {
    const button = node("button", "Copy questions", "button inline");
    button.type = "button";
    button.id = "copy-questions";
    button.addEventListener("click", () => copyText(field.value, "Questions copied."));
    section.querySelector(".section-actions").prepend(button);
  }
  renderReadView(content, key, field);
  fields.set(key, { field, content });
  return section;
}

function renderBrief() {
  const fragment = document.createDocumentFragment();
  fragment.append(node("h3", "Project brief"));
  for (const [key, title] of sections) {
    fragment.append(node("h4", title), node("p", fields.get(key).field.value.trim() || "—"));
  }
  fragment.append(node("h4", "Original request"), node("p", source));
  brief.replaceChildren(fragment);
}

function makeExport() {
  const body = sections.map(([key, title]) => "## " + title + "\n" + fields.get(key).field.value.trim());
  const reference = Array.from(snippets, ([id, row]) => "[" + id + "] " + row.lastElementChild.textContent).join("\n");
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

function generateDraft(moveFocus = true) {
  source = request.value;
  const result = reviewRequest(source);
  hasDraft = true;
  edited = false;
  snippets.clear();
  fields.clear();
  if (backToReference) backToReference.remove();
  get("sources").replaceChildren(...result.sources.map(({ id, quote }) => {
    const row = node("li");
    row.tabIndex = -1;
    row.append(node("span", "[" + id + "]", "excerpt-number"), node("span", quote));
    snippets.set(id, row);
    return row;
  }));
  draft.replaceChildren(...sections.map(([key, title, tone]) => renderSection(key, title, tone, result[key])));
  get("empty").hidden = true;
  showSource(false);
  showReview(false);
  updateInputState();
  if (moveFocus) get("draft-title").focus();
}

function loadExample(title, moveFocus = true) {
  if (request.value.trim() && !exampleTitle) {
    if (!window.confirm("Replace the current message with this example?")) return;
  }
  if (edited && !window.confirm("Replace your current draft edits with this example?")) return;
  exampleTitle = title;
  request.value = examples[title];
  request.setCustomValidity("");
  generateDraft(moveFocus);
}

const exampleSelect = get("examples");
for (const title of Object.keys(examples)) {
  const option = node("option", title);
  option.value = title;
  exampleSelect.append(option);
}
exampleSelect.addEventListener("change", () => {
  if (exampleSelect.value) loadExample(exampleSelect.value);
  exampleSelect.value = "";
});

request.addEventListener("input", () => {
  request.setCustomValidity("");
  exampleTitle = Object.keys(examples).find(title => examples[title] === request.value) ?? "";
  updateInputState();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!request.value.trim()) {
    request.setCustomValidity("Paste a client message to draft a brief.");
    request.reportValidity();
    return;
  }
  if (hasDraft && request.value === source) {
    showReview(false);
    get("draft-title").focus();
    get("draft-title").scrollIntoView({ block: "nearest" });
    return;
  }
  if (edited && !window.confirm("Replace your draft edits with a new draft?")) return;
  generateDraft();
});

get("show-request").addEventListener("click", () => showSource(false));
get("show-evidence").addEventListener("click", () => showSource(true));
get("show-brief").addEventListener("click", () => showReview(true));
get("show-review").addEventListener("click", () => {
  for (const [key, { content, field }] of fields) renderReadView(content, key, field);
  showReview(false);
});
copyButton.addEventListener("click", () => copyText(makeExport(), "Brief copied."));
get("clear").addEventListener("click", () => {
  if ((edited || (request.value.trim() && !exampleTitle)) && !window.confirm("Clear the message and draft?")) return;
  source = "";
  hasDraft = false;
  edited = false;
  exampleTitle = "";
  fields.clear();
  snippets.clear();
  if (backToReference) backToReference.remove();
  draft.replaceChildren();
  brief.replaceChildren();
  get("sources").replaceChildren();
  get("empty").hidden = false;
  request.value = "";
  request.setCustomValidity("");
  announce("");
  showSource(false);
  showReview(false);
  updateInputState();
  request.focus();
});

get("questions-tab").addEventListener("click", () => showReview(false,true));
get("download").addEventListener("click", () => {
  const file = node("a");
  file.download = "project-brief.md";
  file.href = URL.createObjectURL(new Blob([makeExport()], {type:"text/markdown"}));
  file.click();
  setTimeout(() => URL.revokeObjectURL(file.href), 30000);
});
loadExample(Object.keys(examples)[0], false);
