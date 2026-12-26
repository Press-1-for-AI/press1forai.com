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

## Weekly
- Run the after-deploy smoke test against the live site; on any FAIL, alert
  the site manager.
- Count form messages for the week (Formspree dashboard or the inbox they go
  to). None for a month is worth a look.
