// Run with Playwright and Chrome. No real requests reach GA or either store.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const origin = "https://twinlabs.studio";
const apple = "https://apps.apple.com/kr/app/id6759360893";
const play = "https://play.google.com/store/apps/details?id=studio.twinlabs.realyield";

async function check(browser, calculator) {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const external = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || !url.pathname.startsWith("/real-yield/")) {
      external.push(url.host);
      return route.abort();
    }
    const file = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    return route.fulfill({ path: path.join(__dirname, "..", file) });
  });
  const campaign = calculator ? "ry_web_calc" : "ry_web_intro";
  const utm = "utm_source=twinlabs_web&utm_medium=referral&utm_campaign=" + campaign;
  const tracked = [
    apple + "?pt=127521610&ct=" + campaign + "&mt=8",
    play + "&referrer=" + encodeURIComponent(utm) + "&" + utm,
  ];
  const links = page.locator(".downloads a");
  const checkLinks = async (expected) => {
    const hrefs = await links.evaluateAll((items) => items.map((a) => a.href));
    assert.deepEqual(hrefs, calculator ? expected : expected.concat(expected));
  };
  await page.goto(origin + "/real-yield/" + (calculator ? "calculator.html" : "") +
    "?utm_campaign=untrusted&price=123456#private");
  await page.evaluate(() => {
    document.addEventListener("click", (e) => {
      if (e.target.closest("a")) e.preventDefault();
    });
  });
  const plain = [apple, play];
  await checkLinks(plain);
  await page.click('[data-choice="no"]');
  await checkLinks(plain);
  assert.deepEqual(external, []);
  await page.click("#web-analytics-settings");
  await page.click('[data-choice="yes"]');
  await checkLinks(tracked);
  if (calculator) {
    await page.click('[data-example="simple"]');
    await page.click('#calculator button[type="submit"]');
  }
  const events = () => page.evaluate(() => window.dataLayer
    .filter((a) => a[0] === "event" && a[1].endsWith("_click")).map((a) => a[1]));
  for (const link of await links.all()) await link.locator("span").first().click();
  const once = ["ry_app_store_click", "ry_play_store_click"];
  const expected = calculator ? once : once.concat(once);
  assert.deepEqual(await events(), expected);
  await page.click("#web-analytics-settings");
  await page.click('[data-choice="no"]');
  await checkLinks(plain);
  await links.first().click();
  assert.deepEqual(await events(), expected);
  await page.click("#web-analytics-settings");
  await page.click('[data-choice="yes"]');
  await checkLinks(tracked);
  await links.first().click();
  assert.deepEqual(await events(), expected.concat(once[0]));
  await page.evaluate(() => {
    localStorage.clear();
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await checkLinks(plain);
  assert.deepEqual(external, ["www.googletagmanager.com"]);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(campaign, "passed");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
})().catch((err) => { console.error(err); process.exitCode = 1; });
