#!/usr/bin/env node
// Click-through smoke test for the home page. Catches dead buttons, a hidden
// focus ring, sideways scroll on small phones and a broken form.
//
//   npm i --no-save playwright && npx playwright install chromium
//   npm run build && npm start            # in another terminal (port 3000)
//   npm run test:smoke                    # or: node scripts/smoke-test.mjs URL [--no-form]
//
// The form check intercepts Formspree, so nothing is ever sent.
// Use --no-form against the live site if you only want the click-through.
// Exit code 0 = all pass, 1 = a check failed.
const url = process.argv.find((a) => /^https?:\/\//.test(a)) || "http://127.0.0.1:3000/";
const withForm = !process.argv.includes("--no-form");

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("Playwright is not installed: npm i --no-save playwright && npx playwright install chromium");
  process.exit(2);
}

let fails = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"} ${msg}`);
  if (!cond) fails++;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
let mp3 = 0;
page.on("request", (r) => r.url().endsWith(".mp3") && mp3++);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: "networkidle" });
const loadedAt = Date.now();

// 1. Every call to action is a real link to a section that exists, and
//    clicking it brings that section into view and moves focus into it.
const ctas = await page.$$eval("main a[href^='#']", (as) =>
  as.map((a) => ({ text: a.innerText.trim(), href: a.getAttribute("href") })),
);
// Required links, not exact counts, so new cards or copy changes don't break it.
const cards = await page.$$eval("#d2-apps h3", (hs) => hs.map((h) => h.innerText.trim()));
const askLinks = ctas.filter((c) => c.href === "#d2-call").map((c) => c.text);
ok(ctas.some((c) => c.href === "#d2-apps") && ctas.some((c) => c.href === "#d2-call"), "hero links to the apps and to the contact form");
ok(cards.length > 0 && cards.every((n) => askLinks.some((t) => t.includes(n))), `every app card (${cards.length}) has a link to the contact form`);
for (const [i, c] of ctas.entries()) {
  const exists = await page.$(c.href);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("main a[href^='#']").nth(i).click();
  // Smooth scrolling takes a moment: wait up to 4 s for the section to arrive.
  const landed = await page
    .waitForFunction((sel) => {
      const t = document.querySelector(sel);
      if (!t) return false;
      const r = t.getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0 && t.contains(document.activeElement);
    }, c.href, { timeout: 4000 })
    .then(() => true, () => false);
  ok(!!exists && landed, `"${c.text}" -> ${c.href} (in view, focus moved)`);
}

// 1a. Claims removed for lack of proof stay out of the page, including the
//     search and link-preview tags. OWNER: delete a line here when you restore
//     that claim with proof.
{
  const html = await page.content();
  const back = ["security layer", "dossier", "3 apps shipped", "100+ puzzles", "multiplayer mode", "real certs", "get on the list", "waitlist", "get paid"].filter((t) => html.toLowerCase().includes(t));
  ok(back.length === 0, `removed claims are not on the page or in its tags ${back.length ? JSON.stringify(back) : ""}`);
}

// 1b. The privacy page is linked from the footer and loads.
{
  const href = await page.getAttribute("footer a[href='/privacy']", "href").catch(() => null);
  const res = href ? await fetch(new URL(href, url)) : null;
  ok(!!res && res.status === 200, "footer links to /privacy and it loads");
}

// 1c. The hero counts match the badges on the app cards.
{
  const badges = await page.$$eval("#d2-apps span, #d2-apps div", (els) =>
    els.map((e) => e.textContent.trim()).filter((t) => /^● (LIVE|BETA|PRE-ALPHA)$/.test(t)));
  const n = (s) => badges.filter((b) => b === `● ${s}`).length;
  const want = `${n("LIVE")}·${n("BETA")}·${n("PRE-ALPHA")}`;
  const hero = await page.content();
  ok(badges.length > 0 && hero.includes(`>${want}<`), `hero count ${want} matches the card badges`);
}

// 1d. The privacy page never shows a [blank], and while the owner facts are
//     missing (noindex) it is also out of the sitemap.
{
  const p = await browser.newPage();
  const res = await p.goto(new URL("/privacy", url).href).catch(() => null);
  const text = res && res.ok() ? await p.innerText("main") : "";
  const blank = /[\[\]]/.test(text);
  const noindex = (await p.$$eval('meta[name="robots"]', (m) => m.map((e) => e.content).join())).includes("noindex");
  const map = await fetch(new URL("/sitemap.xml", url)).then((r) => r.text(), () => "");
  ok(!!text && !blank, `privacy page loads and shows no [blank] ${res ? res.status() : "(no response)"}`);
  ok(noindex !== map.includes("/privacy"),
    noindex ? "privacy page is noindex (owner facts missing) and out of the sitemap" : "privacy page is indexable and in the sitemap");
  await p.close();
}

