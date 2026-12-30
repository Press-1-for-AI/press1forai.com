#!/usr/bin/env node
// Click-through smoke test for the home page. Catches dead buttons, a hidden
// focus ring, sideways scroll on small phones and a broken form.
//
//   npm i --no-save playwright && npx playwright install chromium
//   npm run build && npm start            # in another terminal (port 3000)
//   npm run test:smoke                    # or: node scripts/smoke-test.mjs URL [--no-form] [--firefox | --webkit]
//
// The form check intercepts Formspree, so nothing is ever sent.
// Use --no-form against the live site if you only want the click-through.
// Exit code 0 = all pass, 1 = a check failed.
const url = process.argv.find((a) => /^https?:\/\//.test(a)) || "http://127.0.0.1:3000/";
const withForm = !process.argv.includes("--no-form");

const engine = process.argv.includes("--firefox") ? "firefox" : process.argv.includes("--webkit") ? "webkit" : "chromium";
let launcher;
try {
  launcher = (await import("playwright"))[engine];
} catch {
  console.error("Playwright is not installed: npm i --no-save playwright && npx playwright install chromium");
  process.exit(2);
}

let fails = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"} ${msg}`);
  if (!cond) fails++;
};

const browser = await launcher.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
let mp3 = 0;
page.on("request", (r) => r.url().endsWith(".mp3") && mp3++);
const errors = [];
// Page errors and CSP reports from every page the test opens count.
// One exception, off the live site only: the Cloudflare visit counter's report is refused by
// Cloudflare for any host but press1forai.com (WebKit logs that as a page error). On the live site it still counts.
const offLive = new URL(url).hostname !== "press1forai.com";
const counterRefused = (t) => offLive && /cloudflareinsights\.com\/cdn-cgi\/rum/.test(t) && /access control/i.test(t);
const watch = (pg) => {
  pg.on("pageerror", (e) => counterRefused(String(e)) || errors.push(String(e)));
  pg.on("console", (m) => /content.security.policy/i.test(m.text()) && errors.push(m.text()));
  return pg;
};
watch(page);
const first = await page.goto(url, { waitUntil: "networkidle" }).catch((e) => {
  console.log(`FAIL the page did not load: ${String(e).split("\n")[0]}`);
  return null;
});
if (!first || first.status() !== 200) {
  if (first) console.log(`FAIL the page answered ${first.status()}, not 200`);
  console.log("1 FAILED");
  await browser.close();
  process.exit(1);
}
const csp = (await first.allHeaders())["content-security-policy"] || "";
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
  // The same tags must be in the <head> of the first HTML (no JavaScript run),
  // for a real desktop Chrome user agent and for Googlebot's: Next.js streams
  // them into <body> for pages rendered per request unless next.config.ts sets
  // htmlLimitedBots. Read through the browser's HTML parser with JavaScript
  // off, so attribute order and quoting do not matter; each tag once, none in
  // <body>.
  const UAS = {
    chrome: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
    googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  };
  const notInHead = [];
  for (const [who, ua] of Object.entries(UAS)) {
    const ctx = await browser.newContext({ userAgent: ua, javaScriptEnabled: false });
    const raw = await ctx.newPage();
    await raw.goto(url).catch(() => null);
    notInHead.push(...(await raw.evaluate(() => ["title", "meta[name='description']", "link[rel='canonical']", "meta[property='og:title']"]
      .filter((t) => document.querySelectorAll(t).length !== 1 || document.querySelectorAll(`head ${t}`).length !== 1 ||
        (t === "title" && !document.title.trim()))).catch(() => ["(page did not load)"])).map((t) => `${who}: ${t}`));
    await ctx.close();
  }
  ok(back.length === 0 && notInHead.length === 0,
    `removed claims are not on the page or in its tags; the tags are in the first HTML's <head>, once ${back.length ? JSON.stringify(back) : ""}${notInHead.length ? ` (missing, repeated or outside <head>: ${notInHead.join(", ")})` : ""}`);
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

