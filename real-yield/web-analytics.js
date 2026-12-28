(() => {
  "use strict";

  const id = "G-5JJS2725ZR";
  const preference = "real-yield:web-analytics:v1";
  const panel = document.querySelector("#web-analytics");
  const settings = document.querySelector("#web-analytics-settings");
  const form = document.querySelector("#calculator");
  const path = form ? "/real-yield/calculator.html" : "/real-yield/";
  const production = location.origin === "https://twinlabs.studio";
  let enabled = false;
  let initialized = false;
  const started = new Set();
  // Only tag the two known store destinations. Never propagate incoming UTMs.
  const campaign = form ? "ry_web_calc" : "ry_web_intro";
  const utm = new URLSearchParams({
    utm_source: "twinlabs_web",
    utm_medium: "referral",
    utm_campaign: campaign,
  });
  const storeLinks = [];
  for (const link of document.querySelectorAll(".downloads a[href]")) {
    const original = link.href;
    const tagged = new URL(original);
    let eventName;
    if (original === "https://apps.apple.com/kr/app/id6759360893") {
      tagged.search = new URLSearchParams({
        pt: "127521610",
        ct: campaign,
        mt: "8",
      });
      eventName = "ry_app_store_click";
    } else if (
      original ===
      "https://play.google.com/store/apps/details?id=studio.twinlabs.realyield"
    ) {
      // Play listing reports use the outer UTMs, install referrer uses the nested copy.
      tagged.searchParams.set("referrer", utm.toString());
      for (const [key, value] of utm) tagged.searchParams.set(key, value);
      eventName = "ry_play_store_click";
    } else {
      continue;
    }
    storeLinks.push({ link, original, tagged: tagged.href });
    link.addEventListener("click", () => {
      if (link.href === tagged.href) send(eventName);
    });
  }

  // Never pass form data, query strings, URL fragments or referring paths to GA.
  function source() {
    try {
      const ref = new URL(document.referrer);
      if (["http:", "https:"].includes(ref.protocol)) return ref.origin + "/";
    } catch {
      // Direct visit or the referring site withheld its URL.
    }
    return "";
  }

  function tag() {
    window.dataLayer.push(arguments);
  }

  function send(name) {
    if (enabled) tag("event", name, { send_to: id });
  }

  function allow() {
    if (enabled || !production) return;
    enabled = true;
    window["ga-disable-" + id] = false;
    if (!initialized) {
      initialized = true;
      window.dataLayer = window.dataLayer || [];
      tag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      // Apply limits before Google initializes its first hit and cookies.
      tag("set", {
        send_page_view: false,
        page_location: location.origin + path,
        page_referrer: source(),
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_prefix: "ry_web",
        cookie_domain: "none",
        cookie_path: "/real-yield",
        cookie_expires: 15552000,
        cookie_flags: "SameSite=Lax;Secure",
      });
      tag("js", new Date());
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.append(script);
    } else {
      tag("consent", "update", { analytics_storage: "granted" });
    }
    send("page_view");
  }

  function stop() {
    enabled = false;
    started.clear();
    window["ga-disable-" + id] = true;
    if (initialized) tag("consent", "update", { analytics_storage: "denied" });
    // Only remove cookies owned by this web stream, never other TwinLabs apps.
    for (const item of document.cookie.split(";")) {
      const name = item.trim().split("=")[0];
      if (name.startsWith("ry_web_"))
        document.cookie = name + "=; Max-Age=0; Path=/real-yield; Secure";
    }
  }

  function apply(choice) {
    const decided = choice === "yes" || choice === "no";
    panel.hidden = decided;
    settings.textContent =
      "웹 분석 설정" +
      (decided ? (choice === "yes" ? " · 허용 중" : " · 거절 중") : "");
    settings.setAttribute("aria-expanded", String(!decided));
    if (choice === "yes") allow();
    else if (enabled || choice === "no") stop();
    for (const { link, original, tagged } of storeLinks) {
      link.href = enabled ? tagged : original;
    }
  }

  // The calculator also works if browser storage, JavaScript tags or cookies are blocked.
  function restoreChoice() {
    let saved;
    try {
      saved = localStorage.getItem(preference);
    } catch {}
    apply(saved);
  }
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restoreChoice();
  });
  settings.hidden = false;
  settings.addEventListener("click", () => {
    panel.hidden = false;
    settings.setAttribute("aria-expanded", "true");
    panel.focus();
  });
  panel.addEventListener("click", (event) => {
    const choice = event.target.dataset.choice;
    if (!choice) return;
    try {
      localStorage.setItem(preference, choice);
    } catch {}
    apply(choice);
  });
  window.addEventListener("storage", (event) => {
    if (event.key === preference || event.key === null) apply(event.newValue);
  });

  if (form) {
    const mode = () =>
      form.elements.mode.value === "target" ? "target" : "yield";
    const start = () => {
      if (!enabled || started.has(mode())) return;
      started.add(mode());
      send("ry_" + mode() + "_start");
    };
    form.addEventListener("input", (event) => {
      if (event.target.name !== "mode" && event.target.name !== "type") start();
    });
    form.addEventListener("submit", start, true);
    form.addEventListener("ry:calculated", () =>
      send("ry_" + mode() + "_complete"),
    );
  }

  restoreChoice();
})();