// 1e. Hero shapes stop moving within 6 seconds (WCAG 2.2.2).
{
  await page.waitForTimeout(Math.max(0, 6000 - (Date.now() - loadedAt)));
  const moving = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.effect?.target?.classList?.contains("d2-shape") && a.playState === "running").length);
  const shapes = await page.$$eval(".d2-shape", (e) => e.length);
  ok(shapes > 0 && moving === 0, `hero shapes are still after 6 s (${shapes} shapes, ${moving} moving)`);
}

// 2. Sound starts off and the music file is not downloaded.
const soundLabel = await page.$eval("button[aria-label*='turn sound']", (b) => b.innerText).catch(() => "(sound button not found)");
ok(/sound off/i.test(soundLabel), "sound is off for a new visitor");
ok(mp3 === 0, `music file not fetched while muted (${mp3} requests)`);
ok(errors.length === 0, `no page errors (${errors.length})`);

// 3. Keyboard: skip link first, then a visible ring on every control.
await page.goto(url, { waitUntil: "networkidle" });
await page.keyboard.press("Tab");
ok(/skip to content/i.test(await page.evaluate(() => document.activeElement.innerText)), "first Tab = skip link");
let missing = [];
for (let i = 0; i < 40; i++) {
  await page.keyboard.press("Tab");
  const f = await page.evaluate(() => {
    const e = document.activeElement;
    if (!e || e === document.body) return null;
    const cs = getComputedStyle(e);
    return { name: (e.innerText || e.getAttribute("aria-label") || e.tagName).slice(0, 30), ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 };
  });
  if (f && !f.ring) missing.push(f.name);
}
ok(missing.length === 0, `focus ring on every tabbed control ${missing.length ? JSON.stringify(missing) : ""}`);

// 4. No sideways scroll at 320 px (small phones) or 640 px (200% zoom).
for (const w of [320, 640]) {
  await page.setViewportSize({ width: w, height: 640 });
  await page.goto(url, { waitUntil: "networkidle" });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  ok(sw <= w, `no sideways scroll at ${w}px (scrollWidth ${sw})`);
}

// 4b. Small phone, keyboard: no focused control hidden under the floating
//     sound button (WCAG 2.4.11), tap targets at least 24 px (WCAG 2.5.8),
//     and the jump targets have a name for screen readers.
{
  const p = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await p.goto(url, { waitUntil: "networkidle" });
  const hidden = [];
  for (let i = 0; i < 45; i++) {
    await p.keyboard.press("Tab");
    const f = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body || /turn sound/.test(e.getAttribute("aria-label") || "")) return null;
      // "Hidden" = every sample point of the visible part is under the sound
      // button (2.4.11 minimum: a focused control must not be entirely hidden).
      const r = e.getBoundingClientRect();
      const y = Math.min(r.top + r.height / 2, innerHeight - 1);
      if (y < 0) return null;
      const xs = [r.left + 4, r.left + r.width / 2, r.right - 4].filter((x) => x >= 0 && x < innerWidth);
      const under = xs.every((x) => { const t = document.elementFromPoint(x, y); return !!t && !e.contains(t) && t.closest("button[aria-label*='turn sound']") !== null; });
      return { name: (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 24), under };
    });
    if (f && f.under) hidden.push(f.name);
  }
  ok(hidden.length === 0, `320px: no focused control hidden under the sound button ${hidden.length ? JSON.stringify(hidden) : ""}`);
  const small = await p.evaluate(() => [...document.querySelectorAll("nav a, button, input, textarea, main a")]
    .filter((e) => { const r = e.getBoundingClientRect(); return e.tabIndex >= 0 && !e.closest("[aria-hidden=true]") && r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24) && !e.closest("p"); })
    .map((e) => (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 20)));
  ok(small.length === 0, `320px: controls at least 24x24 px ${small.length ? JSON.stringify(small) : ""}`);
  const names = await p.evaluate(() => ["#d2-apps", "#d2-call"].map((sel) => {
    const s = document.querySelector(sel), id = s && s.getAttribute("aria-labelledby");
    return !!(id && document.getElementById(id) && document.getElementById(id).innerText.trim());
  }));
  ok(names.every(Boolean), "jump targets are named by their headings (aria-labelledby)");
  await p.close();
}

// 5. Form: success and error messages, Formspree intercepted.
if (withForm) {
  for (const [status, expect] of [[200, /Got it/], [500, /Couldn't send/]]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    let hit = false;
    await p.route("https://formspree.io/**", (r) => {
      hit = true;
      r.fulfill({ status, contentType: "application/json", body: "{}" });
    });
    await p.goto(url, { waitUntil: "networkidle" });
    await p.click("#d2-call button:has-text('The Button Game')");
    await p.fill("#d2-call input[type=email]", "test@example.com");
    await p.click("#d2-call button[type=submit]");
    await p.waitForTimeout(800);
    const text = await p.$eval("#d2-call", (s) => s.innerText);
    ok(hit && expect.test(text), `form with a mocked ${status} shows ${expect}`);
    await p.close();
  }
}

await browser.close();
console.log(fails ? `${fails} FAILED` : "ALL PASS");
process.exit(fails ? 1 : 0);
