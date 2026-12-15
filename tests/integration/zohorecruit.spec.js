import { test, expect } from '@playwright/test';
import {
  openSiteFixture, pressShortcut, selectedText, isJobPage, findJobTitleUrl
} from '../helpers/site-fixture.js';

const ORIGIN = 'https://callieregroup.zohorecruit.com';
const JOB_PATH = '/jobs/careers/531753000017819013/Head-of-Engineering';
const JOB_URL = `${ORIGIN}${JOB_PATH}`;
const FIXTURE = 'zohorecruit-job-page.html';

test.describe('Zoho Recruit - Job Page', () => {
  let page;

  test.beforeEach(async ({ browser }) => {
    page = await openSiteFixture(browser, JOB_URL, FIXTURE);
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('detects the job page', async () => {
    expect(await isJobPage(page)).toBe(true);
  });

  test('selects from the header through the end of the description', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Calliere')).toBe(true);
    expect(text).toContain('Head of Engineering');
    expect(text).toContain('Up to $370K CAD');
    expect(text).toContain('About the Company');
    expect(text).toContain('Requirements');
    expect(text.endsWith('To learn more, contact CalliereGroup.')).toBe(true);
  });

  test('does not select the footer or the job list link after the description', async () => {
    await pressShortcut(page);
    const text = await selectedText(page);
    expect(text).not.toContain('Back to Job List');
    expect(text).not.toContain('View all jobs');
  });

  test('findJobTitleUrl returns the posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
  });
});

test.describe('Zoho Recruit - Job Page Opened From The Job List', () => {
  test('findJobTitleUrl drops the source parameter', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${JOB_URL}?source=CareerSite`, FIXTURE);
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
    await page.close();
  });
});

test.describe('Zoho Recruit - Non-Job Pages', () => {
  test('does not treat the job list as a job page', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${ORIGIN}/jobs/careers`, FIXTURE);
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });

  test('is not a job page before the description renders', async ({ browser }) => {
    const page = await openSiteFixture(browser, JOB_URL, FIXTURE);
    await page.evaluate(() => document.getElementById('cw-rich-description').remove());
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });
});
