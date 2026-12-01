# LinkedIn: include the job header in the selection

Date: 2026-12-01
Status: approved

## Intent

The grabbed text goes into a separate job fit analysis tool. Today the LinkedIn grab selects only the text under "About the job", so the user has to supply the company, title, location, remote/hybrid status and salary separately. One grab should carry all of it.

## Goals

- On LinkedIn, the selection starts at the job header and ends where it ends today.
- It includes the company, title, location, remote/hybrid status, and salary when the header lists one.
- It works in the search panel (`/jobs/search-results/`) and on the job page (`/jobs/view/<id>/`).

## Non-goals

- Removing the text between the header and the description. The selection will include Apply/Save, the AI prompts, and "People you can reach out to", which can name a connection.
- Writing to the clipboard, or changing the select-then-copy flow.
- Changing other sites, the shortcuts, or how a title opens.

## Constraints (checked on the live site, 2026-12-01)

- Class names are obfuscated and there is no `h1`.
- The header and the "About the job" heading share one `[data-sdui-screen]` container. On all three pages checked, the container's first text was the company name.
- On `/jobs/view/` the title is not a link.
- The page has several `[data-testid="expandable-text-box"]` elements. The first one after the heading is the description.
- The header rendered before the description on the search page.
- Salary was not listed on the jobs checked. Its place in the header is still unconfirmed.

## Approaches

- **A. One plain selection (chosen by the user, "for now").** Smallest change, and the same shape as Dayforce. It includes the extra text.
- **B. The same selection with the extra blocks marked unselectable.** Cleaner text, more code, and a temporary style change on LinkedIn's page. This is the follow-up if the extra text affects the fit analysis.
- **C. Build the text and write it to the clipboard.** Cleanest text, but it behaves differently from every other site and depends on recognizing each field.

## Design

In the LinkedIn branch of `selectAboutTheJobSection()` in `content.js`:

1. Find the "About the job" heading, as today.
2. Take `heading.closest('[data-sdui-screen]')` as the container. Use the first description box inside it that follows the heading.
3. Start the range at the beginning of the container. End it where it ends today: before the `hr` if there is one, otherwise at the end of the description.
4. Do not scroll when the header is selected (user decision, 2026-12-01).
5. If there is no container, keep today's description-only selection and scroll. The older `jobs-description__content` fallback does not change.

Starting at the container, instead of the company link, also covers postings with no company link.

## Tests

- New fixtures for the search panel and job page, matching the live structure, with invented names. One includes a salary.
- The selection contains each header field and the description, and excludes sections after the description.
- With no container, the selection is the same as today. The existing LinkedIn specs keep passing.
- Manual check on live LinkedIn with a real copy, including a job that lists a salary.

## Left to the builder

Helper names, fixture layout, and the wording of the debug logs. A version bump and changelog entry are not part of this change. They happen at release.
