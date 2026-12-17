// Debug logging is defined in storage.js (loaded first)
// debugLog(level, message, data) is available

// IMMEDIATE LOG: Prove the script is loaded
debugLog('log', 'Content script loaded!', {
  url: window.location.href,
  readyState: document.readyState,
  timestamp: new Date().toISOString()
});

// Check if we're on Wellfound
function isWellfound() {
  return window.location.hostname.includes('wellfound.com');
}

// Check if we're on a Wellfound dedicated job page (e.g. /jobs/3991112-slug)
function isWellfoundDedicatedPage() {
  return isWellfound() && /^\/jobs\/\d+/.test(window.location.pathname);
}

// Check if we're on Indeed
function isIndeed() {
  return window.location.hostname === 'indeed.com' ||
         window.location.hostname.endsWith('.indeed.com');
}

// Check if we're on a dedicated Indeed job page (e.g. /viewjob?jk=...)
function isIndeedDedicatedPage() {
  return isIndeed() && window.location.pathname === '/viewjob';
}

// Check if we're on Glassdoor
function isGlassdoor() {
  return window.location.hostname.includes('glassdoor.com');
}

// Check if we're on a dedicated Glassdoor job page (e.g. /job-listing/...)
function isGlassdoorDedicatedPage() {
  return isGlassdoor() && window.location.pathname.includes('/job-listing/');
}

// Check if we're on Welcome to the Jungle
function isWelcomeToTheJungle() {
  return window.location.hostname.includes('welcometothejungle.com');
}

// Check if we're on a dedicated Welcome to the Jungle job page.
// Current layout: /{locale}/companies/{company}/jobs/{slug}
// Legacy (app.welcometothejungle.com, ex-Otta): /jobs/{id}
function isWelcomeToTheJungleDedicatedPage() {
  if (!isWelcomeToTheJungle()) return false;
  const path = window.location.pathname;
  return /\/companies\/[^/]+\/jobs\/[^/]+/.test(path) || /^\/jobs\/[^/]+/.test(path);
}

// Check if we're on Greenhouse (boards.greenhouse.io or job-boards.greenhouse.io)
function isGreenhouse() {
  return window.location.hostname.includes('greenhouse.io');
}

// Check if we're on a dedicated Greenhouse job page (e.g. /company/jobs/12345)
function isGreenhouseDedicatedPage() {
  return isGreenhouse() && /\/jobs\/\d+/.test(window.location.pathname);
}

// Check if we're on my.greenhouse.io (candidate job search/discovery portal,
// where jobs open in a modal instead of navigating to a dedicated URL)
function isGreenhouseMy() {
  return window.location.hostname === 'my.greenhouse.io';
}

// Check if a my.greenhouse.io job details modal is currently open
function isGreenhouseMyModalOpen() {
  return isGreenhouseMy() && !!document.querySelector('.application-description.body');
}

// Check if we're on Lever
function isLever() {
  return window.location.hostname.includes('lever.co');
}

// Check if we're on a dedicated Lever job page (e.g. /company/<uuid>)
function isLeverDedicatedPage() {
  return isLever() && /^\/[^/]+\/[0-9a-f-]{36}/.test(window.location.pathname);
}

// Check if we're on Ashby
function isAshby() {
  return window.location.hostname === 'jobs.ashbyhq.com';
}

// Check if we're on a dedicated Ashby job page (e.g. /company/<uuid>)
function isAshbyDedicatedPage() {
  return isAshby() && /^\/[^/]+\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.test(window.location.pathname);
}

// Check if we're on We Work Remotely
function isWeWorkRemotely() {
  return window.location.hostname.includes('weworkremotely.com');
}

// Check if we're on a dedicated WWR job page (e.g. /remote-jobs/<company-slug>)
function isWeWorkRemotelyDedicatedPage() {
  return isWeWorkRemotely() && !!document.querySelector('.lis-container__job__content__description');
}

// Check if we're on Built In
function isBuiltIn() {
  return window.location.hostname.includes('builtin.com');
}

// Check if we're on a dedicated Built In job page (e.g. /job/<slug>/<id>)
function isBuiltInDedicatedPage() {
  return isBuiltIn() && /^\/job\/[^/]+\/\d+/.test(window.location.pathname);
}

// The logged-in "Job Matches" page (/home/jobs/matches?jobid=<id>) is a
// carousel of .job-match-item slides (id = job id); the URL's jobid tracks the
// current slide, and off-screen slides carry aria-hidden="true".
function getBuiltInActiveMatchItem() {
  if (!isBuiltIn() || !window.location.pathname.startsWith('/home/jobs/matches')) return null;
  const jobId = new URLSearchParams(window.location.search).get('jobid');
  const byId = jobId && document.getElementById(jobId);
  if (byId?.classList.contains('job-match-item')) return byId;
  return document.querySelector('.job-match-item:not([aria-hidden="true"])');
}

// Check if we're on Handshake
function isHandshake() {
  return window.location.hostname.includes('joinhandshake.com');
}

// Handshake renders the job details in one of two containers: the right pane
// of the search results page (/job-search/<id>) or the dedicated job page
// (/jobs/<id>). Both share the same inner structure (h1 title, h3 sections).
function getHandshakeDetailsContainer() {
  return document.querySelector('[data-hook="job-details-page"]') ||
         document.querySelector('[data-hook="right-content"]');
}

// Check if a Handshake job is currently shown (either layout)
function isHandshakeJobPage() {
  if (!isHandshake()) return false;
  if (/^\/(job-search|jobs)\/\d+/.test(window.location.pathname)) return true;
  return !!getHandshakeDetailsContainer()?.querySelector('h1');
}

// Check if we're on Remote Rocketship
function isRemoteRocketship() {
  return window.location.hostname.includes('remoterocketship.com');
}

// The site's classes are all Tailwind utilities, so sections are located by
// their h3 label ("📋 Description", "🎯 Requirements", "🏖️ Benefits").
function findRemoteRocketshipSection(label) {
  return Array.from(document.querySelectorAll('h3'))
    .find(h => h.textContent.includes(label)) || null;
}

// Check if we're on a dedicated Remote Rocketship job page
// (e.g. /us/publicjobs/company/<company>/jobs/<slug>/)
function isRemoteRocketshipDedicatedPage() {
  return isRemoteRocketship() &&
         /\/publicjobs\/company\/[^/]+\/jobs\/[^/]+/.test(window.location.pathname);
}

// Check if we're on a Workday job board (<company>.wd<N>.myworkdayjobs.com)
function isWorkday() {
  return window.location.hostname.endsWith('.myworkdayjobs.com');
}

// The application form lives under the posting URL (.../apply/...), which has
// no description to select.
function isWorkdayApplyPath() {
  return /\/apply(\/|$)/.test(window.location.pathname);
}

// Dedicated posting: /<board>/job/<location>/<slug>, optionally locale-prefixed
// (e.g. /en-US/<board>/job/...)
function isWorkdayDedicatedPage() {
  return isWorkday() && !isWorkdayApplyPath() &&
         /\/job\/[^/]+/.test(window.location.pathname);
}

// Search results with a job open in the side panel: /<board>/details/<slug>
function isWorkdaySearchPanel() {
  return isWorkday() && !isWorkdayApplyPath() &&
         /\/details\/[^/]+/.test(window.location.pathname);
}

// Both layouts use the same data-automation-id hooks. The search page keeps
// the open job inside section[data-automation-id="jobDetails"].
function getWorkdayJobContainer() {
  return document.querySelector('[data-automation-id="jobDetails"]') || document;
}

// Check if we're on a BambooHR careers site (<company>.bamboohr.com/careers)
function isBambooHR() {
  return window.location.hostname.endsWith('.bamboohr.com');
}

// Posting: /careers/<numeric id>. The job list lives at /careers.
function isBambooHRDedicatedPage() {
  return isBambooHR() && /^\/careers\/\d+\/?$/.test(window.location.pathname);
}

// The posting's main column is a <section> holding the back link, the title
// block (h1 + department/location line), and the description as its last
// child. Class names are hashed per build, so anchor on the h1 instead.
function findBambooHRPosting() {
  const title = document.querySelector('main h1');
  const section = title?.closest('section');
  const description = section?.lastElementChild;
  if (!description || description.contains(title)) return null;
  return { title, section, description };
}

// Check if we're on a Dayforce candidate portal (jobs.dayforcehcm.com)
function isDayforce() {
  return window.location.hostname === 'jobs.dayforcehcm.com';
}

// Posting: /[<locale>/]<company>/<board>/jobs/<id>. The job list lives at
// /<locale>/<company>/<board>.
function isDayforceDedicatedPage() {
  return isDayforce() && /\/jobs\/\d+\/?$/.test(window.location.pathname);
}

// The posting is one card. Its head holds the title, requisition number, and
// location. Its body holds, in order: Apply/Share, the "Job Description"
// heading, the posted date, a row with the description (one or more
// .sanitized-html blocks), then the "Job Details" list and a QR code.
function findDayforcePosting() {
  const card = document.querySelector('main .ant-card');
  const title = card?.querySelector('.ant-card-head h1');
  const body = card?.querySelector('.ant-card-body');
  let description = body?.querySelector('.sanitized-html');
  while (description && description.parentElement !== body) {
    description = description.parentElement;
  }
  if (!title || !description) return null;
  return { title, description };
}

// Check if we're on a UKG Pro (UltiPro) job board. Older boards live on
// recruiting.ultipro.com / recruiting2.ultipro.com, newer ones on
// <company>.rec.pro.ukg.net. Both run the same app.
function isUKG() {
  const host = window.location.hostname;
  return host === 'recruiting.ultipro.com' ||
         host === 'recruiting2.ultipro.com' ||
         host.endsWith('.rec.pro.ukg.net');
}

// Posting: /<tenant>/JobBoard/<board id>/OpportunityDetail?opportunityId=<id>
function isUKGDedicatedPage() {
  return isUKG() &&
         /\/JobBoard\/[^/]+\/OpportunityDetail\/?$/i.test(window.location.pathname) &&
         new URLSearchParams(window.location.search).has('opportunityId');
}

