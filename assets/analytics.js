/**
 * Visitor tracking: Google Analytics 4, click events, and first-source capture.
 * Loaded by /assets/track.js. Adds no visible content and changes no page copy.
 * Stores only campaign tags, the referring site, landing page and time. No names,
 * emails, phone numbers or message text are read or sent.
 */
(function () {
  "use strict";
  if (window.__siteAnalyticsLoaded) return;
  window.__siteAnalyticsLoaded = true;

  var IDS = {
    "eldercaresarasota.com": "G-LRSNL74FXJ",
    "www.eldercaresarasota.com": "G-LRSNL74FXJ",
    "rosacamachomsw.com": "G-QG9J1JPCR3",
    "www.rosacamachomsw.com": "G-QG9J1JPCR3",
    "superwho.io": "G-2XEEYZ4G58",
    "www.superwho.io": "G-2XEEYZ4G58"
  };
  var host = String(location.hostname || "").toLowerCase();
  var GA_ID = IDS[host] || "";
  var KEY = "site_first_source";

  function clean(v, n) { return String(v || "").replace(/[\r\n]+/g, " ").slice(0, n || 200); }

  // ---- Google Analytics 4 ----
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  if (GA_ID) {
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    (document.head || document.documentElement).appendChild(g);
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }

  function send(name, params) {
    try {
      var p = params || {};
      var fs = getFirstSource();
      p.first_source = fs.utm_source || fs.referrer || "(direct)";
      p.first_medium = fs.utm_medium || (fs.referrer ? "referral" : "(none)");
      p.first_campaign = fs.utm_campaign || "";
      p.page_path = location.pathname;
      window.gtag("event", name, p);
    } catch (e) {}
  }

  // ---- First-source capture (localStorage, written once, never overwritten) ----
  function getFirstSource() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) {}
    return {};
  }
  function captureFirstSource() {
    var existing = getFirstSource();
    if (existing && existing.captured_at) return existing;
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) {}
    function qv(k) { try { return clean(q && q.get(k)); } catch (e) { return ""; } }
    var ref = "";
    try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        if (u.hostname && u.hostname !== location.hostname) ref = clean(u.hostname, 100);
      }
    } catch (e) {}
    var fs = {
      utm_source: qv("utm_source"),
      utm_medium: qv("utm_medium"),
      utm_campaign: qv("utm_campaign"),
      utm_content: qv("utm_content"),
      utm_term: qv("utm_term"),
      referrer: ref,
      landing_page: clean(location.pathname + (location.search || ""), 300),
      captured_at: new Date().toISOString()
    };
    try { localStorage.setItem(KEY, JSON.stringify(fs)); } catch (e) {}
    return fs;
  }
  captureFirstSource();
  window.getSiteFirstSource = getFirstSource;

  function firstSourceLines() {
    var fs = getFirstSource();
    if (!fs || !fs.captured_at) return "";
    return [
      "First source: " + (fs.utm_source || fs.referrer || "(direct)"),
      "First medium: " + (fs.utm_medium || (fs.referrer ? "referral" : "(none)")),
      "First campaign: " + (fs.utm_campaign || "(none)"),
      "First referrer: " + (fs.referrer || "(direct/none)"),
      "First landing page: " + (fs.landing_page || "(unknown)"),
      "First visit: " + fs.captured_at
    ].join("\n");
  }

  // ---- Pass first source into lead submissions (swTalk / swLeadSender) ----
  function withSource(opts) {
    try {
      if (!opts || typeof opts.text !== "string") return opts;
      if (opts.text.indexOf("First source:") !== -1) return opts;
      var extra = firstSourceLines();
      if (!extra) return opts;
      var copy = {};
      for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) copy[k] = opts[k];
      copy.text = opts.text + "\n" + extra;
      return copy;
    } catch (e) { return opts; }
  }
  function wrapTalk() {
    var orig = window.swTalk;
    if (typeof orig !== "function" || orig.__fsWrapped) return;
    var w = function (opts) { return orig.call(this, withSource(opts)); };
    w.__fsWrapped = true;
    window.swTalk = w;
  }
  function wrapLeadSender() {
    var orig = window.swLeadSender;
    if (typeof orig !== "function" || orig.__fsWrapped) return;
    var w = function (cb) {
      var sender = orig.call(this, cb);
      if (typeof sender !== "function") return sender;
      return function (opts) { return sender(withSource(opts)); };
    };
    w.__fsWrapped = true;
    window.swLeadSender = w;
  }
  function wrapAll() { wrapTalk(); wrapLeadSender(); }
  wrapAll();
  // track.js defines these while it loads; re-check shortly after in case order differs.
  var tries = 0;
  var timer = setInterval(function () { wrapAll(); if (++tries > 40) clearInterval(timer); }, 250);
  window.addEventListener("load", wrapAll);

  // ---- Click events ----
  function label(el) { return clean((el.textContent || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim(), 80); }
  document.addEventListener("click", function (e) {
    try {
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest("a[href]");
      if (a) {
        var href = a.getAttribute("href") || "";
        var low = href.toLowerCase();
        if (low.indexOf("tel:") === 0) { send("phone_click", { link_url: href, link_text: label(a) }); return; }
        if (low.indexOf("sms:") === 0) { send("sms_click", { link_text: label(a) }); return; }
        if (low.indexOf("mailto:") === 0) { send("email_click", { link_text: label(a) }); return; }
        if (/square\.link|squareup\.com|square\.site/i.test(href)) {
          send("square_checkout_click", { link_url: href.split("?")[0], checkout_item: a.getAttribute("data-checkout") || "", link_text: label(a) });
          return;
        }
      }
      var cta = t.closest("a.btn, button.btn, .btn, a.primary, .primary, .cta, [class*='-cta'], [data-cta], [data-checkout], button[type=submit], input[type=submit]");
      if (cta && !(cta.tagName === "FORM")) {
        send("cta_click", {
          cta_text: label(cta),
          cta_target: clean(cta.getAttribute("href") || "", 200),
          cta_id: cta.id || cta.getAttribute("data-cta") || cta.getAttribute("data-checkout") || ""
        });
      }
    } catch (err) {}
  }, true);

  // ---- Form submits ----
  document.addEventListener("submit", function (e) {
    try {
      var f = e.target;
      if (!f || f.tagName !== "FORM") return;
      if (f.id === "sw-chat-form" || f.id === "liveDemoForm") return; // chat typing, not a lead
      send("form_submit", { form_id: f.id || f.getAttribute("name") || "(unnamed)" });
    } catch (err) {}
  }, true);
})();

// Microsoft Clarity — SuperWho only.
(function () {
  var h = String(location.hostname || "").toLowerCase();
  if (!window.clarity && (h === "superwho.io" || h === "www.superwho.io")) {
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "1018v1z6s14");
  }
})();
