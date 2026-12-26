# press1forai.com: deploy, check, roll back

The site is a Next.js app on Hostinger (Node.js), and `main` is the live
source. The README says Hostinger pulls `main` on every push; the site
manager's notes say deploys are started by hand. **Confirm which one is true
before merging anything:** if Hostinger pulls on push, merging to `main` is
the deploy.

## Before each deploy (or merge to `main`)
1. `npm ci && npm run build`, then `npm start` and `npm run test:smoke`
   (all checks must pass).
2. Note the commit that is live right now (Hostinger's deployment history, or
   `git log -1 main`). That commit is the rollback target.

## After each deploy (5 minutes)
- `node scripts/smoke-test.mjs https://press1forai.com/ --no-form`
  (follows every call-to-action link, checks sound is off, the skip link,
  focus rings and small-phone fit; never sends the form).
- `curl -sI https://press1forai.com/robots.txt` and `/sitemap.xml`: 200.
- Open the site on a phone and press one app card.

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

## Weekly
- Run the after-deploy smoke test against the live site; on any FAIL, alert
  the site manager.
- Run it from the machine that will run it every week, once, before relying
  on it: Hostinger already answers Lighthouse's headless Chrome with 403, so
  check the runner gets 200. If it is blocked, ask Hostinger to allow that
  machine's address, or run the check from another network.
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
