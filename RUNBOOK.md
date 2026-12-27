# press1forai.com: deploy, check, roll back

The site is a Next.js app on Hostinger (Node.js), and `main` is the live
source. The README says Hostinger pulls `main` on every push; the site
manager's notes say deploys are started by hand. **Confirm which one is true
before merging anything:** if Hostinger pulls on push, merging to `main` is
the deploy.

## Before each deploy (or merge to `main`)
1. CI on the pull request is green (build on Node 20 and 22, `npm audit`,
   `tsc`, smoke test in Chromium and Firefox). Locally the same:
   `npm ci && npm run build`, then `npm start` and `npm run test:smoke`.
2. Note the commit that is live right now (Hostinger's deployment history, or
   `git log -1 main`). That commit is the rollback target.

## After each deploy (5 minutes)
- `node scripts/smoke-test.mjs https://press1forai.com/ --no-form`
  (follows every call-to-action link, checks sound is off, the skip link,
  focus rings and small-phone fit; never sends the form).
- `curl -sI https://press1forai.com/robots.txt` and `/sitemap.xml`: 200.
- Open the site on a phone and press one app card.

## Order for PR #18 and PR #20
#18 (form labels, marquee pause) is merged first, then #20. #18 alone does
not stop the hero shapes (only #20 does), so both must go live in **one
deploy**: if deploys are by hand, merge both, then deploy once; if Hostinger
publishes every push to `main`, merge #20 straight after #18, in the same
sitting, and run the after-deploy checks once both are live. Either way the
live site is never worse than today (the shapes move on it now).

## After the first deploy with the new CSP
The Content-Security-Policy is now set per request with a nonce
(`middleware.ts`). On the live site, open the home page and the browser
console: no "Content Security Policy" errors, the sound button and the app
links work, and `curl -sI https://press1forai.com/` shows `script-src` with
`'nonce-` and without `'unsafe-inline'`. If the page is broken by the CSP,
revert the one commit whose message starts "GATED: nonce-based CSP" (that
also brings back the old fixed CSP) and deploy again.

**Known gap: no CSP violation reports.** The policy has no `report-to`
endpoint, so a violation a real visitor hits (another browser, a browser
extension, a Next.js upgrade that changes its scripts) is not seen
anywhere. CI and the weekly live run catch it only in Chromium and Firefox.
Collecting reports needs a reporting service account (site manager and
owner decision); until then, after each Next.js upgrade, open the live
site's console once in Safari too.

**www.press1forai.com** still answers with the same page (the canonical tag
points search engines to the bare domain). A permanent redirect from www to
the bare domain is cached by browsers and search engines, so it is the
owner's call (are there printed or emailed links to www?) and is set at the
host, not in this code.

## Roll back
- Fastest: in Hostinger's Node.js dashboard, redeploy the previous
  deployment/commit, if the dashboard offers it.
- Otherwise: open a pull request that reverts the bad merge on `main`
  (`git revert -m 1 <merge commit>`), merge it, and deploy as usual.
- Then run the after-deploy checks above. Rehearse one rollback after the next
  deploy and write the date here: [date of rehearsal].

## Daily
- `curl -s -o page.html -w '%{http_code}' https://press1forai.com/` must
  print 200, and `page.html` must contain `Press 1 for AI` and
  `We make small AI apps`. Anything else (403, a bot-check or "challenge"
  page, an error page) is an alert. A check for 200 and an `<h1>` alone is
  not enough: a host's bot-check page can pass it.

## Weekly click-through (CI, from the day this is on `main`)
- `.github/workflows/ci.yml` runs the smoke test against the live site every
  Monday at 14:00 UTC with `--no-form` (it never sends the form). A failed
  run is the alert. GitHub's docs (checked Dec 27, 2026): "Notifications for
  scheduled workflows are sent to the user who last modified the cron syntax
  in the workflow file." Confirm that person has Actions failure emails on,
  and write who it is here: [person who gets the alert].
- It would fail until #20 is deployed (today's live site fails 12 checks),
  so the schedule stays off until the repository variable `P1_LIVE_CHECKS`
  is set to `on` (Settings → Secrets and variables → Actions → Variables).
  Right after the deploy: run it once by hand (Actions tab, "Run workflow"),
  and when it is green set the variable. Write the date here: [date of first
  green live run and variable set].
- Hostinger answers Lighthouse's headless Chrome with 403. If the live job
  fails with a 403 from GitHub's runners, ask Hostinger to allow them, or run
  the same command from another machine.
- "In a public repository, scheduled workflows are automatically disabled
  when no repository activity has occurred in 60 days" (same page). Put a
  reminder on day 55 after the last commit to re-enable it if needed
  (Actions tab, the workflow, "Enable workflow"); the heartbeat below
  catches it too.
- **A red weekly run that nobody acts on for two weeks is an incident:**
  the site manager reports it to the owner with the failing check names.
- The form is only proven with Formspree intercepted. Until the weekly test
  message (one marked message through the real form, owner's yes needed,
  checked in the inbox) is running, "the form works" is not monitored.
- Count form messages for the week (Formspree dashboard or the inbox they go
  to). None for a month is worth a look.

## If a check itself stops running
A scheduled check that silently stops (the machine is off, Playwright broke,
the schedule was deleted) looks the same as "all fine". So:
- Each daily and weekly check, as its last step after it passes, pings an
  outside heartbeat monitor (a "dead-man's switch": it alerts when an expected
  ping does not arrive on time). Daily check: expect a ping every 24 h, with
  2 h grace. Weekly check: every 7 days, with 6 h grace.
- The heartbeat alert goes to a channel that does not depend on the machine
  that runs the checks.
- Runner: [machine that runs the checks]. Alert channel: [where alerts go].
  Heartbeat service: [service name].
- Prove it once: pause the daily check for a day and confirm the alert
  arrives. Write the date here: [date of test].

## Search engine access
On Dec 26, 2026, Hostinger's edge answered 403 to requests that used the
Bingbot and Applebot user agents (Googlebot, DuckDuckBot and normal browsers
got 200). That test came from one outside address, not from the crawlers'
own addresses, so the real crawlers may or may not be blocked. Check Bing
Webmaster Tools (URL inspection) after deploy, and ask Hostinger to allow
verified search crawlers if it is blocked. Re-test after any Hostinger
security setting change:
`curl -s -o /dev/null -w '%{http_code}\n' -A 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' https://press1forai.com/`

## Accessibility claim
Automated checks pass (axe 0 with #18 and #20, the smoke test's keyboard,
focus, reflow and target-size checks). **WCAG 2.2 AA is not claimed** until
a manual pass is written here: one iPhone Safari pass and one VoiceOver (or
NVDA) pass of the skip link, menu, app links, form (labels, error, thank-you
focus), sound button and 404. Also listen for the thank-you message being
spoken twice (it takes focus and is a status region); if it is, remove
`role="status"` from it in ContactForm.tsx and keep the focus. Date and
who: [date and name of the manual pass].

## Adding checks
The smoke test is kept small on purpose. A new check replaces an old one or
folds into it; it is not added on top. Each check exists to catch one real
failure (dead buttons, unproven claims coming back, a hidden focus ring, a
broken form, a broken CSP).
