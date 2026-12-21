# FixQueue Brief Review

CodeWarriors India 2026 · Round 2 · BriefReady · Rewas Khatri (solo)

FixQueue helps a freelancer review a short client request before quoting the work. Paste the request, draft a brief, make corrections, then copy it back to the client. The draft keeps specific asks, unclear wording, missing decisions, deliverables and follow-up questions in separate sections. Numbered references point to exact excerpts. The original request remains available alongside the draft.

**[Open the live app](https://rewaskc02-lang.github.io/fixqueue-codewarriors/)**

## Try it

1. Open the built-in studio example, or select **New request**, paste your own text and choose **Draft brief**.
2. Click a numbered reference to highlight the corresponding excerpt. Check that the landing page and contact form are agreed, while “quickly” and optional booking stay open.
3. Select **Edit** on any working section, or tick a deliverable directly. Use **Preview** to check the assembled draft and original request.
4. Select **Copy brief** for the full Markdown document or download it with the arrow button. Open **Questions** and select **Copy questions** for the follow-up. If clipboard access is blocked, the app shows selected text for manual copying.

The **Conflicting handoff** example shows two unresolved dates and an excluded deliverable.

## Run and test

Serve this folder over HTTP with `python3 -m http.server 8080` and open `http://localhost:8080`. No install, secrets or build step. Run `node --test review.test.mjs` with Node.js 18+.

- `review.mjs` splits the source into excerpts and classifies each using explicit rules for supported scopes, qualifiers, exclusions, deadlines, decision gaps and conflicting wording.
- `app.mjs` renders a responsive editing workspace and produces a Markdown brief.
- `review.test.mjs` exercises 13 regression cases with synthetic text.

The request stays in browser-tab memory. There is no account, backend, external runtime API, persistent history or transmission of draft text. The review is a first pass for English-language web briefs. Indirect instructions and unfamiliar wording may require manual correction.

## Round 2 changes and next steps

The Round 1 plan proposed TypeScript, Vite and Vitest. The deployed version uses native JavaScript modules and Node's test runner so judges can use and inspect the same static files without installation. Specific rules put common launch-date and scope conflicts into review, and a separate questions export supports a quick reply to the client.

Proposed Round 3 work: turn client answers into reviewable changes; add a local revision timeline and decision comparisons; export testable acceptance criteria tied to brief decisions.

AI-assisted development and documentation used Codex. The live app uses deterministic rules and does not call a language model. Review the generated draft before sharing it.
