import { test, expect } from '@playwright/test';
import { openSiteFixture, pressShortcut, selectedText } from '../helpers/site-fixture.js';

const FIXTURE = 'linkedin-sdui-job.html';
const SEARCH_URL = 'https://www.linkedin.com/jobs/search-results/?currentJobId=1';
const VIEW_URL = 'https://www.linkedin.com/jobs/view/1/';

const LAYOUTS = [
  { name: 'search panel', url: SEARCH_URL, transformHtml: html => html },
  {
    name: 'job page',
    url: VIEW_URL,
    transformHtml: html => html.replace('jobs.SemanticJobDetails', 'jobs.JobDetails')
  }
];

const grab = async (page) => {
  await pressShortcut(page);
  return (await selectedText(page)).trim();
};

// Replaces text in the fixture, and fails if the fixture no longer has it.
const replaceIn = (from, to) => html => {
  if (!html.includes(from)) throw new Error(`Fixture does not contain: ${from}`);
  return html.replace(from, to);
};

test.describe('LinkedIn - Job Header', () => {
  let page;

  test.afterEach(async () => {
    await page.close();
  });

  for (const { name, url, transformHtml } of LAYOUTS) {
    test(`selects the header fields and the description (${name})`, async ({ browser }) => {
      page = await openSiteFixture(browser, url, FIXTURE, { transformHtml });
      const text = await grab(page);
      for (const s of ['Northwind Labs', 'Senior Platform Engineer', 'Detroit, MI',
        '$150K/yr - $180K/yr', 'Hybrid', 'Full-time', 'About Northwind:']) {
        expect(text).toContain(s);
      }
    });

    test(`starts at the company and ends with the description (${name})`, async ({ browser }) => {
      page = await openSiteFixture(browser, url, FIXTURE, { transformHtml });
      const text = await grab(page);
      expect(text.startsWith('Northwind Labs')).toBe(true);
      expect(text.endsWith('Last line of the description.')).toBe(true);
    });
  }

  test('does not select the results list or later sections', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE);
    const text = await grab(page);
    expect(text).toContain('Last line of the description.');
    expect(text).not.toContain('Other Listed Job');
    expect(text).not.toContain('Company blurb text.');
  });

  test('selects the header when there is no company link', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE, {
      transformHtml: replaceIn(
        '<a href="/company/northwind-labs/">Northwind Labs</a>',
        '<span>Northwind Labs</span>'
      )
    });
    expect((await grab(page)).startsWith('Northwind Labs')).toBe(true);
  });

  test('ignores an expandable text box above the heading', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE, {
      transformHtml: replaceIn(
        '<h2>People you can reach out to</h2>',
        '<span data-testid="expandable-text-box">Earlier box</span><h2>People you can reach out to</h2>'
      )
    });
    expect((await grab(page)).endsWith('Last line of the description.')).toBe(true);
  });

  test('selects the same text on a second grab', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE);
    const text = await grab(page);
    expect(text.startsWith('Northwind Labs')).toBe(true);
    expect(await grab(page)).toBe(text);
  });

  test('does not scroll the page when the header is selected', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE);
    await page.evaluate(() => {
      document.body.style.minHeight = '5000px';
      window.scrollTo(0, 2000);
    });
    expect((await grab(page)).startsWith('Northwind Labs')).toBe(true);
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => window.scrollY)).toBe(2000);
  });

  test('selects only the description when there is no container', async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, FIXTURE, {
      transformHtml: replaceIn(
        ' data-sdui-screen="com.linkedin.sdui.flagshipnav.jobs.SemanticJobDetails"', ''
      )
    });
    const text = await grab(page);
    expect(text.startsWith('About Northwind:')).toBe(true);
    expect(text.endsWith('Last line of the description.')).toBe(true);
  });
});