// Check if we're on an Oracle Recruiting Cloud career site
// (<tenant>.fa.<region>.oraclecloud.com/hcmUI/CandidateExperience/...)
function isOracleRecruiting() {
  return window.location.hostname.endsWith('.oraclecloud.com') &&
         window.location.pathname.includes('/hcmUI/CandidateExperience/');
}

// Posting: .../sites/<site>/job/<id>. The search results open the same
// posting in an overlay at .../sites/<site>/jobs/preview/<id>.
function isOracleRecruitingJobPage() {
  return isOracleRecruiting() &&
         /\/sites\/[^/]+\/(job|jobs\/preview)\/[^/]+/.test(window.location.pathname);
}

// Check if we're on an Oracle Taleo career section (<company>.taleo.net)
function isTaleo() {
  return window.location.hostname.endsWith('.taleo.net');
}

// Posting: /careersection/<section>/jobdetail.ftl. Opening a job from the
// list posts a form, so the URL often has no ?job= parameter.
function isTaleoDedicatedPage() {
  return isTaleo() && /\/careersection\/.*jobdetail\.ftl$/.test(window.location.pathname);
}

// Taleo's generated element ids contain dots, so look them up by id rather
// than with a CSS selector.
function findTaleoPosting() {
  const title = document.getElementById('requisitionDescriptionInterface.reqTitleLinkAction.row1');
  const section = title?.closest('.editablesection');
  if (!section) return null;
  return { title, section };
}

// Monster and CareerBuilder have the same owner and run the same job search
// app with identical markup. Only the posting path differs.
function isMonsterPlatform() {
  const host = window.location.hostname;
  return host === 'monster.com' || host.endsWith('.monster.com') ||
         host === 'careerbuilder.com' || host.endsWith('.careerbuilder.com');
}

// Posting: /job-openings/<slug>--<id> on Monster,
// /job-details/<slug>--<id> on CareerBuilder
const MONSTER_PLATFORM_POSTING_PATH = /^\/(job-openings|job-details)\//;

function isMonsterPlatformDedicatedPage() {
  return isMonsterPlatform() && MONSTER_PLATFORM_POSTING_PATH.test(window.location.pathname);
}

// Search results show the selected job in a side panel without changing the
// URL. The dedicated page uses the same job view markup.
function getMonsterPlatformJobView() {
  const view = document.querySelector('[data-testid="svx-job-view-wrapper"]');
  return view?.querySelector('[data-testid="jobTitle"]') ? view : null;
}

function isMonsterPlatformJobPage() {
  return isMonsterPlatformDedicatedPage() ||
         (isMonsterPlatform() && !!getMonsterPlatformJobView());
}

// Check if we're on Levels.fyi
function isLevelsFyi() {
  const host = window.location.hostname;
  return host === 'levels.fyi' || host.endsWith('.levels.fyi');
}

// Jobs open in a detail pane at /jobs?jobId=<id>. Class names are CSS-module
// hashes with a readable suffix (e.g. "CqpRoW_jobTitle"), so match on the
// suffix.
function getLevelsFyiJobDetail() {
  const pane = document.querySelector('[class*="_jobDetailContainer"]');
  return pane?.querySelector('h1[class*="_jobTitle"]') ? pane : null;
}

function isLevelsFyiJobPage() {
  return isLevelsFyi() && window.location.pathname.startsWith('/jobs') &&
         !!getLevelsFyiJobDetail();
}

// Check if we're on a Rippling job board (ats.rippling.com)
function isRippling() {
  return window.location.hostname === 'ats.rippling.com';
}

// Posting: /[<locale>/]<company>/jobs/<uuid>. The job list is
// /<company>/jobs and the application form is .../jobs/<uuid>/apply.
function isRipplingDedicatedPage() {
  return isRippling() && /\/jobs\/[0-9a-f-]{36}\/?$/i.test(window.location.pathname);
}

// Class names are generated hashes, except for the description block.
// The department, location, and Apply button sit after the description.
function findRipplingPosting() {
  const title = document.querySelector('main h1');
  const description = document.querySelector('main .ATS_htmlPreview');
  if (!title || !description) return null;
  return { title, description };
}

// Check if we're on a Workable company job board (apply.workable.com)
function isWorkableCareers() {
  return window.location.hostname === 'apply.workable.com';
}

// Posting: /<company>/j/<shortcode>/. The application form is the same path
// plus apply/ and has no description.
function isWorkableCareersDedicatedPage() {
  return isWorkableCareers() && /^\/[^/]+\/j\/[^/]+\/?$/.test(window.location.pathname);
}

// Each posting has up to three text sections: description, requirements,
// and benefits.
function findWorkableCareersSections() {
  return [...document.querySelectorAll(
    'main section[data-ui="job-description"], ' +
    'main section[data-ui="job-requirements"], ' +
    'main section[data-ui="job-benefits"]'
  )].filter(section => section.textContent.trim());
}

// Check if we're on Workable's job search site (jobs.workable.com)
function isWorkableJobSearch() {
  return window.location.hostname === 'jobs.workable.com';
}

// Posting: /view/<id>/<slug>. Search results open the selected job in a
// panel (a dialog on narrow windows) with ?selectedJobId=<id> in the URL.
// Both use the same job markup.
function isWorkableJobSearchJobPage() {
  return isWorkableJobSearch() &&
         (window.location.pathname.startsWith('/view/') ||
          !!document.querySelector('[data-ui="overview-title"]'));
}

// Check if we're on Jobot
function isJobot() {
  const host = window.location.hostname;
  return host === 'jobot.com' || host.endsWith('.jobot.com');
}

// Posting: /details/<slug>/<id>. The application form is /apply/<slug>/<id>
// and repeats the description without a title.
function isJobotDedicatedPage() {
  return isJobot() && /^\/details\/[^/]+\/[^/]+\/?$/.test(window.location.pathname);
}

// In wide windows, search results open the selected job in a side panel with
// ?j=<id> in the URL. Narrow windows go to the /details/ page instead. Both
// use the same header and description markup.
function findJobotPosting() {
  const root = isJobotDedicatedPage()
    ? document.querySelector('main.DetailsPage')
    : document.querySelector('main.SearchPage .JobPanel');
  const title = root?.querySelector('h1.header-title');
  const sections = [...(root?.querySelectorAll('.JobDescription > .description') || [])]
    .filter(section => section.textContent.trim());
  if (!title || sections.length === 0) return null;
  return { root, title, sections };
}

function isJobotJobPage() {
  return isJobotDedicatedPage() || (isJobot() && !!findJobotPosting());
}

// Check if we're on ApplyToJob (JazzHR's hosted job boards, <company>.applytojob.com)
function isApplyToJob() {
  const host = window.location.hostname;
  return host === 'applytojob.com' || host.endsWith('.applytojob.com');
}

// Posting: /apply/<id>/<slug> or /apply/<id>. The board is /apply/, and
// /apply/jobs/details/<id> serves the board too. The page is server-rendered,
// so the posting's markup is the test.
function findApplyToJobPosting() {
  if (!isApplyToJob() || !/^\/apply\/[^/]+/.test(window.location.pathname)) return null;
  const title = document.querySelector('.job-header h2');
  const description = document.getElementById('job-description');
  if (!title || !description?.textContent.trim()) return null;
  return { title, description };
}

function isApplyToJobJobPage() {
  return !!findApplyToJobPosting();
}

// Check if we're on Zoho Recruit (<company>.zohorecruit.com career sites)
function isZohoRecruit() {
  const host = window.location.hostname;
  return host === 'zohorecruit.com' || host.endsWith('.zohorecruit.com');
}

// Posting: /jobs/careers/<id>/<slug>. The job list is /jobs/careers and opens
// postings client-side, so the rendered markup is checked as well as the path.
// The header holds company, job type, title, location, and posted date. The
// "Job Information" sidebar (salary, experience) comes before the description
// in the DOM, so a range from the header to the description includes it.
function findZohoRecruitPosting() {
  if (!isZohoRecruit() || !/^\/jobs\/careers\/\d+/i.test(window.location.pathname)) return null;
  const description = document.getElementById('cw-rich-description');
  if (!description?.textContent.trim()) return null;
  const header = document.querySelector('.cw-jobheader-info') || document.querySelector('h1.job_detil');
  return { start: header || description, description };
}

function isZohoRecruitJobPage() {
  return !!findZohoRecruitPosting();
}

// Check if we're on Gem job boards (jobs.gem.com/<company>)
function isGem() {
  return window.location.hostname === 'jobs.gem.com';
}

// Gem's generated class names end in a build-specific number
// (jobPostingHeader-29), so match on the prefix.
function gemClass(prefix) {
  return `[class^="${prefix}-"], [class*=" ${prefix}-"]`;
}

// Posting: /<company>/<id>. The board is /<company> and opens postings
// client-side, so the rendered markup is checked as well as the path. The
// title, the attributes row, and the description sections are siblings,
// followed by the application form.
function findGemPosting() {
  if (!isGem() || !/^\/[^/]+\/[^/]+\/?$/.test(window.location.pathname)) return null;
  const content = document.querySelector(gemClass('jobPostingContent'));
  const title = content?.querySelector(gemClass('jobPostingHeader'));
  if (!title) return null;
  const sections = [...title.parentElement.children]
    .filter(el => el.matches(gemClass('typography')) && el.textContent.trim());
  if (sections.length === 0) return null;
  return { title, sections };
}

function isGemJobPage() {
  return !!findGemPosting();
}

// Check if we're on an ADP Workforce Now career center
// (workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html)
function isADP() {
  return window.location.hostname === 'workforcenow.adp.com' &&
    window.location.pathname.includes('/recruitment/');
}

// The career center is one page that switches between the openings list and
// a posting client-side. A posting adds jobId to the query string. The title,
// the location/requisition row, the optional salary row, and the description
// are siblings.
function findADPPosting() {
  if (!isADP() || !new URLSearchParams(window.location.search).get('jobId')) return null;
  const title = document.querySelector('.job-description-details .job-description-title');
  const description = document.querySelector('.job-description-details .job-description-data');
  if (!title || !description?.textContent.trim()) return null;
  return { title, description };
}