// 1d. The privacy page is published only when it is complete: either it is
//     linked from the footer, loads, shows no [blank] and is in the sitemap,
//     or (owner facts missing) it is not linked, answers 404 and is not in the
//     sitemap. Anything in between fails.
{
  const linked = !!(await page.$("footer a[href='/privacy']"));
  const p = watch(await browser.newPage());
  const res = await p.goto(new URL("/privacy", url).href).catch(() => null);
  const status = res ? res.status() : 0;
  const text = status === 200 ? await p.innerText("main") : "";
  const map = await fetch(new URL("/sitemap.xml", url)).then((r) => r.text(), () => "");
  const listed = map.includes("/privacy");
  // Unpublished, it must be the site's own "wrong number" page, marked noindex,
  // and already in the HTML the server sends (not only after JavaScript runs).
  // (Read with JavaScript off: Next's empty "__next_error__" shell fails.)
  let serverHtml = false;
  if (!linked) {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const raw = await ctx.newPage();
    await raw.goto(new URL("/privacy", url).href).catch(() => null);
    serverHtml = await raw.evaluate(() => /wrong number/i.test(document.querySelector("h1")?.textContent || "") &&
      !document.getElementById("__next_error__")).catch(() => false);
    await ctx.close();
  }
  const branded404 = status === 404 && /wrong number/i.test(await p.innerText("h1").catch(() => "")) && serverHtml &&
    !!(await p.$("main a[href='/']")) &&
    /noindex/i.test((await p.getAttribute("meta[name='robots']", "content").catch(() => "")) || "");
  ok(linked ? status === 200 && !!text && !/[\[\]]/.test(text) && listed : branded404 && !listed,
    linked ? `privacy page linked, loads with no [blank], in the sitemap (${status})`
      : `privacy page unpublished until complete: not linked, ${status} (want 404), the site's noindex "wrong number" page (${branded404}), ${listed ? "in" : "not in"} the sitemap`);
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
// The CSP refuses inline scripts without the per-request nonce (middleware.ts),
// and nothing on the page broke it.
// Proof, not just the header: the same page with an inline script injected
// (no nonce), served with its real headers, must not run that script.
const scriptSrc = (csp.split(";").find((d) => d.trim().startsWith("script-src")) || "").trim();
let probeRan = true;
{
  const p = await browser.newPage();
  const home = new URL(url).pathname;
  let probed = false;
  await p.route((u) => u.pathname === home, async (r) => {
    if (r.request().resourceType() !== "document") return r.continue();
    const res = await r.fetch();
    const html = (await res.text()).replace("</body>", "<script>window.__cspProbe=1</script></body>");
    // Proof only if the probe really went into the page, under the nonce CSP.
    probed = html.includes("window.__cspProbe=1") && /'nonce-/.test(res.headers()["content-security-policy"] || "");
    await r.fulfill({ response: res, body: html });
  });
  await p.goto(url, { waitUntil: "networkidle" });
  // Counts as blocked only if the probe was really served under the nonce CSP.
  probeRan = !probed || (await p.evaluate(() => window.__cspProbe === 1));
  await p.close();
}
const errorsAtCheck2 = errors.length;
ok(errors.length === 0 && /'nonce-[^']+'/.test(scriptSrc) && !scriptSrc.includes("'unsafe-inline'") && !probeRan,
  `no page errors or CSP reports (${errors.length}); script-src uses a nonce, no 'unsafe-inline'; an injected inline script is blocked (${probeRan ? "it RAN, or the probe was not injected under a nonce CSP" : "blocked"}) ${errors.length ? JSON.stringify(errors.slice(0, 2)) : ""}`);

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
{
  const p = watch(await browser.newPage());
  await p.goto(new URL("/smoke-test-missing-page", url).href, { waitUntil: "networkidle" });
  for (let i = 0; i < 6; i++) {
    await p.keyboard.press("Tab");
    const f = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      return { name: "404: " + (e.innerText || e.getAttribute("aria-label") || e.tagName).slice(0, 24), ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 };
    });
    if (f && !f.ring) missing.push(f.name);
  }
  await p.close();
}
ok(missing.length === 0, `focus ring on every tabbed control (home and 404 page) ${missing.length ? JSON.stringify(missing) : ""}`);

// 4. No sideways scroll at 320 px (small phones), 360 px or 640 px (200% zoom),
//    also with WCAG 1.4.12 text spacing; and all visible text has enough
//    contrast (WCAG 1.4.3: 4.5:1, 3:1 for large text) at 390 and 1280 px.
const SPACING = "*{line-height:1.5 !important;letter-spacing:0.12em !important;word-spacing:0.16em !important} p{margin-bottom:2em !important}";
for (const w of [320, 360, 640]) {
  await page.setViewportSize({ width: w, height: 640 });
  await page.goto(url, { waitUntil: "networkidle" });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  await page.addStyleTag({ content: SPACING });
  await page.waitForTimeout(300);
  const spaced = await page.evaluate(() => document.documentElement.scrollWidth);
  ok(sw <= w && spaced <= w, `no sideways scroll at ${w}px, also with text spacing (scrollWidth ${sw}, spaced ${spaced})`);
}
for (const w of [390, 1280]) {
  await page.setViewportSize({ width: w, height: 800 });
  await page.goto(url, { waitUntil: "networkidle" });
  const low = await page.evaluate(() => {
    const rgba = (s) => { const m = s.match(/[\d.]+/g) || []; return m.length < 3 ? null : [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1]; };
    const over = (top, bot) => [0, 1, 2].map((i) => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1);
    const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bad = [];
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest("[aria-hidden=true]") || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      // Screen-reader-only text (1 px box, clipped) is not visible: skip it.
      if (r.width <= 1 || r.height <= 1 || cs.visibility === "hidden") continue;
      // Backgrounds are blended up to the first solid one (white page if none);
      // an image, blend mode or opacity on the way cannot be measured: fails.
      const layers = []; let odd = false;
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.backgroundImage !== "none" || s.mixBlendMode !== "normal" || +s.opacity < 1) odd = true;
        const c = rgba(s.backgroundColor);
        if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
      }
      const name = el.textContent.trim().slice(0, 24);
      if (odd) { bad.push(`${name}: background not measurable`); continue; }
      const bg = layers.reverse().reduce((b, l) => over(l, b), [255, 255, 255, 1]);
      const fg = over(rgba(cs.color), bg);
      const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05), px = parseFloat(cs.fontSize);
      const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < need) bad.push(`${name}: ${ratio.toFixed(2)}:1`);
    }
    return bad;
  });
  ok(low.length === 0, `${w}px: every visible text has enough contrast ${low.length ? JSON.stringify(low.slice(0, 6)) : ""}`);
}

