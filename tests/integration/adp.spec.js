import { test, expect } from '@playwright/test';
import {
  openSiteFixture, pressShortcut, selectedText, isJobPage, findJobTitleUrl
} from '../helpers/site-fixture.js';

const ORIGIN = 'https://workforcenow.adp.com';
const PATH = '/mascsr/default/mdf/recruitment/recruitment.html';
const CID = '53ad25cb-cc74-4ae1-87e3-8123a39f433c';
const BOARD_URL = `${ORIGIN}${PATH}?cid=${CID}`;
const JOB_URL = `${BOARD_URL}&jobId=594209`;
const FIXTURE = 'adp-job-page.html';

test.describe('ADP - Job Page', () => {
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

  test('selects from the title through the description', async () => {
    await pressShortcut(page);
    const text = (await selectedText(page)).trim();
    expect(text.startsWith('Senior Director of AI and Technology')).toBe(true);
    expect(text).toContain('Clinton Township, MI, US');
    expect(text).toContain('Requisition ID: 3500');
    expect(text).toContain('$180,000.00 To $220,000.00 Annually');
    expect(text).toContain('Key Responsibilities');
    expect(text.endsWith('committed to meaningful, forward-thinking change.')).toBe(true);
  });

  test('does not select the share menu, accommodation notice, or Back bar', async () => {
    await pressShortcut(page);
    const text = await selectedText(page);
    expect(text).not.toContain('Share');
    expect(text).not.toContain('unable to complete this application');
    expect(text).not.toContain('Back');
    expect(text).not.toContain('Copyright');
  });

  test('findJobTitleUrl returns the posting URL', async () => {
    expect(await findJobTitleUrl(page)).toBe(JOB_URL);
  });
});

test.describe('ADP - Job Page With Extra Parameters', () => {
  test('findJobTitleUrl keeps the company, posting, and language only', async ({ browser }) => {
    const page = await openSiteFixture(
      browser, `${ORIGIN}${PATH}?cid=${CID}&ccId=19000101_000001&type=MP&lang=en_US&jobId=594209&src=LinkedIn`, FIXTURE
    );
    expect(await findJobTitleUrl(page)).toBe(
      `${ORIGIN}${PATH}?cid=${CID}&ccId=19000101_000001&jobId=594209&lang=en_US`
    );
    await page.close();
  });
});

test.describe('ADP - Non-Job Pages', () => {
  test('does not treat the openings list as a job page', async ({ browser }) => {
    const page = await openSiteFixture(browser, BOARD_URL, FIXTURE);
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });

  test('is not a job page before the description renders', async ({ browser }) => {
    const page = await openSiteFixture(browser, JOB_URL, FIXTURE);
    await page.evaluate(() => { document.querySelector('.fr-view').innerHTML = ''; });
    expect(await isJobPage(page)).toBe(false);
    expect(await findJobTitleUrl(page)).toBeNull();
    await page.close();
  });
});
