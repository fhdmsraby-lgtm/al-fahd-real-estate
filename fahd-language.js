/* AL FAHD language switcher: Arabic default, English and Simplified Chinese */
(function () {
  "use strict";
  var LANGS = [
    { code: "ar", label: "العربية", flag: "🇪🇬" },
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "zh-CN", label: "中文（简体）", flag: "🇨🇳" }
  ];
  var KEY = "alfahd-language";
  function setDirection(code) {
    var isArabic = code === "ar";
    document.documentElement.setAttribute("lang", code);
    document.documentElement.setAttribute("dir", isArabic ? "rtl" : "ltr");
    document.body && document.body.classList.toggle("fahd-ltr", !isArabic);
  }
  function chooseLanguage(code) {
    if (!LANGS.some(function (item) { return item.code === code; })) return;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    setDirection(code);
    var combo = document.querySelector(".goog-te-combo");
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (code !== "ar") {
      try { localStorage.setItem("fahd-language-pending", code); } catch (e) {}
      loadGoogleTranslate();
    } else {
      var frame = document.querySelector(".goog-te-banner-frame");
      if (frame) frame.style.display = "none";
      document.cookie = "googtrans=/ar/ar; path=/";
      document.cookie = "googtrans=/ar/ar; path=/; domain=" + location.hostname;
      location.reload();
    }
    var menu = document.getElementById("fahdLangMenu");
    if (menu) menu.hidden = true;
    updateButton(code);
  }
  function updateButton(code) {
    var current = LANGS.find(function (item) { return item.code === code; }) || LANGS[0];
    var button = document.getElementById("fahdLangButton");
    if (button) button.innerHTML = '<span aria-hidden="true">🌐</span> ' + current.flag + ' ' + current.label + ' <span aria-hidden="true">⌄</span>';
  }
  function loadGoogleTranslate() {
    if (window.google && window.google.translate && window.google.translate.TranslateElement) {
      initGoogleTranslate();
      return;
    }
    if (document.getElementById("fahdGoogleTranslateScript")) return;
    window.googleTranslateElementInit = initGoogleTranslate;
    var script = document.createElement("script");
    script.id = "fahdGoogleTranslateScript";
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.head.appendChild(script);
  }
  function initGoogleTranslate() {
    if (!window.google || !window.google.translate || document.querySelector(".goog-te-combo")) return;
    new window.google.translate.TranslateElement({
      pageLanguage: "ar",
      includedLanguages: "en,zh-CN",
      autoDisplay: false,
      multilanguagePage: true
    }, "fahdGoogleTranslate");
    var pending = "";
    try { pending = localStorage.getItem("fahd-language-pending") || ""; } catch (e) {}
    if (pending) {
      var attempts = 0;
      var timer = window.setInterval(function () {
        var combo = document.querySelector(".goog-te-combo");
        if (combo || attempts++ > 30) {
          window.clearInterval(timer);
          if (combo) {
            combo.value = pending;
            combo.dispatchEvent(new Event("change", { bubbles: true }));
            try { localStorage.removeItem("fahd-language-pending"); } catch (e) {}
          }
        }
      }, 250);
    }
  }
  function buildSwitcher() {
    if (document.getElementById("fahdLanguageSwitcher")) return;
    var host = document.querySelector(".top") || document.body;
    var wrap = document.createElement("div");
    wrap.id = "fahdLanguageSwitcher";
    wrap.style.cssText = "position:relative;display:inline-flex;align-items:center;z-index:100;flex-shrink:0";
    wrap.innerHTML = '<button id="fahdLangButton" type="button" aria-label="تغيير اللغة / Change language" aria-haspopup="true" aria-expanded="false" style="background:#111;color:#D4AF37;border:1px solid #D4AF37;border-radius:10px;padding:9px 10px;font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap">🌐 🇪🇬 العربية ⌄</button><div id="fahdLangMenu" hidden style="position:absolute;top:calc(100% + 7px);right:0;min-width:170px;background:#111;border:1px solid #D4AF37;border-radius:12px;padding:6px;box-shadow:0 8px 24px #0005"><button type="button" data-lang="ar" style="display:block;width:100%;padding:10px;text-align:start;background:transparent;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer">🇪🇬 العربية</button><button type="button" data-lang="en" style="display:block;width:100%;padding:10px;text-align:start;background:transparent;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer">🇬🇧 English</button><button type="button" data-lang="zh-CN" style="display:block;width:100%;padding:10px;text-align:start;background:transparent;color:#fff;border:0;border-radius:8px;font-weight:700;cursor:pointer">🇨🇳 中文（简体）</button></div>';
    host.appendChild(wrap);
    var button = document.getElementById("fahdLangButton");
    var menu = document.getElementById("fahdLangMenu");
    button.addEventListener("click", function () {
      menu.hidden = !menu.hidden;
      button.setAttribute("aria-expanded", String(!menu.hidden));
    });
    menu.addEventListener("click", function (event) {
      var option = event.target.closest("[data-lang]");
      if (option) chooseLanguage(option.getAttribute("data-lang"));
    });
    document.addEventListener("click", function (event) {
      if (!wrap.contains(event.target)) {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
      }
    });
    var saved = "ar";
    try { saved = localStorage.getItem(KEY) || "ar"; } catch (e) {}
    updateButton(saved);
    setDirection(saved);
    if (saved !== "ar") {
      loadGoogleTranslate();
      try { localStorage.setItem("fahd-language-pending", saved); } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildSwitcher);
  else buildSwitcher();
  var style = document.createElement("style");
  style.textContent = "#fahdGoogleTranslate{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.goog-te-banner-frame.skiptranslate{display:none!important}body{top:0!important}#fahdLanguageSwitcher button:focus-visible{outline:2px solid #fff;outline-offset:2px}@media(max-width:520px){#fahdLangButton{font-size:0!important;width:38px;height:38px;padding:0!important}#fahdLangButton span:first-child{font-size:16px}}";
  document.head.appendChild(style);
  var hidden = document.createElement("div");
  hidden.id = "fahdGoogleTranslate";
  hidden.setAttribute("aria-hidden", "true");
  document.body ? document.body.appendChild(hidden) : document.addEventListener("DOMContentLoaded", function(){document.body.appendChild(hidden);});
})();