// 4b. Small phone, keyboard: no focused control hidden under the floating
//     sound button (WCAG 2.4.11), tap targets at least 24 px (WCAG 2.5.8),
//     and the jump targets have a name for screen readers.
{
  const p = watch(await browser.newPage({ viewport: { width: 320, height: 640 } }));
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

// 4c. Every visible form field has an accessible name (a label, aria-label
//     or aria-labelledby with text). PR #18 adds the labels: until it is
//     merged this check fails on purpose, so the two cannot go live in the
//     wrong order.
{
  const p = watch(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
  await p.goto(url, { waitUntil: "networkidle" });
  const unnamed = await p.evaluate(() => [...document.querySelectorAll("#d2-call input, #d2-call textarea, #d2-call select")]
    .filter((e) => e.type !== "hidden" && e.offsetParent !== null && !e.closest("[aria-hidden='true']")) // the spam trap is aria-hidden
    .filter((e) => {
      const byIds = (e.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean)
        .map((id) => document.getElementById(id)?.textContent.trim() || "").join("");
      const byLabel = [...(e.labels || [])].map((l) => l.textContent.trim()).join("");
      return !(byLabel || (e.getAttribute("aria-label") || "").trim() || byIds);
    })
    .map((e) => e.name || e.type || e.tagName.toLowerCase()));
  ok(unnamed.length === 0, `every form field has an accessible name${unnamed.length ? ` (unnamed: ${unnamed.join(", ")}; PR #18 adds the labels)` : ""}`);
  await p.close();
}

// 5. Form: success and error messages, Formspree intercepted.
if (withForm) {
  for (const [status, expect] of [[200, /Got it/], [500, /Couldn't send/]]) {
    const p = watch(await browser.newPage({ viewport: { width: 1280, height: 800 } }));
    let hit = false, sent = "";
    await p.route("https://formspree.io/**", (r) => {
      hit = true;
      sent = r.request().postData() || "";
      r.fulfill({ status, contentType: "application/json", body: "{}" });
    });
    await p.goto(url, { waitUntil: "networkidle" });
    // Arrive the way a visitor does: from the app card, which picks the app.
    // A second card replaces the start the form wrote for the first one.
    await p.click("#d2-apps a:has-text('ask about Anonyme')");
    await p.click("#d2-apps a:has-text('ask about The Button Game')");
    const start = await p.inputValue("#d2-call textarea");
    await p.fill("#d2-call input[type=email]", "test@example.com");
    await p.click("#d2-call button[type=submit]");
    await p.waitForTimeout(800);
    const text = await p.$eval("#d2-call", (s) => s.innerText);
    ok(hit && /button_game/.test(sent) && start === "About The Button Game: " && expect.test(text),
      `form reached from the Button Game card starts "About The Button Game: " and sends that app; a mocked ${status} shows ${expect}` +
      (start === "About The Button Game: " ? "" : ` (message box held ${JSON.stringify(start)})`));
    await p.close();
  }
}

// 6. Page errors and CSP reports on the pages opened after check 2 (404,
//    small phone, form pages): the same rule, checked at the end.
const late = errors.length - errorsAtCheck2;
ok(late === 0, `no page errors or CSP reports on the pages opened after check 2 (${late})${late ? " " + JSON.stringify(errors.slice(errorsAtCheck2, errorsAtCheck2 + 2)) : ""}`);

await browser.close();
console.log(fails ? `${fails} FAILED` : "ALL PASS");
process.exit(fails ? 1 : 0);
