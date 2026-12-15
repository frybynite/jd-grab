import { test, expect } from '@playwright/test';
import {
  openSiteFixture, pressShortcut, selectedText, isJobPage, findJobTitleUrl
} from '../helpers/site-fixture.js';

const ORIGIN = 'https://jobs.gem.com';
const JOB_PATH = '/fetch/am9icG9zdDrd6Bie4Yb2UzQ5QJTE1ZsO';
const JOB_URL = `${ORIGIN}${JOB_PATH}`;
const FIXTURE = 'gem-job-page.html';

test.describe('Gem - Job Page', () => {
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

  test('selects from the title through the last description section', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Senior Engineering Manager, Surfaces')).toBe(true);
    expect(text).toContain('US - Remote');
    expect(text).toContain('Full-time');
    expect(text).toContain('Meet Fetch Engineering');
    expect(text).toContain('[$212,045 - $249,465]');
    expect(text.endsWith('please contact us at accommodations@fetch.com.')).toBe(true);
  });

  test('does not select the back link, application form, or requisition ID', async () => {
    await pressShortcut(page);
    const text = await selectedText(page);
    expect(text).not.toContain('View all jobs');
    expect(text).not.toContain('Ready to apply?');
    expect(text).not.toContain('Req ID');
  });

  test('findJobTitleUrl returns the posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
  });
});

test.describe('Gem - Job Page With Tracking Parameters', () => {
  test('findJobTitleUrl drops the query string', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${JOB_URL}?src=LinkedIn`, FIXTURE);
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
    await page.close();
  });
});

test.describe('Gem - Non-Job Pages', () => {
  test('does not treat the job board as a job page', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${ORIGIN}/fetch`, FIXTURE);
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });

  test('is not a job page before the posting renders', async ({ browser }) => {
    const page = await openSiteFixture(browser, JOB_URL, FIXTURE);
    await page.evaluate(() => document.querySelector('.jobPostingContent-15').remove());
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });
});
