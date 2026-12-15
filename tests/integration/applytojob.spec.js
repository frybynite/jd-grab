import { test, expect } from '@playwright/test';
import {
  openSiteFixture, pressShortcut, selectedText, isJobPage, findJobTitleUrl
} from '../helpers/site-fixture.js';

const ORIGIN = 'https://goodpower.applytojob.com';
const JOB_PATH = '/apply/GrKdMlV4Es/Chief-Technology-Officer';
const JOB_URL = `${ORIGIN}${JOB_PATH}`;
const FIXTURE = 'applytojob-job-page.html';

test.describe('ApplyToJob - Job Page', () => {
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

  test('selects from the title through the end of the description', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Chief Technology Officer')).toBe(true);
    expect(text).toContain('Full Time');
    expect(text).toContain('Executive');
    expect(text).toContain('Remote-based in the US');
    expect(text.endsWith('review and assess your application materials for this position.')).toBe(true);
  });

  test('does not select the welcome message or application form', async () => {
    await pressShortcut(page);
    const text = await selectedText(page);
    expect(text).not.toContain('Help us build a better economy');
    expect(text).not.toContain('Submit Application');
    expect(text).not.toContain('Apply for this position');
  });

  test('findJobTitleUrl returns the posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
  });
});

test.describe('ApplyToJob - Other URL Forms', () => {
  test('detects the job page at /apply/<id>', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${ORIGIN}/apply/GrKdMlV4Es`, FIXTURE);
    expect(await isJobPage(page)).toBe(true);
    expect(await findJobTitleUrl(page)).toBe(`${ORIGIN}/apply/GrKdMlV4Es`);
    await page.close();
  });

  test('findJobTitleUrl drops the query string', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${JOB_URL}?source=LinkedIn`, FIXTURE);
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
    await page.close();
  });
});

test.describe('ApplyToJob - Non-Job Pages', () => {
  test('does not treat the job board as a job page', async ({ browser }) => {
    const page = await openSiteFixture(browser, `${ORIGIN}/apply/`, FIXTURE);
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });

  test('is not a job page without a description', async ({ browser }) => {
    const page = await openSiteFixture(browser, JOB_URL, FIXTURE);
    await page.evaluate(() => document.getElementById('job-description').remove());
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });
});