function isADPJobPage() {
  return !!findADPPosting();
}

// Check if we're on ZipRecruiter
function isZipRecruiter() {
  return window.location.hostname.includes('ziprecruiter.com');
}

// Check if we're on a dedicated ZipRecruiter job page (e.g. /c/Company/Job/Title/-in-City,ST)
function isZipRecruiterDedicatedPage() {
  return isZipRecruiter() && /^\/c\/[^/]+\/Job\//.test(window.location.pathname);
}

// Check if we're on the ZipRecruiter search-results two-pane layout
// (e.g. /jobs-search?...&lk=<jobKey>), where the selected job's description
// renders into a right-hand detail pane instead of a dedicated page
function isZipRecruiterSearchPanel() {
  return isZipRecruiter() && /^\/jobs-search/.test(window.location.pathname);
}

// True if either the dedicated page or the search-results panel currently
// has a job description loaded (job pages are dedicated by definition;
// the panel only "has" a job once the user clicks one from the list)
function isZipRecruiterJobPage() {
  return isZipRecruiterDedicatedPage() || isZipRecruiterSearchPanel();
}

// Find the "Job description" section heading, whose text is a stable,
// job-independent label (unlike the surrounding hashed/utility classes)
function findZipRecruiterDescriptionHeading() {
  const headings = document.querySelectorAll('h2');
  for (const heading of headings) {
    if (heading.textContent.trim() === 'Job description') return heading;
  }
  return null;
}

// Check if we're on a job page
function isJobPage() {
  if (isWellfound()) {
    return window.location.pathname.includes('/jobs');
  }
  if (isIndeed()) {
    const params = new URLSearchParams(window.location.search);
    return params.has('vjk') || window.location.pathname === '/viewjob';
  }
  if (isGlassdoor()) {
    return window.location.pathname.includes('/Job/') ||
           window.location.pathname.includes('/job-listing/');
  }
  if (isWelcomeToTheJungle()) {
    return isWelcomeToTheJungleDedicatedPage();
  }
  if (isGreenhouseMy()) {
    return isGreenhouseMyModalOpen();
  }
  if (isGreenhouse()) {
    return isGreenhouseDedicatedPage();
  }
  if (isLever()) {
    return isLeverDedicatedPage();
  }
  if (isAshby()) {
    return isAshbyDedicatedPage();
  }
  if (isBuiltIn()) {
    return isBuiltInDedicatedPage() || !!getBuiltInActiveMatchItem();
  }
  if (isHandshake()) {
    return isHandshakeJobPage();
  }
  if (isRemoteRocketship()) {
    return isRemoteRocketshipDedicatedPage();
  }
  if (isWorkday()) {
    return isWorkdayDedicatedPage() || isWorkdaySearchPanel();
  }
  if (isBambooHR()) {
    return isBambooHRDedicatedPage();
  }
  if (isDayforce()) {
    return isDayforceDedicatedPage();
  }
  if (isUKG()) {
    return isUKGDedicatedPage();
  }
  if (isOracleRecruiting()) {
    return isOracleRecruitingJobPage();
  }
  if (isTaleo()) {
    return isTaleoDedicatedPage();
  }
  if (isMonsterPlatform()) {
    return isMonsterPlatformJobPage();
  }
  if (isLevelsFyi()) {
    return isLevelsFyiJobPage();
  }
  if (isRippling()) {
    return isRipplingDedicatedPage();
  }
  if (isWorkableCareers()) {
    return isWorkableCareersDedicatedPage();
  }
  if (isWorkableJobSearch()) {
    return isWorkableJobSearchJobPage();
  }
  if (isJobot()) {
    return isJobotJobPage();
  }
  if (isApplyToJob()) {
    return isApplyToJobJobPage();
  }
  if (isZohoRecruit()) {
    return isZohoRecruitJobPage();
  }
  if (isGem()) {
    return isGemJobPage();
  }
  if (isADP()) {
    return isADPJobPage();
  }
  if (isZipRecruiter()) {
    return isZipRecruiterJobPage();
  }
  if (isWeWorkRemotely()) {
    return isWeWorkRemotelyDedicatedPage();
  }
  const url = window.location.href;
  return url.includes('/jobs/') || url.includes('/jobs?') || url.includes('/jobs#') || url.match(/\/jobs$/);
}

// Log page type
debugLog('log', 'Page type check', {
  isJobPage: isJobPage(),
  pathname: window.location.pathname
});

// State tracking for debugging
let listenerState = {
  registered: false,
  lastEventTime: null,
  registrationCount: 0
};

// Current keyboard shortcut (loaded from storage)
let currentShortcut = null;

// Current job title shortcut (loaded from storage)
let currentTitleShortcut = null;

// Current combined shortcut — opens title in new window then selects text (loaded from storage)
let currentCombinedShortcut = null;

// Whether to open in a new window ('window') or new tab ('tab')
let currentOpenTarget = 'window';

// Load keyboard shortcut from storage
async function initializeShortcut() {
  try {
    debugLog('log', 'Attempting to load shortcut from storage...');
    currentShortcut = await getShortcut();
    debugLog('log', 'Loaded shortcut', currentShortcut);
  } catch (error) {
    debugLog('error', 'Error loading shortcut, using default', error);
    currentShortcut = DEFAULT_SHORTCUT;
  }

  try {
    debugLog('log', 'Attempting to load title shortcut from storage...');
    currentTitleShortcut = await getTitleShortcut();
    debugLog('log', 'Loaded title shortcut', currentTitleShortcut);
  } catch (error) {
    debugLog('error', 'Error loading title shortcut, using default', error);
    currentTitleShortcut = DEFAULT_TITLE_SHORTCUT;
  }

  try {
    debugLog('log', 'Attempting to load combined shortcut from storage...');
    currentCombinedShortcut = await getCombinedShortcut();
    debugLog('log', 'Loaded combined shortcut', currentCombinedShortcut);
  } catch (error) {
    debugLog('error', 'Error loading combined shortcut, using default', error);
    currentCombinedShortcut = DEFAULT_COMBINED_SHORTCUT;
  }

  try {
    currentOpenTarget = await getOpenTarget();
    debugLog('log', 'Loaded open target', currentOpenTarget);
  } catch (error) {
    debugLog('error', 'Error loading open target, using default', error);
    currentOpenTarget = 'window';
  }
}

// Main keyboard handler function
function handleKeyboardShortcut(e) {
  const activeElement = document.activeElement;

  debugLog('log', 'Keyboard event received', {
    key: e.key,
    code: e.code,
    altKey: e.altKey,
    ctrlKey: e.ctrlKey,
    shiftKey: e.shiftKey,
    metaKey: e.metaKey,
    activeElement: activeElement?.tagName,
    activeElementId: activeElement?.id,
    activeElementClass: activeElement?.className,
    isContentEditable: activeElement?.isContentEditable
  });

  listenerState.lastEventTime = Date.now();

  // Safety check - ensure shortcut is loaded
  if (!currentShortcut) {
    debugLog('warn', 'Shortcut not yet loaded');
    return;
  }

  // Helper to test if an event matches a shortcut object
  function shortcutMatches(shortcut) {
    if (!shortcut) return false;
    return (
      e.key === shortcut.key || e.code === shortcut.code
    ) && (
      e.altKey === shortcut.altKey &&
      e.ctrlKey === shortcut.ctrlKey &&
      e.shiftKey === shortcut.shiftKey &&
      e.metaKey === shortcut.metaKey
    );
  }

  const matchesMain = shortcutMatches(currentShortcut);
  const matchesTitle = shortcutMatches(currentTitleShortcut);
  const matchesCombined = shortcutMatches(currentCombinedShortcut);

  if (matchesMain || matchesTitle || matchesCombined) {
    // Don't interfere if user is typing in input fields. Exception: a modifier
    // shortcut (Alt/Ctrl/Meta) can't insert a character, so it's safe to fire
    // even when focus is trapped inside a modal dialog (e.g. Greenhouse's job
    // details modal autofocuses its first form field on open).
    const hasModifier = e.altKey || e.ctrlKey || e.metaKey;
    const focusTrappedInModal = hasModifier && !!activeElement?.closest('[role="dialog"]');
    if (!focusTrappedInModal && activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.isContentEditable
    )) {
      debugLog('log', 'Ignoring - user is in an editable field', {
        tag: activeElement.tagName,
        type: activeElement.type,
        id: activeElement.id,
        class: activeElement.className
      });
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    if (matchesCombined) {
      debugLog('log', 'Combined shortcut activated');
      openAndSelectInNewWindow();
    } else if (matchesMain) {
      debugLog('log', 'Main shortcut activated');
      selectAboutTheJobSection();
    } else {
      debugLog('log', 'Title shortcut activated');
      openJobTitleLink();
    }
  }
}

// Listener options (reuse for proper add/remove)
const listenerOptions = {
  capture: true,  // Critical: intercept before LinkedIn
  passive: false  // Allow preventDefault()
};

// Register keyboard listener with capturing phase
function registerKeyboardListener() {
  // Remove existing listeners to avoid duplicates (must use same options)
  document.removeEventListener('keydown', handleKeyboardShortcut, listenerOptions);
  window.removeEventListener('keydown', handleKeyboardShortcut, listenerOptions);

  // Register in CAPTURE phase (runs before LinkedIn's bubble-phase handlers)
  document.addEventListener('keydown', handleKeyboardShortcut, listenerOptions);

  // Redundant listener on window as fallback
  window.addEventListener('keydown', handleKeyboardShortcut, listenerOptions);

  listenerState.registered = true;
  listenerState.registrationCount++;

  debugLog('log', `Listeners registered (count: ${listenerState.registrationCount})`);
  debugLog('log', 'Current shortcut:', currentShortcut);
  debugLog('log', 'Testing listener... Press any key to verify');

  // Add a simple test listener to verify events are being captured
  const testListener = (e) => {
    debugLog('log', `TEST - Key event detected! ${e.key} ${e.code}`);
  };
  document.addEventListener('keydown', testListener, listenerOptions);

  // Remove test listener after 5 seconds
  setTimeout(() => {
    document.removeEventListener('keydown', testListener, listenerOptions);
    debugLog('log', 'Test listener removed');
  }, 5000);
}

