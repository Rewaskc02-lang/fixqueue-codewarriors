export const examples = {
  "Studio landing page": "Build a landing page and a contact form. We'll provide the copy. Make the design modern.\nCan it go live quickly? Maybe add online booking.",
  "Detailed event site": "Create a registration page with a contact form. We will provide the event copy by 10 January 2027. Launch on 25 January 2027.\nForm submissions go to the events team inbox. The events lead will approve the site after a test registration arrives in that inbox.",
  "Conflicting handoff": "Build a portfolio page. Launch on 10 January 2027. Launch on 17 January 2027.\nNo online booking. Maybe add a payment page. We can provide photos if available.",
};

const deliverables = [
  [/\blanding pages?\b/i, "Landing page"],
  [/\bcontact forms?\b/i, "Contact form"],
  [/\b(?:online booking|booking system|appointment booking)\b/i, "Online booking"],
  [/\b(?:online payments?|payment pages?|checkout)\b/i, "Payment flow"],
  [/\b(?:registration|signup|sign-up) (?:pages?|forms?)\b/i, "Registration flow"],
  [/\bportfolio(?: pages?| sites?)?\b/i, "Portfolio page"],
  [/\b(?:blogs?|news sections?)\b/i, "Blog or news section"],
  [/\b(?:product catalog(?:ue)?|product listings?)\b/i, "Product catalogue"],
  [/\b(?:admin|analytics|reporting) dashboard\b/i, "Dashboard"],
  [/\b(?:mobile|iOS|Android|web) app\b/i, "App"],
  [/\b(?:about|services?|pricing|FAQ|home) pages?\b/i, null],
  [/\b(?:contact|pricing|services?|checkout|login|FAQ|about) sections?\b/i, null],
  [/\b(?:login|user accounts?|sign[- ]in)\b/i, "User sign-in"],
  [/\b(?:CSV|PDF|Excel) export\b/i, null],
  [/\bnewsletter (?:signup|sign-up|form)\b/i, "Newsletter sign-up"],
];
const objective = /\b(?:build|create|need|must|should|include|provide|deliver|add|implement|support|want|require|launch|use|send|own)\b/i;
const exactDate = /\b(?:\d{1,2} (?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?: \d{4})?|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?) \d{1,2}(?:,? \d{4})?|\d{4}-\d{2}-\d{2})\b/i;
const timing = /\b(?:launch|live|deadline|ship|go-live|publish|due|release|delivery date)\b/i;
const relative = /\b(?:asap|a\.s\.a\.p|quickly|soon|urgent(?:ly)?|next (?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow|today|this week|end of (?:the )?(?:week|month)|\d+\/\d+(?:\/\d+)?)\b/i;
const tentative = /\b(?:maybe|perhaps|possibly|ideally|if (?:possible|needed|available|we can|time allows)|depending on|optional|tentative(?:ly)?|nice to have|might|could consider|would be nice)\b/i;
const subjective = /\b(?:modern|sleek|premium|intuitive|beautiful|simple|clean|fast|professional|user[- ]friendly|easy to use|similar to|affordable)\b/i;
const negation = /\b(?:no|never|exclude|avoid|without|do not|don['’]t|must not|not needed|out of scope)\b/i;
const form = /\b(?:contact form|form (?:submissions?|messages?)|registration form)\b/i;
const formRoute = /\b(?:form (?:submissions?|messages?)|messages from the form|enquiries|inquiries)\b.{0,65}\b(?:go to|send|forward|route|land|delivered to)\b.{2,99}/i;
const contentOwner = /\b(?:we|i|you|(?:the )?client|(?:the )?team|(?:the )?agency|(?:the )?designer|(?:the )?developer)(?:\s+(?:(?:will|must|to)\s+)?|['’]ll\s+)(?:provide|send|supply|write|upload|own|deliver)\b.{0,65}\b(?:copy|content|text|images|photos|logos?|assets)\b|\b(?:copy|content|images|photos|assets)\b.{0,45}\b(?:provided|supplied|written) by\b/i;
const approval = /\b(?:will|must|to)\s+(?:approve|sign off|accept)\b|\b(?:approval|sign[- ]off)\s+(?:comes from|by)\b/i;
const acceptance = /\b(?:accepted when|approved when|approve .{0,60} after|done when|acceptance criteria|pass(?:es)? when|must (?:arrive|pass|meet))\b/i;
const budgetTopic = /\b(?:budget|fixed price|cost cap)\b/i;
const budgetAmount = /(?:[₹$€£]\s*\d|\b(?:INR|USD|EUR|GBP|Rs\.?)\s*\d|\b\d[\d,]*(?:\s?(?:rupees|dollars|euros|INR|USD))\b)/i;

const decisions = [
  ["scope", "Scope and exclusions", "Which pages or features are required for the first delivery, and what can wait?"],
  ["date", "Launch date", "What exact launch date is required, and is it a hard deadline?"],
  ["budget", "Budget", "What budget or spending cap should this brief assume?"],
  ["route", "Form destination", "Where should form submissions go, and who should receive a test message?"],
  ["content", "Content owner", "Who supplies the final copy and assets, and when will they be ready?"],
  ["approval", "Approver", "Who has final approval before launch?"],
  ["acceptance", "Acceptance criteria", "What must we verify together before the work is accepted?"],
];

function splitSource(source) {
  const clausePattern = /[^\r\n;]+?(?:[.!?]+(?=\s|$)|(?=;|\r|\n|$))/gu;
  return Array.from(source.matchAll(clausePattern), ([raw]) => raw.trim())
    .filter(Boolean)
    .map((quote, index) => ({ id: index + 1, quote }));
}

function classify(item) {
  const { quote } = item;
  const names = deliverables.flatMap(([pattern, label]) => {
    const match = quote.match(pattern);
    return match ? [label ?? match[0][0].toUpperCase() + match[0].slice(1)] : [];
  });
  const topics = new Set();
  const date = exactDate.exec(quote)?.[0];
  if (names.length || /\b(?:site|website|pages?|features?|scope)\b/i.test(quote)) topics.add("scope");
  if (relative.test(quote) || timing.test(quote)) topics.add("date");
  if (budgetTopic.test(quote) || budgetAmount.test(quote)) topics.add("budget");
  if (formRoute.test(quote)) topics.add("route");
  if (contentOwner.test(quote) || /\b(?:copy|assets|content|photos)\b/i.test(quote)) topics.add("content");
  if (approval.test(quote) || /\b(?:approval|approver|sign[- ]off)\b/i.test(quote)) topics.add("approval");
  if (acceptance.test(quote)) topics.add("acceptance");

  let reason = "";
  if (/\?\s*$/.test(quote) || /^(?:[-*•]\s*)?(?:can|could|would|should|will|do|does|is|are)\s+(?:you|we|it|there|the)\b/i.test(quote)) reason = relative.test(quote) ? "Asked as a question without an exact date" : "Asked as a question";
  else if (tentative.test(quote)) reason = "Confirm whether this belongs in the first release";
  else if (relative.test(quote)) reason = "Timing needs an exact date";
  else if (subjective.test(quote)) reason = "Ask for a reference or a measurable goal";
  else if (timing.test(quote) && !date && /\b(?:deadline|due|live|launch|go-live)\b/i.test(quote)) reason = "Launch timing is unspecified";
  else if (budgetTopic.test(quote) && !budgetAmount.test(quote)) reason = "Budget amount is unspecified";
  else if (names.length && /\b(?:or|versus|vs\.?)\b/i.test(quote)) reason = "Alternatives need a choice";
  else if (negation.test(quote) && /\b(?:and|but|with|except)\b/i.test(quote)) reason = "Included and excluded scope needs review";

  const exclusion = negation.test(quote);
  const evidence = new Set();
  if (names.length && !exclusion && (objective.test(quote) || quote.split(/\s+/).length <= 8)) evidence.add("scope");
  if (date && timing.test(quote)) evidence.add("date");
  if (budgetAmount.test(quote)) evidence.add("budget");
  if (formRoute.test(quote)) evidence.add("route");
  if (contentOwner.test(quote)) evidence.add("content");
  if (approval.test(quote)) evidence.add("approval");
  if (acceptance.test(quote)) evidence.add("acceptance");

  if (!reason && !evidence.size && !(exclusion && names.length)) reason = "Review this wording with the client";
  return { ...item, topics, evidence, date, names, exclusion, reason };
}

export function reviewRequest(source) {
  if (!source.trim()) return null;
  const items = splitSource(source).map(classify);
  const dated = items.filter(item => item.evidence.has("date") && !item.reason && !item.exclusion);
  const conflict = new Set(dated.map(item => item.date.toLowerCase().replace(",", ""))).size > 1;
  const exclusions = new Set(items.filter(item => item.exclusion && !item.reason).flatMap(item => item.names));
  const inclusions = new Set(items.filter(item => !item.exclusion && !item.reason).flatMap(item => item.names));
  for (const item of items) {
    if (conflict && dated.includes(item)) item.reason = "Multiple possible launch dates";
    if (!item.reason && item.names.some(name => exclusions.has(name) && inclusions.has(name))) {
      item.reason = "Scope is both included and excluded";
    }
  }
  const confirmed = items.filter(item => !item.reason);
  const unclear = items.filter(item => item.reason);
  const settled = new Set(confirmed.filter(item => !item.exclusion).flatMap(item => [...item.evidence]));
  // If mixed wording could change scope or timing, keep the question in the draft.
  const openTopics = new Set(unclear.flatMap(item => [...item.topics]));
  const checklist = new Map();
  for (const item of confirmed.filter(item => item.evidence.has("scope") && !item.exclusion)) {
    for (const name of item.names) {
      if (!checklist.has(name)) checklist.set(name, item.id);
    }
  }
  const needsRouting = form.test(source) && !confirmed.some(item => item.exclusion && form.test(item.quote));
  const missing = decisions.filter(([key]) => (!settled.has(key) || openTopics.has(key)) && (key !== "route" || needsRouting));
  const questions = missing.map(([, , question]) => question);
  for (const item of unclear) {
    if (item.topics.size === 0 || subjective.test(item.quote) || tentative.test(item.quote)) {
      const wording = item.quote.replace(/[.!?]+$/, "");
      if (subjective.test(item.quote)) {
        questions.push(`You wrote “${wording}”. Could you share an example and tell us what you like about it?`);
      } else if (tentative.test(item.quote) && item.names.length === 1) {
        questions.push(`Should we include ${item.names[0].toLowerCase()} in the first release or leave it for later?`);
      } else {
        questions.push(`You mentioned “${wording}”. What should we deliver for that part?`);
      }
    }
  }
  const lines = (entries, empty) => entries.length ? entries.join("\n") : empty;
  return {
    sources: items.map(({ id, quote }) => ({ id, quote })),
    confirmed: lines(confirmed.map(item => `- ${item.quote} [${item.id}]`), "No definite requirements identified. Review the original request."),
    unclear: lines(unclear.map(item => `- “${item.quote}” — ${item.reason}. [${item.id}]`), "No unclear wording flagged. Review before sharing."),
    missing: lines(missing.map(([key, title]) => `- ${title} — ${openTopics.has(key) ? "To clarify." : "To be confirmed."}`), "No standard decision gaps detected."),
    checklist: lines([...checklist].map(([name, id]) => `- [ ] ${name} [${id}]`), "No definite deliverables. Confirm scope with the client first."),
    questions: lines(questions.map((question, index) => `${index + 1}. ${question}`), "No follow-up questions suggested. Review before sending."),
  };
}
