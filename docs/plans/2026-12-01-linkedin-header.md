# LinkedIn Header Selection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The LinkedIn grab selects from the job header through the end of the description.

**Architecture:** LinkedIn is the fall-through branch at the end of `selectAboutTheJobSection()` in `content.js`. Its primary method changes the start of the range and the scroll target when the "About the job" heading sits in a `[data-sdui-screen]` container. The end of the range does not change.

**Tech Stack:** Plain JS, Playwright.

**Spec:** `docs/specs/2026-12-01-linkedin-header-design.md`

## Global Constraints

- Do not match on LinkedIn class names. They are obfuscated.
- Text between the header and the description stays in the selection.
- With no `[data-sdui-screen]` container, the selection and scroll are the same as today.
- The `jobs-description__content` fallback does not change.
- Fixtures use invented company and people names.
- No version bump or changelog entry.
- Do not commit or push unless the user asks. If they do, branch off `master` first.

## Review Focus

- Text outside the job's container, such as the results list in the search panel: not selected.
- A posting with no company link: the header is still selected.
- An expandable text box above the "About the job" heading: not mistaken for the description.
- Expandable text boxes after the description (insights, company): not selected.
- A second grab on the same page: gives the same text as the first.

Each has a test in Task 1.

---

### Task 1: Select from the header

**Files:**
- Create: `tests/fixtures/linkedin-sdui-job.html`
- Create: `tests/integration/linkedin-header.spec.js`
- Modify: `content.js`, the "About the job" block in `selectAboutTheJobSection()`

**Interfaces:**
- Consumes: `openSiteFixture(browser, url, fixtureFile, { transformHtml })`, `pressShortcut(page)`, `selectedText(page)` from `tests/helpers/site-fixture.js`.
- Produces: nothing used by Task 2.

- [ ] **Step 1: Write the fixture**

Elements in this order, with no `h1` and no meaningful class names:

1. Outside the container, a results list with the text `Other Listed Job`.
2. `<div data-sdui-screen="com.linkedin.sdui.flagshipnav.jobs.SemanticJobDetails">` holding everything below.
3. Header: `<a href="/company/northwind-labs/">Northwind Labs</a>`, title `Senior Platform Engineer` in a `p`, then `Detroit, MI · 2 weeks ago · 5 people clicked apply`, `Promoted by hirer`, and separate elements for `$150K/yr - $180K/yr`, `Hybrid`, `Full-time`, `Apply`, `Save`.
4. `<h2>People you can reach out to</h2>` and `Sam Example and others in your network`.
5. `<h2>About the job</h2>`, then a sibling `div` holding `span[data-testid="expandable-text-box"]`. The span starts with `About Northwind:` and ends with `Last line of the description.`
6. `<h2>About the company</h2>` and a second `span[data-testid="expandable-text-box"]` with `Company blurb text.`

- [ ] **Step 2: Write the failing tests**

Run the first two tests at both `https://www.linkedin.com/jobs/search-results/?currentJobId=1` and `https://www.linkedin.com/jobs/view/1/`. The second URL uses `transformHtml` to rename the screen to `com.linkedin.sdui.flagshipnav.jobs.JobDetails`. `text` is the trimmed `selectedText(page)` after `pressShortcut(page)`.

```js
// 'selects the header fields and the description'
for (const s of ['Northwind Labs', 'Senior Platform Engineer', 'Detroit, MI',
  '$150K/yr - $180K/yr', 'Hybrid', 'Full-time', 'About Northwind:']) {
  expect(text).toContain(s);
}

// 'starts at the company and ends with the description'
expect(text.startsWith('Northwind Labs')).toBe(true);
expect(text.endsWith('Last line of the description.')).toBe(true);

// 'does not select the results list or later sections'
expect(text).not.toContain('Other Listed Job');
expect(text).not.toContain('Company blurb text.');

// 'selects the header when there is no company link'
// transformHtml replaces the company <a> with <span>Northwind Labs</span>
expect(text.startsWith('Northwind Labs')).toBe(true);

// 'ignores an expandable text box above the heading'
// transformHtml adds <span data-testid="expandable-text-box">Earlier box</span> before the People heading
expect(text.endsWith('Last line of the description.')).toBe(true);

// 'selects the same text on a second grab'
expect(secondText).toBe(text);

// 'selects only the description when there is no container'
// transformHtml removes the data-sdui-screen attribute
expect(text.startsWith('About Northwind:')).toBe(true);
expect(text.endsWith('Last line of the description.')).toBe(true);
```

- [ ] **Step 3: Run the tests and see them fail**

Run: `npx playwright test tests/integration/linkedin-header.spec.js`
Expected: the header tests fail because the text starts at `About Northwind:`. The no-container test passes.

- [ ] **Step 4: Implement in `content.js`**

- `const container = aboutJobHeading?.closest('[data-sdui-screen]')`.
- With a container, `contentSpan` is the first `span[data-testid="expandable-text-box"]` inside it that follows the heading, tested with `compareDocumentPosition`. Without one, keep the current `document.querySelector`.
- With a container, the range starts at `range.setStart(container, 0)`, and nothing scrolls (user decision, 2026-12-01). Without one, keep the current start and scroll.
- Leave the `hr` check and the range end as they are.
- Update the block's comments to say that the selection includes the header, and why.

- [ ] **Step 5: Run the tests**

Run: `npx playwright test tests/integration/linkedin-header.spec.js tests/integration/content.spec.js`
Expected: all pass.

Run: `npm test`
Expected: all pass. Report any failure that also occurs without this change as already failing.

### Task 2: Check on live LinkedIn

**Files:** none.

- [ ] **Step 1: Build**

Run: `npm run build`
Expected: `build/extract/` contains the changed `content.js`. The user reloads the unpacked extension in Chrome.

- [ ] **Step 2: Copy and paste real jobs**

Use a search-panel job, a `/jobs/view/` job, and a job that lists a salary. Press the shortcut, copy with Cmd+C, and paste. Expected: the pasted text starts at the company, includes the title, location, remote/hybrid status and salary, and ends with the description. Also use the open-and-select shortcut once, and expect the same text in the new tab.

- [ ] **Step 3: Report**

Say which of these were checked and which were not. If the salary sits outside the selection, stop and go back to the spec.