// Main initialization function
async function initialize() {
  try {
    debugLog('log', 'Starting initialization...');

    // Verify storage.js is loaded
    if (typeof getShortcut === 'undefined') {
      debugLog('error', 'ERROR - storage.js not loaded! getShortcut is undefined');
      throw new Error('storage.js not loaded');
    }

    if (typeof DEFAULT_SHORTCUT === 'undefined') {
      debugLog('error', 'ERROR - DEFAULT_SHORTCUT is undefined');
      throw new Error('DEFAULT_SHORTCUT not defined');
    }

    debugLog('log', 'Dependencies verified, initializing...');

    // Ensure body is focusable and focused to receive keyboard events
    if (!document.body.hasAttribute('tabindex')) {
      document.body.setAttribute('tabindex', '-1');
      debugLog('log', 'Set body tabindex to -1 to enable keyboard event capture');
    }
    document.body.focus();
    debugLog('log', 'Focused document body to establish keyboard focus');

    await initializeShortcut();
    debugLog('log', 'Shortcut initialized, registering listener...');
    registerKeyboardListener();
    debugLog('log', 'Listener registration complete');

  } catch (error) {
    debugLog('error', 'Initialization failed', error);
    // Register with default shortcut as fallback
    currentShortcut = DEFAULT_SHORTCUT;
    registerKeyboardListener();
  }
}

// Initialize on load
initialize().catch((error) => {
  debugLog('error', 'FATAL ERROR during initialization', error);
});

// Handle SPA navigation (URL changes without page reload)
let lastUrl = window.location.href;
const urlObserver = new MutationObserver(() => {
  const currentUrl = window.location.href;
  if (currentUrl !== lastUrl) {
    debugLog('log', 'URL changed', {
      from: lastUrl,
      to: currentUrl,
      isJobPage: isJobPage(),
      activeElement: document.activeElement?.tagName,
      hasFocus: document.hasFocus()
    });
    lastUrl = currentUrl;

    // Re-initialize when navigating to a job page
    if (isJobPage()) {
      debugLog('log', 'Navigated to job page, re-initializing...', {
        activeElement: document.activeElement?.tagName,
        activeElementId: document.activeElement?.id,
        documentHasFocus: document.hasFocus()
      });

      // CRITICAL FIX: Ensure keyboard events can be captured by giving focus to the document
      // Without focus, keyboard events don't propagate through the DOM
      if (!document.hasFocus() || !document.activeElement || document.activeElement === document.body) {
        debugLog('log', 'Document has no focus - focusing body to enable keyboard events');
        // Focus the body to ensure keyboard events are dispatched
        document.body.focus();
        // Also set tabindex to make body focusable if needed
        if (!document.body.hasAttribute('tabindex')) {
          document.body.setAttribute('tabindex', '-1');
        }
      }

      // Re-register immediately
      debugLog('log', 'Re-registering listener immediately after navigation');
      registerKeyboardListener();

      // Also re-register after a delay to ensure page is stable
      setTimeout(() => {
        debugLog('log', 'Re-registering listener after navigation delay', {
          activeElement: document.activeElement?.tagName,
          documentHasFocus: document.hasFocus()
        });

        // Double-check focus again after delay
        if (!document.hasFocus() || document.activeElement === document.body) {
          debugLog('log', 'Still no focus after delay - forcing body focus again');
          document.body.focus();
        }

        registerKeyboardListener();
      }, 500); // Reduced delay - register again after 500ms
    }
  }
});

// Start observing URL changes
urlObserver.observe(document.body, {
  childList: true,
  subtree: true
});

debugLog('log', 'URL observer active');

// Add a permanent diagnostic listener to verify keyboard events are being captured
// This runs independently of our main handler
let lastDiagnosticLog = 0;
const diagnosticListener = (e) => {
  // Throttle to avoid spam (max once per second)
  const now = Date.now();
  if (now - lastDiagnosticLog < 1000) return;
  lastDiagnosticLog = now;

  debugLog('log', 'DIAGNOSTIC - Keydown event captured at document level', {
    key: e.key,
    code: e.code,
    target: e.target?.tagName,
    activeElement: document.activeElement?.tagName,
    documentHasFocus: document.hasFocus(),
    eventPhase: e.eventPhase,
    bubbles: e.bubbles
  });
};

document.addEventListener('keydown', diagnosticListener, { capture: true });
debugLog('log', 'Diagnostic listener active');

// Expose helper functions for debugging from console
window.JDGrab.checkStatus = function() {
  const status = {
    registered: listenerState.registered,
    registrationCount: listenerState.registrationCount,
    lastEventTime: listenerState.lastEventTime,
    isJobPage: isJobPage(),
    currentUrl: window.location.href,
    hasShortcut: currentShortcut !== null,
    shortcut: currentShortcut,
    activeElement: {
      tagName: document.activeElement?.tagName,
      id: document.activeElement?.id,
      className: document.activeElement?.className,
      isContentEditable: document.activeElement?.isContentEditable
    },
    documentHasFocus: document.hasFocus(),
    debugEnabled: window.JDGrab.debugEnabled
  };
  console.log('JD Grab Status:', status);
  return status;
};

window.JDGrab.forceReregister = function() {
  debugLog('log', 'Manual re-registration requested from console');
  registerKeyboardListener();
  console.log('Listeners re-registered. Try your shortcut now.');
};

debugLog('log', 'Helper functions exposed: JDGrab.checkStatus() and JDGrab.forceReregister()');

// Periodic health check
function startListenerHealthCheck() {
  setInterval(() => {
    debugLog('log', 'Health check', {
      registered: listenerState.registered,
      registrationCount: listenerState.registrationCount,
      lastEventTime: listenerState.lastEventTime,
      isJobPage: isJobPage(),
      currentUrl: window.location.href,
      hasShortcut: currentShortcut !== null,
      shortcut: currentShortcut
    });
  }, 30000); // Every 30 seconds
}

startListenerHealthCheck();

// Listen for messages from the background service worker
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'selectJobDescription') {
    debugLog('log', 'Received selectJobDescription from background — polling for content');
    waitForContentAndSelect();
  }

  if (message.action === 'runContextMenuAction') {
    debugLog('log', 'Received context menu action', message.name);
    if (message.name === 'selectDescription') selectAboutTheJobSection();
    if (message.name === 'openTitle') openJobTitleLink();
    if (message.name === 'openTitleAndSelect') openAndSelectInNewWindow();
  }
});

// Poll for job description content then select it (used after background opens a new tab/window)
function waitForContentAndSelect() {
  const maxWait = 20000;
  const pollInterval = 500;
  let elapsed = 0;

  const poll = setInterval(() => {
    elapsed += pollInterval;

    if (elapsed >= maxWait) {
      clearInterval(poll);
      debugLog('warn', 'Timed out waiting for job description content');
      return;
    }

    const contentReady = !!(
      document.querySelector('span[data-testid="expandable-text-box"]') ||
      document.querySelector('div.jobs-description__content') ||
      document.querySelector('div.jobs-description-content') ||
      document.querySelector('[data-test="JobDetail"] [class*="styles_description__"]') ||
      document.querySelector('#job-description') ||
      document.querySelector('#jobDescriptionText') ||
      document.querySelector('[class*="JobDetails_jobDescription"]') ||
      document.querySelector('[data-testid="job-card-v2"]') ||
      document.querySelector('#the-position-section') ||
      (isWelcomeToTheJungle() && !!findWelcomeToTheJungleColumnRange()) ||
      !!getHandshakeDetailsContainer()?.querySelector('h1') ||
      (isRemoteRocketship() && !!findRemoteRocketshipSection('Description')) ||
      document.querySelector('[data-automation-id="jobPostingDescription"]') ||
      (isBambooHR() && !!findBambooHRPosting()?.description.textContent.trim()) ||
      (isDayforce() && !!findDayforcePosting()?.description.textContent.trim()) ||
      (isUKG() && !!document.querySelector('[data-automation="job-description"]')?.textContent.trim()) ||
      (isOracleRecruiting() && !!document.querySelector('h1.job-details__title')) ||
      (isTaleo() && !!findTaleoPosting()) ||
      (isMonsterPlatform() && !!getMonsterPlatformJobView()) ||
      (isLevelsFyi() && !!getLevelsFyiJobDetail()) ||
      (isRippling() && !!findRipplingPosting()?.description.textContent.trim()) ||
      (isWorkableCareers() && findWorkableCareersSections().length > 0) ||
      (isWorkableJobSearch() && !!document.querySelector('[data-ui="job-breakdown-description-parsed-html"]')) ||
      (isJobot() && !!findJobotPosting()) ||
      (isApplyToJob() && !!findApplyToJobPosting()) ||
      (isZohoRecruit() && !!findZohoRecruitPosting()) ||
      (isGem() && !!findGemPosting()) ||
      (isADP() && !!findADPPosting()) ||
      document.querySelector('.job__description.body') ||
      document.querySelector('.application-description.body') ||
      document.querySelector('div[data-qa="job-description"]') ||
      document.querySelector('#overview') ||
      document.querySelector('.lis-container__job__content__description') ||
      !!findZipRecruiterDescriptionHeading()
    );

    if (contentReady) {
      clearInterval(poll);
      debugLog('log', 'Content ready — selecting job description');
      selectAboutTheJobSection();
    }
  }, pollInterval);
}

// Listen for shortcut changes from options page
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local') {
    if (changes.keyboardShortcut) {
      debugLog('log', 'Shortcut changed', changes.keyboardShortcut.newValue);
      currentShortcut = changes.keyboardShortcut.newValue;
    }
    if (changes.titleShortcut) {
      debugLog('log', 'Title shortcut changed', changes.titleShortcut.newValue);
      currentTitleShortcut = changes.titleShortcut.newValue;
    }
    if (changes.combinedShortcut) {
      debugLog('log', 'Combined shortcut changed', changes.combinedShortcut.newValue);
      currentCombinedShortcut = changes.combinedShortcut.newValue;
    }
    if (changes.openTarget) {
      debugLog('log', 'Open target changed', changes.openTarget.newValue);
      currentOpenTarget = changes.openTarget.newValue;
    }
  }
});

