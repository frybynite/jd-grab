---
title: Changelog
layout: default
permalink: /changelog/
---

# Changelog

## 1.16.4

- **New site:** ADP (Workforce Now career centers on `workforcenow.adp.com`).

## 1.16.3

- **New site:** Gem (job boards on `jobs.gem.com`).

## 1.16.2

- **New sites:** ApplyToJob (JazzHR job boards on `<company>.applytojob.com`)
  and Zoho Recruit (career sites on `<company>.zohorecruit.com`).

## 1.16.1

- LinkedIn: the selection now starts at the job header, so it includes the
  company, title, location, remote/hybrid status, and salary when listed. The
  page no longer scrolls when you make a selection there.

## 1.16.0

- **New site:** Jobot. Selection works on job pages and on the job panel in
  search results.

## 1.15.0

- **New sites:** Rippling and Workable. On Workable, selection works on
  company job boards and on Workable's job search, including the job panel
  in search results.

## 1.14.0

- **New sites:** Dayforce, UKG Pro, Oracle Recruiting, Oracle Taleo, Monster,
  CareerBuilder, and Levels.fyi. On Monster, CareerBuilder, and Oracle
  Recruiting, selection also works in the search results panel.

## 1.13.1

- Fixed selection on Welcome to the Jungle job pages after the site's redesign.

## 1.13.0

- **New site:** BambooHR company careers pages (`bamboohr.com`). Selection
  covers the job title, department and location, and the full description.

## 1.12.0

- **New site:** Workday company job boards (`myworkdayjobs.com`), on both the
  single job page and the job panel in search results. Selection covers the
  job title, job details, and the full description.

## 1.11.1

- Built In: selection now works on your Job Matches page too, not just
  single job pages.

## 1.11.0

- **New site:** Remote Rocketship. Selection covers the company, job title,
  and Description through Benefits.

## 1.10.0

- **New site:** Handshake (both the search results view and the single job
  page).
- Fixed Welcome to the Jungle selection after their site redesign. Job pages
  now live at welcometothejungle.com/…/companies/…/jobs/… and the old app
  pages require a login.

## 1.9.1

- Fixed a defect where selection didn't work on Indeed's newer job page layout.

## 1.9.0

- **New site:** Built In.

## 1.8.6

- Fixed a defect in Indeed selection where it could take a few keystroke
  presses on the search results page before the job description would
  actually select.

## 1.8.2

- **New sites:** Greenhouse (dedicated job-boards pages and the
  `my.greenhouse.io` candidate-portal modal), Lever, Ashby, ZipRecruiter
  (dedicated job pages and the search-results two-pane layout), We Work
  Remotely.
- **Known limitation:** on `my.greenhouse.io`, "open job title in new
  tab/window" opens whatever URL the posting links to. Some companies link
  to `job-boards.greenhouse.io` (works normally); others link to a custom
  company career page with no consistent layout, so text-selection isn't
  guaranteed there — only the link itself is reliable. Selecting the
  description inside the `my.greenhouse.io` modal always works.
- Fix: the right-click "JD Grab" context menu now appears when right-clicking
  a text selection or a link, not just empty page space.

## 1.6.0

- **New:** right-click "JD Grab" context menu — all keyboard-shortcut actions
  are now also available by right-clicking the page.
- Rebranded from "LinkedIn Job Quick Select" to "JD Grab", with new icons.
- Fix: ensure the window has focus before selecting text, across all sites.

## 1.5.0

- **New sites:** Glassdoor, Welcome to the Jungle.

## 1.4.0

- **New site:** Indeed.

## 1.3.0

- **New site:** Wellfound.
- **New:** "open job title in new tab/window" shortcut, and a combined
  open-and-select shortcut.
- Fix: keyboard shortcut no longer stops working after single-page-app
  navigation between job postings.
- Debug logging is now disabled by default.

## 1.2.0

- **New:** customizable keyboard shortcuts (previously fixed).

## 1.1.0

- Fix: intermittent keyboard shortcut failures.
- **New:** fallback selection method for job descriptions when the primary
  selector doesn't match.

## 1.0.0

- Initial release: select and copy the job description on LinkedIn with a
  keyboard shortcut.
