import { test, expect } from '@playwright/test';
import {
  openSiteFixture, pressShortcut, selectedText, isJobPage, findJobTitleUrl
} from '../helpers/site-fixture.js';

const ORIGIN = 'https://jobot.com';
const JOB_PATH = '/details/senior-software-engineer-ai-infra-systems/ae0d496d06';
const JOB_URL = `${ORIGIN}${JOB_PATH}`;
const JOB_FIXTURE = 'jobot-job-page.html';

const SEARCH_URL = `${ORIGIN}/search?q=software+engineer&j=ecab52b501`;
const PANEL_FIXTURE = 'jobot-search-panel.html';

test.describe('Jobot - Job Page', () => {
  let page;

  test.beforeEach(async ({ browser }) => {
    page = await openSiteFixture(browser, JOB_URL, JOB_FIXTURE);
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('detects the job page', async () => {
    expect(await isJobPage(page)).toBe(true);
  });

  test('selects from the title through the Job Details section', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Senior Software Engineer (AI Infra + Systems)')).toBe(true);
    expect(text).toContain('$170,000 - $200,000');
    expect(text).toContain('A bit about us:');
    expect(text).toContain('Why join us?');
    expect(text.endsWith('including logging, metrics, tracing, and performance monitoring.')).toBe(true);
  });

  test('does not select the legal notice or similar jobs', async () => {
    await pressShortcut(page);
    const text = await selectedText(page);
    expect(text).toContain('Job Details');
    expect(text).not.toContain('Equal Opportunity Employer');
    expect(text).not.toContain('DevOps Engineer');
  });

  test('findJobTitleUrl returns the posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
  });
});

test.describe('Jobot - Job Page With Tracking Parameters', () => {
  test('findJobTitleUrl drops the query string', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${JOB_URL}?utm_source=Twitter`, JOB_FIXTURE);
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
    await page.close();
  });
});

test.describe('Jobot - Search Results Panel', () => {
  let page;

  test.beforeEach(async ({ browser }) => {
    page = await openSiteFixture(browser, SEARCH_URL, PANEL_FIXTURE);
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('detects the open job', async () => {
    expect(await isJobPage(page)).toBe(true);
  });

  test('selects the open job, not the results list', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Software Engineer')).toBe(true);
    expect(text).toContain('A bit about us:');
    expect(text).not.toContain('Nashville, TN');
    expect(text.endsWith('to support scalable GraphQL-based architectures.')).toBe(true);
  });

  test('findJobTitleUrl returns the open job\'s posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(`${ORIGIN}/details/software-engineer/ecab52b501`);
  });

  test('is not a job page without an open job', async () => {
    await page.evaluate(() => document.querySelector('.JobPanel').remove());
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
  });
});

test.describe('Jobot - Non-Job Pages', () => {
  test('does not treat the application form as a job page', async ({ browser }) => {
    const page = await openSiteFixture(
      browser, `${ORIGIN}${JOB_PATH.replace('/details/', '/apply/')}`, JOB_FIXTURE
    );
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });
});
