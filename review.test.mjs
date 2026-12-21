import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewRequest, examples } from "./review.mjs";

test("blank and whitespace produce no draft", () => {
  assert.equal(reviewRequest(" \n\t"), null);
});
test("vague request keeps tentative features out of deliverables", () => {
  const source = examples["Studio landing page"];
  const result = reviewRequest(source);
  assert.match(result.confirmed, /provide the copy/);
  assert.match(result.checklist, /Landing page/);
  assert.match(result.checklist, /Contact form/);
  assert.doesNotMatch(result.checklist, /booking/i);
  assert.match(result.unclear, /quickly/);
  assert.match(result.unclear, /modern/);
  assert.match(result.questions, /exact launch date/);
  assert.match(result.questions, /form submissions go/);
  assert.doesNotMatch(result.questions, /Who supplies/);
});
test("detailed request preserves traceable direct quotes", () => {
  const source = examples["Detailed event site"];
  const result = reviewRequest(source);
  assert.ok(result.sources.every(item => source.includes(item.quote)));
  assert.match(result.confirmed, /25 January 2027/);
  assert.match(result.confirmed, /events team inbox/);
  assert.doesNotMatch(result.missing, /Launch date|Form destination|Approver|Acceptance criteria/);
});
test("conflicting dates stay open and explicit exclusions stay off the checklist", () => {
  const result = reviewRequest(examples["Conflicting handoff"]);
  assert.doesNotMatch(result.confirmed, /Launch on/);
  assert.match(result.unclear, /10 January 2027/);
  assert.match(result.unclear, /17 January 2027/);
  assert.match(result.confirmed, /No online booking/);
  assert.doesNotMatch(result.checklist, /booking|payment/i);
});
test("a deliverable with conflicting scope is flagged rather than promised", () => {
  const result = reviewRequest("Build a landing page. No landing page.");
  assert.doesNotMatch(result.checklist, /Landing page/);
  assert.match(result.unclear, /both included and excluded/);
});
test("numeric dates with ambiguous order stay unresolved", () => {
  const result = reviewRequest("Launch on 01/02/27.");
  assert.match(result.unclear, /exact date/);
});
test("unmatched wording and markup are preserved as source text", () => {
  const source = "<img src=x onerror=alert(1)>\nOur last vendor stopped replying.";
  const result = reviewRequest(source);
  assert.match(result.unclear, /last vendor/);
  assert.equal(result.sources[0].quote, "<img src=x onerror=alert(1)>");
});
test("a conditional date and content responsibility remain open", () => {
  const result = reviewRequest("Launch on 10 January 2027 if possible. We will provide images if available.");
  assert.match(result.missing, /Launch date/);
  assert.match(result.missing, /Content owner/);
});
test("a request phrased as a question stays unresolved even without punctuation", () => {
  const result = reviewRequest("Could you add a contact form");
  assert.match(result.unclear, /Asked as a question/);
  assert.doesNotMatch(result.checklist, /Contact form/);
});
test("deduplicates explicitly included deliverables", () => {
  const result = reviewRequest("Build a contact form. Add a contact form to the footer.");
  assert.equal(result.checklist.match(/Contact form/g).length, 1);
});
test("budget stays open if an amount is missing", () => {
  assert.match(reviewRequest("We have a budget.").missing, /Budget/);
  assert.doesNotMatch(reviewRequest("The budget is INR 15000.").missing, /Budget/);
});
test("concrete dated copy delivery does not compete with the launch date", () => {
  const result = reviewRequest("We’ll provide copy by 3 January 2027. Launch on 10 January 2027.");
  assert.match(result.confirmed, /Launch on 10 January 2027/);
  assert.doesNotMatch(result.unclear, /Multiple possible launch dates/);
});

test("client questions make sense without numbered excerpts", () => {
  const { questions } = reviewRequest(examples["Studio landing page"]);
  assert.match(questions, /online booking/);
  assert.match(questions, /design modern/);
  assert.doesNotMatch(questions, /\[\d+\]/);
});