function openAndSelectInNewWindow() {
  try {
    const url = findJobTitleUrl();
    if (!url) {
      debugLog('warn', 'Could not find job title URL for open-and-select');
      return;
    }
    debugLog('log', 'Requesting background to open and select', url);
    chrome.runtime.sendMessage({ action: 'openWindowAndSelect', url, target: currentOpenTarget });
  } catch (error) {
    debugLog('error', 'Error in openAndSelectInNewWindow', error);
  }
}

// Returns the URL to open for the job title link (site-agnostic)
function findJobTitleUrl() {
  if (isWellfound()) {
    // Dedicated page: already on the job page
    if (isWellfoundDedicatedPage()) {
      return window.location.href;
    }
    // Search panel: construct URL from job_listing_slug query param
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('job_listing_slug');
    if (slug) {
      return `https://wellfound.com/jobs/${slug}`;
    }
    debugLog('warn', 'Could not determine Wellfound job URL from query params');
    return null;
  }

  if (isIndeed()) {
    if (isIndeedDedicatedPage()) {
      return window.location.href;
    }
    const params = new URLSearchParams(window.location.search);
    const vjk = params.get('vjk');
    if (vjk) {
      return `https://${window.location.hostname}/viewjob?jk=${vjk}`;
    }
    debugLog('warn', 'Could not find Indeed job key in URL params');
    return null;
  }

  if (isGlassdoor()) {
    if (isGlassdoorDedicatedPage()) {
      return window.location.href;
    }
    const link = document.querySelector('a[href*="/job-listing/"]');
    if (link?.href) return link.href;
    debugLog('warn', 'Could not find Glassdoor job listing link');
    return null;
  }

  if (isWelcomeToTheJungle()) {
    if (isWelcomeToTheJungleDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Welcome to the Jungle job URL');
    return null;
  }

  if (isGreenhouseMy()) {
    // The title link's target varies by company: some point at job-boards.greenhouse.io,
    // others at the company's own career page (which proxies the Greenhouse posting).
    const link = document.querySelector('.application-form-header--title')?.closest('a');
    if (link?.href) return link.href;
    debugLog('warn', 'Could not find Greenhouse job link in my.greenhouse.io modal');
    return null;
  }

  if (isGreenhouse()) {
    if (isGreenhouseDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Greenhouse job URL');
    return null;
  }

  if (isLever()) {
    if (isLeverDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Lever job URL');
    return null;
  }

  if (isAshby()) {
    if (isAshbyDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Ashby job URL');
    return null;
  }

  if (isBuiltIn()) {
    if (isBuiltInDedicatedPage()) return window.location.href;
    const matchItem = getBuiltInActiveMatchItem();
    if (matchItem) {
      // No job link is rendered on the slide; the canonical path only appears
      // in the inline Builtin.jobMatchInit({...}) bootstrap data.
      const aliasRe = new RegExp(`"alias":"(/job/[^"]+/${matchItem.id})"`);
      for (const script of document.scripts) {
        const match = script.textContent.match(aliasRe);
        if (match) return new URL(match[1], window.location.origin).href;
      }
    }
    debugLog('warn', 'Could not determine Built In job URL');
    return null;
  }

  if (isHandshake()) {
    // The title is a link to the canonical /jobs/<id> URL in both layouts.
    const titleLink = getHandshakeDetailsContainer()?.querySelector('h1')?.closest('a');
    if (titleLink?.href) return titleLink.href;
    const match = window.location.pathname.match(/^\/(?:job-search|jobs)\/(\d+)/);
    if (match) return `${window.location.origin}/jobs/${match[1]}`;
    debugLog('warn', 'Could not determine Handshake job URL');
    return null;
  }

  if (isRemoteRocketship()) {
    if (isRemoteRocketshipDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Remote Rocketship job URL');
    return null;
  }

  if (isWorkday()) {
    if (isWorkdayDedicatedPage()) return window.location.href;
    if (isWorkdaySearchPanel()) {
      // The panel header has an "Open in new window" link to the posting.
      const link = document.querySelector('[data-automation-id="jobDetails"] a[href*="/job/"]');
      if (link?.href) return link.href;
    }
    debugLog('warn', 'Could not determine Workday job URL');
    return null;
  }

  if (isBambooHR()) {
    if (isBambooHRDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine BambooHR job URL');
    return null;
  }

  if (isDayforce()) {
    if (isDayforceDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Dayforce job URL');
    return null;
  }

  if (isUKG()) {
    if (isUKGDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine UKG job URL');
    return null;
  }

  if (isOracleRecruiting()) {
    // The search overlay (.../jobs/preview/<id>) and the posting page
    // (.../job/<id>) share an id, so map the overlay to the posting page.
    if (isOracleRecruitingJobPage()) {
      const path = window.location.pathname.replace('/jobs/preview/', '/job/');
      return `${window.location.origin}${path}`;
    }
    debugLog('warn', 'Could not determine Oracle Recruiting job URL');
    return null;
  }

  if (isTaleo()) {
    if (isTaleoDedicatedPage()) {
      const params = new URLSearchParams(window.location.search);
      if (params.has('job')) return window.location.href;
      // Opened from the job list by form post: rebuild the shareable URL
      // from the requisition number shown next to the title.
      const reqNumber = document
        .getElementById('requisitionDescriptionInterface.reqContestNumberValue.row1')
        ?.textContent.trim();
      if (reqNumber) {
        const url = new URL(window.location.origin + window.location.pathname);
        url.searchParams.set('job', reqNumber);
        if (params.has('lang')) url.searchParams.set('lang', params.get('lang'));
        return url.href;
      }
    }
    debugLog('warn', 'Could not determine Taleo job URL');
    return null;
  }

  if (isMonsterPlatform()) {
    if (isMonsterPlatformDedicatedPage()) return window.location.href;
    // The side panel has no link to the posting, but the selected card in
    // the results list does.
    const links = document.querySelectorAll('[data-testid="JobCard"].card-selected a[href]');
    for (const link of links) {
      if (MONSTER_PLATFORM_POSTING_PATH.test(new URL(link.href).pathname)) return link.href;
    }
    debugLog('warn', 'Could not determine Monster/CareerBuilder job URL');
    return null;
  }

  if (isLevelsFyi()) {
    const jobId = new URLSearchParams(window.location.search).get('jobId');
    if (jobId && isLevelsFyiJobPage()) {
      return `${window.location.origin}/jobs?jobId=${encodeURIComponent(jobId)}`;
    }
    debugLog('warn', 'Could not determine Levels.fyi job URL');
    return null;
  }

  if (isRippling()) {
    if (isRipplingDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Rippling job URL');
    return null;
  }

  if (isWorkableCareers()) {
    if (isWorkableCareersDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine Workable job URL');
    return null;
  }

  if (isWorkableJobSearch()) {
    if (window.location.pathname.startsWith('/view/')) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    // /view/<id> redirects to the posting's full /view/<id>/<slug> URL.
    const jobId = new URLSearchParams(window.location.search).get('selectedJobId');
    if (jobId && isWorkableJobSearchJobPage()) {
      return `${window.location.origin}/view/${encodeURIComponent(jobId)}`;
    }
    debugLog('warn', 'Could not determine Workable job URL');
    return null;
  }

  if (isJobot()) {
    if (isJobotDedicatedPage()) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    const link = findJobotPosting()?.root.querySelector('a[data-info="open-details-page"]');
    if (link) return link.href;
    debugLog('warn', 'Could not determine Jobot job URL');
    return null;
  }

  if (isApplyToJob()) {
    if (findApplyToJobPosting()) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    debugLog('warn', 'Could not determine ApplyToJob job URL');
    return null;
  }

  if (isZohoRecruit()) {
    if (findZohoRecruitPosting()) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    debugLog('warn', 'Could not determine Zoho Recruit job URL');
    return null;
  }

  if (isGem()) {
    if (findGemPosting()) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    debugLog('warn', 'Could not determine Gem job URL');
    return null;
  }

  if (isADP()) {
    if (findADPPosting()) {
      // Keep only the parameters the career center reads: the company (cid,
      // ccId), the posting (jobId), and the language.
      const current = new URLSearchParams(window.location.search);
      const kept = new URLSearchParams();
      for (const name of ['cid', 'ccId', 'jobId', 'lang']) {
        if (current.has(name)) kept.set(name, current.get(name));
      }
      return `${window.location.origin}${window.location.pathname}?${kept}`;
    }
    debugLog('warn', 'Could not determine ADP job URL');
    return null;
  }

  if (isZipRecruiter()) {
    // Both layouts encode the selected job in the current URL: the dedicated
    // page IS the job URL, and the search panel reflects the selected job
    // via the `lk` query param, so the page URL deep-links back to it.
    if (isZipRecruiterJobPage()) return window.location.href;
    debugLog('warn', 'Could not determine ZipRecruiter job URL');
    return null;
  }

  if (isWeWorkRemotely()) {
    if (isWeWorkRemotelyDedicatedPage()) return window.location.href;
    debugLog('warn', 'Could not determine We Work Remotely job URL');
    return null;
  }

  // LinkedIn selectors
  const selectors = [
    '.job-details-jobs-unified-top-card__job-title h1 a[href*="/jobs/view/"]',
    '.jobs-unified-top-card__job-title h1 a[href*="/jobs/view/"]',
    '.job-details-jobs-unified-top-card__job-title a[href*="/jobs/view/"]',
    '.jobs-unified-top-card__job-title a[href*="/jobs/view/"]',
    'a[data-tracking-control-name="public_jobs_topcard-title"]',
  ];
  for (const selector of selectors) {
    const link = document.querySelector(selector);
    if (link?.href) return link.href;
  }
  const fallback = document.querySelector('a[href*="/jobs/view/"]');
  return fallback?.href || null;
}

window.JDGrab.findJobTitleUrl = findJobTitleUrl;
window.JDGrab.isJobPage = isJobPage;

function openJobTitleLink() {
  try {
    const url = findJobTitleUrl();
    if (!url) {
      debugLog('warn', 'Could not find job title URL');
      return;
    }
    debugLog('log', 'Requesting background to open title link', url);
    chrome.runtime.sendMessage({ action: 'openWindow', url, target: currentOpenTarget });
  } catch (error) {
    debugLog('error', 'Error opening job title link', error);
  }
}

function selectWellfoundDescription() {
  try {
    // Type 2 (dedicated page): [data-test="JobDetail"] [class*="styles_description__"]
    // Type 1 (search panel): #job-description
    const el = document.querySelector('[data-test="JobDetail"] [class*="styles_description__"]')
      || document.querySelector('#job-description');

    if (!el) {
      debugLog('warn', 'Could not find Wellfound job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Wellfound description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Wellfound description', error);
  }
}

function selectGlassdoorDescription() {
  try {
    const el = document.querySelector('[class*="JobDetails_jobDescription"]');
    if (!el) {
      debugLog('warn', 'Could not find Glassdoor job description element');
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Glassdoor description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Glassdoor description', error);
  }
}

// Indeed runs two different frontends behind /viewjob: the classic
// server-rendered page (#jobDescriptionText) and a newer React-Native-Web
// rewrite that drops that id entirely and renders the description into an
// unlabeled .react-native-html-content.simple-job-description-html div. Try
// the classic id first, fall back to the RN-web class.
function getIndeedDescriptionElement() {
  return document.querySelector('#jobDescriptionText') ||
    document.querySelector('.react-native-html-content.simple-job-description-html');
}

function getIndeedHeadingElement() {
  return document.querySelector('#jobDescriptionTitleHeading') ||
    document.querySelector('[data-testid="vj-job-description-heading"]');
}

// Indeed's search-panel job details swap in via async fetch: #jobDescriptionText
// can exist in the DOM (as an empty skeleton, or mid-replacement between two
// job cards) before its text content actually lands. Selecting at that instant
// yields a non-empty Range with zero text. Poll for populated content before
// selecting rather than firing on first sight of the element.
function selectIndeedDescription(attempt = 0) {
  const maxAttempts = 10;
  const retryDelayMs = 200;

  try {
    const el = getIndeedDescriptionElement();

    if (!el || !el.textContent.trim()) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectIndeedDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Could not find populated Indeed job description element (#jobDescriptionText or .simple-job-description-html)');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    // 'auto' (not 'smooth') so the scroll completes immediately rather than
    // animating — a smooth scroll leaves an async window during which the
    // highlighted selection is easy to miss mid-motion (same reasoning as
    // ZipRecruiter's scrollIntoView below).
    const heading = getIndeedHeadingElement();
    if (heading) {
      heading.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }

    debugLog('log', 'Indeed description selected successfully');
    guardIndeedSelection(el);
  } catch (error) {
    debugLog('error', 'Error selecting Indeed description', error);
  }
}

// Indeed's panel keeps mutating after #jobDescriptionText populates (lazy
// "mosaic" widgets — benefits, related-jobs, profile-insights — hydrate in
// just after the description text lands). One of those later re-renders can
// clear window.getSelection(), or reset the panel's scroll position right
// after our own scrollIntoView ran, even though the description's own DOM
// nodes are untouched — so a select right as the panel finishes loading can
// silently lose its highlight, or leave the (still-correct) selection
// scrolled out of view. Poll and repair both, same approach as
// ZipRecruiter's guardZipRecruiterSelection.
let indeedSelectionGuardInterval = null;
function guardIndeedSelection(el, timeoutMs = 4000, intervalMs = 150) {
  if (indeedSelectionGuardInterval) {
    clearInterval(indeedSelectionGuardInterval);
    indeedSelectionGuardInterval = null;
  }

  const deadline = Date.now() + timeoutMs;

  function check() {
    if (Date.now() > deadline) {
      clearInterval(indeedSelectionGuardInterval);
      indeedSelectionGuardInterval = null;
      return;
    }

    if (!el.isConnected) {
      const freshEl = getIndeedDescriptionElement();
      if (!freshEl || !freshEl.textContent.trim()) return;
      el = freshEl;
    }

    const rect = el.getBoundingClientRect();
    const offScreen = rect.bottom <= 0 || rect.top >= window.innerHeight;
    if (offScreen) {
      const heading = getIndeedHeadingElement();
      (heading || el).scrollIntoView({ behavior: 'auto', block: 'start' });
      debugLog('log', 'Re-scrolled Indeed description into view after it was reset');
    }

    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return;

    const activeElement = document.activeElement;
    if (activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.isContentEditable
    )) return;

    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
    debugLog('log', 'Restored Indeed description selection after it was cleared');
  }

  check();
  indeedSelectionGuardInterval = setInterval(check, intervalMs);
}

// Current (late-2026) layout: one column of sibling <section>s under the job
// header: header, skills, "You'll be part of" (company blurb), "You'll be
// working on", "We're looking for", then an "Explore the company" link
// section. Headings are localized, so match on structure: select from the
// header through the last section that has an <h2>. The company blurb sits
// between the header and the description, so it lands in the selection too.
function findWelcomeToTheJungleColumnRange() {
  const header = document.querySelector('[data-testid="job-header"]');
  if (!header || !header.parentElement) return null;
  const sections = [...header.parentElement.children]
    .filter(c => c.tagName === 'SECTION' && c.querySelector('h2'));
  if (sections.length === 0) return null;
  return { startEl: header, endEl: sections[sections.length - 1] };
}

function selectWelcomeToTheJungleDescription() {
  try {
    const column = findWelcomeToTheJungleColumnRange();
    if (column) {
      const range = document.createRange();
      range.setStartBefore(column.startEl);
      range.setEndAfter(column.endEl);
      window.focus();
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      column.startEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      debugLog('log', 'Welcome to the Jungle description selected successfully');
      return;
    }

    // Previous layout: "The position" section holds the job description +
    // preferred experience. Fall back to the description block alone, then to
    // the legacy app.welcometothejungle.com job card.
    const el = document.querySelector('#the-position-section') ||
               document.querySelector('[data-testid="job-section-description"]') ||
               document.querySelector('[data-testid="job-card-v2"]');

    if (!el) {
      debugLog('warn', 'Could not find Welcome to the Jungle job description element');
      return;
    }

    // Start at the job header (company, title, contract/location/salary
    // summary, skills) when present. Apply/Save/Share buttons and the FAQ sit
    // between it and "The position" in the DOM, so their labels ride along.
    const header = document.querySelector('[data-testid="job-metadata-block"]');
    const startEl = header || el;

    const range = document.createRange();
    range.setStartBefore(startEl);
    range.setEndAfter(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    startEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Welcome to the Jungle description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Welcome to the Jungle description', error);
  }
}

function selectGreenhouseDescription() {
  try {
    const el = document.querySelector('.job__description.body')
      || document.querySelector('#content');

    if (!el) {
      debugLog('warn', 'Could not find Greenhouse job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Greenhouse description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Greenhouse description', error);
  }
}

function selectGreenhouseMyDescription() {
  try {
    const el = document.querySelector('.application-description.body');

    if (!el) {
      debugLog('warn', 'Could not find my.greenhouse.io job description element (modal not open?)');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'my.greenhouse.io description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting my.greenhouse.io description', error);
  }
}

function selectLeverDescription() {
  try {
    const el = document.querySelector('div[data-qa="job-description"]')?.closest('.section-wrapper.page-full-width')
      || document.querySelector('div.section-wrapper.page-full-width:not(.accent-section)');

    if (!el) {
      debugLog('warn', 'Could not find Lever job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Lever description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Lever description', error);
  }
}

function selectAshbyDescription() {
  try {
    const overview = document.querySelector('#overview');
    const el = overview?.querySelector('[class*="_descriptionText_"]') || overview;

    if (!el) {
      debugLog('warn', 'Could not find Ashby job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Ashby description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Ashby description', error);
  }
}

function selectBuiltInMatchDescription(matchItem) {
  const body = matchItem.querySelector(`#match-body-${matchItem.id}`);
  if (!body) {
    debugLog('warn', 'Could not find Built In job match description element');
    return;
  }

  // The card is clipped to a preview until "Read Full Description" is clicked.
  const showMore = body.parentElement.querySelector('.show-more-button');
  if (showMore && !showMore.classList.contains('d-none')) showMore.click();

  const range = document.createRange();
  range.selectNodeContents(body);
  window.focus();
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  body.scrollIntoView({ behavior: 'smooth', block: 'start' });
  debugLog('log', 'Built In job match description selected successfully');
}

function selectBuiltInDescription() {
  try {
    const matchItem = getBuiltInActiveMatchItem();
    if (matchItem) {
      selectBuiltInMatchDescription(matchItem);
      return;
    }

    const descWrapper = document.querySelector('.job-post-item .html-parsed-content')?.parentElement;

    if (!descWrapper) {
      debugLog('warn', 'Could not find Built In job description element');
      return;
    }

    // The "Skills Required" list is a separate sibling section right after the
    // description; include it if present, but stop before "What the Team is
    // Saying" / compensation / company sections that follow it.
    let endEl = descWrapper;
    const next = descWrapper.nextElementSibling;
    const nextHeading = next?.querySelector('h1, h2, h3, h4, h5');
    if (nextHeading?.textContent.trim() === 'Skills Required') {
      endEl = next;
    }

    const range = document.createRange();
    range.setStartBefore(descWrapper);
    range.setEndAfter(endEl);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    descWrapper.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'Built In description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Built In description', error);
  }
}

function findHandshakeSection(container, headingText) {
  // Each section is <div><div><h3>Heading</h3></div>...content...</div>; the
  // section root is the h3's grandparent.
  const heading = Array.from(container.querySelectorAll('h3'))
    .find(h => h.textContent.trim() === headingText);
  return heading?.parentElement?.parentElement || null;
}

function selectHandshakeDescription(attempt = 0) {
  const maxAttempts = 15;
  const retryDelayMs = 200;

  try {
    const container = getHandshakeDetailsContainer();
    const title = container?.querySelector('h1');

    if (!container || !title) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectHandshakeDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Could not find Handshake job details container');
      return;
    }

    // The job description is truncated in the DOM behind a "More" button; the
    // full text only exists after it is clicked. Click it, then poll until the
    // button flips to "Show less" (the site expands in place).
    const showMore = container.querySelector('button[aria-label^="Show more"]');
    if (showMore) {
      if (attempt === 0) {
        debugLog('log', 'Expanding truncated Handshake description');
        showMore.click();
      }
      if (attempt < maxAttempts) {
        setTimeout(() => selectHandshakeDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Handshake description did not expand; selecting what is visible');
    }

    // Title + "At a glance" + Job description + What they're looking for +
    // What this job offers. Stop before "About the employer" / "Similar Jobs".
    const endEl = findHandshakeSection(container, 'What this job offers') ||
                  findHandshakeSection(container, "What they're looking for") ||
                  findHandshakeSection(container, 'Job description') ||
                  container;

    const range = document.createRange();
    range.setStartBefore(title);
    range.setEndAfter(endEl);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    title.scrollIntoView({ behavior: 'auto', block: 'start' });
    debugLog('log', 'Handshake description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Handshake description', error);
  }
}

function selectRemoteRocketshipDescription(attempt = 0) {
  const maxAttempts = 15;
  const retryDelayMs = 200;

  try {
    const title = document.querySelector('h1');
    const description = findRemoteRocketshipSection('Description');

    if (!title || !description) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectRemoteRocketshipDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Could not find Remote Rocketship job description');
      return;
    }

    // Start at the company name in the left banner, which precedes the title
    // in the DOM. On narrow viewports the banner is hidden (a duplicate renders
    // inside the job card instead, already within the range), so start at the
    // title.
    const company = Array.from(document.querySelectorAll('h2'))
      .find(h => h.querySelector('a[href*="/company/"]') &&
                 h.getClientRects().length > 0 &&
                 (h.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING));
    const startEl = company || title;

    // Each section is <h3>label</h3><p>text</p>. End after the last section's
    // text, before the trailing "Apply Now" button and "Similar Jobs".
    const lastHeading = findRemoteRocketshipSection('Benefits') ||
                        findRemoteRocketshipSection('Requirements') ||
                        description;
    const endEl = lastHeading.nextElementSibling || lastHeading;

    const range = document.createRange();
    range.setStartBefore(startEl);
    range.setEndAfter(endEl);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    startEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    debugLog('log', 'Remote Rocketship description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Remote Rocketship description', error);
  }
}

function selectWorkdayDescription(attempt = 0) {
  const maxAttempts = 15;
  const retryDelayMs = 200;

  try {
    const container = getWorkdayJobContainer();
    const title = container.querySelector('[data-automation-id="jobPostingHeader"]');
    const description = container.querySelector('[data-automation-id="jobPostingDescription"]');

    // The SPA renders the description container before its text arrives.
    if (!title || !description?.textContent.trim()) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectWorkdayDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Could not find Workday job description');
      return;
    }

    // Title, then the Apply button and the details list (location, time type,
    // requisition id), then the description. The sidebar after it is
    // company boilerplate, so the range ends at the description.
    const range = document.createRange();
    range.setStartBefore(title);
    range.setEndAfter(description);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    title.scrollIntoView({ behavior: 'auto', block: 'start' });
    debugLog('log', 'Workday description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting Workday description', error);
  }
}

function selectBambooHRDescription(attempt = 0) {
  const maxAttempts = 15;
  const retryDelayMs = 200;

  try {
    // The page is client-rendered; the description arrives after the shell.
    const posting = findBambooHRPosting();
    if (!posting?.description.textContent.trim()) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectBambooHRDescription(attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', 'Could not find BambooHR job description');
      return;
    }

    // Title, the department/location line, then the description. The
    // sidebar (Apply button, job details) comes after this section in the
    // DOM, so the range stops at the end of the section.
    const range = document.createRange();
    range.setStartBefore(posting.title);
    range.setEndAfter(posting.description);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    posting.title.scrollIntoView({ behavior: 'auto', block: 'start' });
    debugLog('log', 'BambooHR description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting BambooHR description', error);
  }
}

// Selects from the start of `start` through the end of `end` and scrolls
// `start` into view.
function applyJobSelection(start, end) {
  const range = document.createRange();
  range.setStartBefore(start);
  range.setEndAfter(end);
  window.focus();
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  start.scrollIntoView({ behavior: 'auto', block: 'start' });
}

// Calls `find` until it returns { start, end }, then selects that span.
// These sites render the description client-side after the page shell, so
// the first attempt can come too early.
function selectWhenReady(siteName, find, attempt = 0) {
  const maxAttempts = 15;
  const retryDelayMs = 200;

  try {
    const found = find();
    if (!found) {
      if (attempt < maxAttempts) {
        setTimeout(() => selectWhenReady(siteName, find, attempt + 1), retryDelayMs);
        return;
      }
      debugLog('warn', `Could not find ${siteName} job description`);
      return;
    }
    applyJobSelection(found.start, found.end);
    debugLog('log', `${siteName} description selected successfully`);
  } catch (error) {
    debugLog('error', `Error selecting ${siteName} description`, error);
  }
}

// Title, requisition number, location, Apply/Share, posted date, then the
// description. The "Job Details" list and QR code after it are not selected.
function selectDayforceDescription() {
  selectWhenReady('Dayforce', () => {
    const posting = findDayforcePosting();
    if (!posting?.description.textContent.trim()) return null;
    return { start: posting.title, end: posting.description };
  });
}

// Title, Share/Apply, the posting details sidebar (date, locations,
// requisition number), then the description.
function selectUKGDescription() {
  selectWhenReady('UKG', () => {
    const title = document.querySelector('[data-automation="opportunity-title"]');
    const description = document.querySelector('[data-automation="job-description"]');
    if (!title || !description?.textContent.trim()) return null;
    return { start: title.closest('h1') || title, end: description };
  });
}

// Each tenant configures which text sections appear (description,
// responsibilities, qualifications, "About Us"). Every one is a heading
// followed by its content block. The media slider and similar-jobs list
// after them have no heading, so the range ends at the last headed section.
function selectOracleRecruitingDescription() {
  selectWhenReady('Oracle Recruiting', () => {
    const title = document.querySelector('h1.job-details__title');
    if (!title) return null;
    const container = title.closest('.job-details') || document;
    const sections = [...container.querySelectorAll(
      '.job-details__description-header + .job-details__description-content'
    )].filter(section => section.textContent.trim());
    if (sections.length === 0) return null;
    return { start: title, end: sections[sections.length - 1] };
  });
}

// From the title line through the posting's detail fields (description,
// qualifications, location, schedule, and so on), all in one section.
function selectTaleoDescription() {
  selectWhenReady('Taleo', () => {
    const posting = findTaleoPosting();
    if (!posting) return null;
    return { start: posting.title, end: posting.section };
  });
}

// Title, location, tags, then the description. On the dedicated page the
// description is clamped behind "Show more", so expand it first.
function selectMonsterPlatformDescription() {
  selectWhenReady('Monster/CareerBuilder', () => {
    const view = getMonsterPlatformJobView();
    const title = view?.querySelector('[data-testid="jobTitle"]');
    const inner = view?.querySelector('[data-testid="svx-description-container-inner"]');
    if (!title || !inner?.textContent.trim()) return null;
    const toggle = inner.querySelector('[data-testid="description-show-more-toggle"]');
    if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
    // The clamp wrapper holds just the text, leaving out the toggle button.
    const end = inner.querySelector('[data-testid="description-clamp-wrapper"]') || inner;
    return { start: title, end };
  });
}

// Title, the company/date/location line, then the description. The
// description is collapsed behind "Show More", so expand it first. The
// "Company Details" section after it is not selected.
function selectLevelsFyiDescription() {
  selectWhenReady('Levels.fyi', () => {
    const pane = getLevelsFyiJobDetail();
    const title = pane?.querySelector('h1[class*="_jobTitle"]');
    const about = pane?.querySelector('[class*="_aboutContainer"]');
    const description = about?.querySelector('[class*="_markdownText"]');
    if (!title || !description?.textContent.trim()) return null;
    about.querySelector('button[class*="_showMoreOrLess"][data-state="closed"]')?.click();
    return { start: title, end: description };
  });
}

// Title, then the description. The department, location, and Apply button
// after it are not selected.
function selectRipplingDescription() {
  selectWhenReady('Rippling', () => {
    const posting = findRipplingPosting();
    if (!posting?.description.textContent.trim()) return null;
    return { start: posting.title, end: posting.description };
  });
}

// Title, the workplace/department/location line, the Overview and
// Application tab names, the Share button, then the description,
// requirements, and benefits sections. The Apply button is not selected.
function selectWorkableCareersDescription() {
  selectWhenReady('Workable', () => {
    const title = document.querySelector('h1[data-ui="job-title"]');
    const sections = findWorkableCareersSections();
    if (!title || sections.length === 0) return null;
    return { start: title, end: sections[sections.length - 1] };
  });
}

// Title, company, workplace/location/department line, posted date, the
// Share and Apply buttons, then the description, requirements, and benefits
// sections. "More about <company>" and the sticky Apply button are not
// selected.
function selectWorkableJobSearchDescription() {
  selectWhenReady('Workable', () => {
    const title = document.querySelector('[data-ui="overview-title"]');
    const sections = [...document.querySelectorAll(
      '[data-ui^="job-breakdown-"][data-ui$="-parsed-html"]'
    )].filter(section => section.textContent.trim());
    if (!title || sections.length === 0) return null;
    return { start: title, end: sections[sections.length - 1] };
  });
}

// Title, salary/location line, headline, recruiter name, and the Easy Apply
// button when it's above the description, then the description sections. The
// legal notice and similar jobs after them are not selected.
function selectJobotDescription() {
  selectWhenReady('Jobot', () => {
    const posting = findJobotPosting();
    if (!posting) return null;
    return { start: posting.title, end: posting.sections[posting.sections.length - 1] };
  });
}

// Title, location/type/experience line, and the Share button, then the
// description. The application form beside it is not selected.
function selectApplyToJobDescription() {
  selectWhenReady('ApplyToJob', () => {
    const posting = findApplyToJobPosting();
    if (!posting) return null;
    return { start: posting.title, end: posting.description };
  });
}

// Company and job type, title, location and posted date, the header buttons,
// the "Job Information" sidebar, then the description. The "Back to Job List"
// footer after it is not selected.
function selectZohoRecruitDescription() {
  selectWhenReady('Zoho Recruit', () => {
    const posting = findZohoRecruitPosting();
    if (!posting) return null;
    return { start: posting.start, end: posting.description };
  });
}

// Title, the location/department/workplace/type row, then the description
// sections. The application form and requisition ID after them are not
// selected.
function selectGemDescription() {
  selectWhenReady('Gem', () => {
    const posting = findGemPosting();
    if (!posting) return null;
    return { start: posting.title, end: posting.sections[posting.sections.length - 1] };
  });
}

// Title, location, posted date, requisition ID, Apply, the salary range when
// the posting has one, then the description. The share menu, the
// accommodation notice above the title, and the Back/Apply bar are not
// selected.
function selectADPDescription() {
  selectWhenReady('ADP', () => {
    const posting = findADPPosting();
    if (!posting) return null;
    return { start: posting.title, end: posting.description };
  });
}

function selectZipRecruiterDescription() {
  try {
    const heading = findZipRecruiterDescriptionHeading();
    const el = heading?.nextElementSibling;

    if (!el) {
      debugLog('warn', 'Could not find ZipRecruiter job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    // 'auto' (not 'smooth') so the scroll completes immediately rather than
    // animating — a smooth scroll leaves an async window during which
    // ZipRecruiter's own scroll-linked re-renders (rating widget, or a
    // freshly hydrating page from the open-and-select flow) can clear the
    // selection before it settles.
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    debugLog('log', 'ZipRecruiter description selected successfully');
    guardZipRecruiterSelection(el);
  } catch (error) {
    debugLog('error', 'Error selecting ZipRecruiter description', error);
  }
}

// ZipRecruiter's company-rating widget (Breakroom quiz progress bar, hover
// tooltips) sits directly above the job description and re-renders on
// scroll. That re-render clears the browser's Selection object even though
// the description's DOM nodes are untouched — so scrolling up through the
// rating section drops the selection. Separately, a freshly opened tab
// (open-and-select flow) may still be hydrating, which can swap out the
// description element entirely rather than just clearing the selection.
// Watch for both cases (an emptied selection, user not actively typing
// elsewhere) and silently restore it, re-locating the element if the
// original node was replaced.
// Polls rather than listening for 'selectionchange': if the page clears the
// selection synchronously (e.g. during our own scrollIntoView call, before
// a freshly-attached listener could ever see it), an event-driven guard
// misses that first clearing entirely and never recovers. Polling checks
// immediately on setup and repeatedly afterward, so there's no such gap.
let zipRecruiterSelectionGuardInterval = null;
function guardZipRecruiterSelection(el, timeoutMs = 4000, intervalMs = 150) {
  if (zipRecruiterSelectionGuardInterval) {
    clearInterval(zipRecruiterSelectionGuardInterval);
    zipRecruiterSelectionGuardInterval = null;
  }

  const deadline = Date.now() + timeoutMs;

  function check() {
    if (Date.now() > deadline) {
      clearInterval(zipRecruiterSelectionGuardInterval);
      zipRecruiterSelectionGuardInterval = null;
      return;
    }

    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) return;

    if (!el.isConnected) {
      const heading = findZipRecruiterDescriptionHeading();
      const freshEl = heading?.nextElementSibling;
      if (!freshEl) return;
      el = freshEl;
    }

    const activeElement = document.activeElement;
    if (activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.isContentEditable
    )) return;

    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
    debugLog('log', 'Restored ZipRecruiter description selection after scroll cleared it');
  }

  check();
  zipRecruiterSelectionGuardInterval = setInterval(check, intervalMs);
}

function selectWeWorkRemotelyDescription() {
  try {
    const el = document.querySelector('.lis-container__job__content__description');

    if (!el) {
      debugLog('warn', 'Could not find We Work Remotely job description element');
      return;
    }

    const range = document.createRange();
    range.selectNodeContents(el);
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    debugLog('log', 'We Work Remotely description selected successfully');
  } catch (error) {
    debugLog('error', 'Error selecting We Work Remotely description', error);
  }
}

function selectAboutTheJobSection() {
  try {
    if (isZipRecruiter()) {
      selectZipRecruiterDescription();
      return;
    }

    if (isWeWorkRemotely()) {
      selectWeWorkRemotelyDescription();
      return;
    }

    if (isAshby()) {
      selectAshbyDescription();
      return;
    }

    if (isWelcomeToTheJungle()) {
      selectWelcomeToTheJungleDescription();
      return;
    }

    if (isGreenhouseMy()) {
      selectGreenhouseMyDescription();
      return;
    }

    if (isGreenhouse()) {
      selectGreenhouseDescription();
      return;
    }

    if (isLever()) {
      selectLeverDescription();
      return;
    }

    if (isBuiltIn()) {
      selectBuiltInDescription();
      return;
    }

    if (isHandshake()) {
      selectHandshakeDescription();
      return;
    }

    if (isRemoteRocketship()) {
      selectRemoteRocketshipDescription();
      return;
    }

    if (isWorkday()) {
      selectWorkdayDescription();
      return;
    }

    if (isBambooHR()) {
      selectBambooHRDescription();
      return;
    }

    if (isDayforce()) {
      selectDayforceDescription();
      return;
    }

    if (isUKG()) {
      selectUKGDescription();
      return;
    }

    if (isOracleRecruiting()) {
      selectOracleRecruitingDescription();
      return;
    }

    if (isTaleo()) {
      selectTaleoDescription();
      return;
    }

    if (isMonsterPlatform()) {
      selectMonsterPlatformDescription();
      return;
    }

    if (isLevelsFyi()) {
      selectLevelsFyiDescription();
      return;
    }

    if (isRippling()) {
      selectRipplingDescription();
      return;
    }

    if (isWorkableCareers()) {
      selectWorkableCareersDescription();
      return;
    }

    if (isWorkableJobSearch()) {
      selectWorkableJobSearchDescription();
      return;
    }

    if (isJobot()) {
      selectJobotDescription();
      return;
    }

    if (isApplyToJob()) {
      selectApplyToJobDescription();
      return;
    }

    if (isZohoRecruit()) {
      selectZohoRecruitDescription();
      return;
    }

    if (isGem()) {
      selectGemDescription();
      return;
    }

    if (isADP()) {
      selectADPDescription();
      return;
    }

    if (isWellfound()) {
      selectWellfoundDescription();
      return;
    }

    if (isIndeed()) {
      selectIndeedDescription();
      return;
    }

    if (isGlassdoor()) {
      selectGlassdoorDescription();
      return;
    }

    // Find the "About the job" h2 heading
    const headings = document.querySelectorAll('h2');
    let aboutJobHeading = null;

    for (const heading of headings) {
      if (heading.textContent.trim() === 'About the job') {
        aboutJobHeading = heading;
        break;
      }
    }

    // LinkedIn renders the job header (company, title, location, workplace
    // type, salary) and the description inside one screen container. Class
    // names there are obfuscated, so this attribute is the stable anchor.
    const jobContainer = aboutJobHeading?.closest('[data-sdui-screen]');

    // Find the expandable text box span (the actual content). Later sections
    // use the same test id, so take the first one after the heading.
    const textBoxSelector = 'span[data-testid="expandable-text-box"]';
    const contentSpan = jobContainer
      ? Array.from(jobContainer.querySelectorAll(textBoxSelector)).find(span =>
          aboutJobHeading.compareDocumentPosition(span) & Node.DOCUMENT_POSITION_FOLLOWING)
      : document.querySelector(textBoxSelector);

    // Try primary method: using heading and expandable text box
    if (aboutJobHeading && contentSpan) {
      // Look for the hr separator that marks the end of the section
      const hrSeparator = contentSpan.parentElement.querySelector('hr');

      // Create a range for the selection
      const range = document.createRange();

      // Start at the job header so one grab carries the company, title,
      // location and salary. Everything between the header and the
      // description comes along, since a selection is one continuous span.
      // Without the container, start at the description.
      if (jobContainer) {
        range.setStart(jobContainer, 0);
      } else {
        range.setStartBefore(contentSpan.firstChild || contentSpan);
      }

      // End at the hr separator if it exists, otherwise end of content span
      if (hrSeparator) {
        range.setEndBefore(hrSeparator);
      } else {
        range.setEndAfter(contentSpan.lastChild || contentSpan);
      }

      // Apply the selection (window must be focused for selection to stick)
      window.focus();
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      // With only the description selected, bring it into view. With the
      // header selected, leave the page where the user has it.
      if (!jobContainer) {
        aboutJobHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      debugLog('log', 'Text selected successfully (primary method)');
      return;
    }

    // Fallback method: look for jobs-description content divs
    debugLog('log', 'Trying fallback method...');

    const descriptionDiv = document.querySelector('div.jobs-description__content, div.jobs-description-content');

    if (!descriptionDiv) {
      debugLog('warn', 'Could not find job description content with either method');
      return;
    }

    // Create a range for the entire description div
    const range = document.createRange();
    range.selectNodeContents(descriptionDiv);

    // Apply the selection (window must be focused for selection to stick)
    window.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    // Scroll to the selected content
    descriptionDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });

    debugLog('log', 'Text selected successfully (fallback method)');

  } catch (error) {
    debugLog('error', 'Error selecting text', error);
  }
}

