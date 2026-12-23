(function () {
  "use strict";
  var d = document, w = window;
  var LANG_KEY = "vertex-lang";
  var DEFAULT = "vi";
  var FORMATTERS = {
    vi: { num: function (v) { return v; } },
    en: { num: function (v) { return v; } }
  };
  function fmt(value, lang) {
    if (value == null) return "";
    var str = String(value);
    var f = FORMATTERS[lang] || FORMATTERS[DEFAULT];
    return f.num(str);
  }
  function setText(el, text) {
    if (/[<>&]/.test(text) && /<[a-z][^>]*>/i.test(text)) {
      el.innerHTML = text;
      return;
    }
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(d.createTextNode(text));
  }
  function plain(text) {
    return text.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }
  function applyLang(pageLang) {
    var root = d.documentElement;
    var lang = pageLang;
    if (!lang) {
      try {
        lang = w.localStorage.getItem(LANG_KEY);
      } catch (e) { lang = null; }
    }
    if (lang !== "en" && lang !== "vi") lang = DEFAULT;
    root.setAttribute("lang", lang);
    var nodes = d.querySelectorAll("[data-vi]");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var src = lang === "en" ? node.getAttribute("data-en") : node.getAttribute("data-vi");
      if (src === null) src = node.getAttribute("data-vi");
      if (plain(src) === plain(node.textContent)) continue;
      setText(node, src);
    }
    applyAttrs(lang);
    updateLangButtons(lang);
  }
  var ATTR_MAP = {
    placeholder: ["data-vi-placeholder", "data-en-placeholder"],
    "aria-label": ["data-vi-aria", "data-en-aria"],
    title: ["data-vi-title", "data-en-title"],
    alt: ["data-vi-alt", "data-en-alt"]
  };
  function applyAttrs(lang) {
    var off = lang === "en" ? 1 : 0;
    var all = d.querySelectorAll("[data-vi-placeholder],[data-vi-aria],[data-vi-title],[data-vi-alt],[data-en-placeholder],[data-en-aria],[data-en-title],[data-en-alt]");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      for (var key in ATTR_MAP) {
        if (!Object.prototype.hasOwnProperty.call(ATTR_MAP, key)) continue;
        var attr = ATTR_MAP[key][off];
        var val = el.getAttribute(attr);
        if (val == null) continue;
        el.setAttribute(key, val);
      }
    }
  }
  function updateLangButtons(lang) {
    var buttons = d.querySelectorAll("[data-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-lang") === lang ? "true" : "false");
    }
  }
  function bindLang() {
    var buttons = d.querySelectorAll("[data-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (ev) {
        var lang = ev.currentTarget.getAttribute("data-lang");
        if (!lang) return;
        try {
          w.localStorage.setItem(LANG_KEY, lang);
        } catch (e) { }
        applyLang(lang);
        d.dispatchEvent(new CustomEvent("vertex:lang", { detail: { lang: lang } }));
      });
    }
    var cached = null;
    try { cached = w.localStorage.getItem(LANG_KEY); } catch (e) { cached = null; }
    if (cached) applyLang(cached);
  }
  var lastTrigger = null;
  function getModal() { return d.getElementById("booking-modal"); }
  function getForm(container) { return d.querySelector("#" + container.id + " form"); }
  function focusables(container) {
    return d.querySelectorAll("#" + container.id + " button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]");
  }
  function openModal(trigger) {
    var modal = getModal();
    if (!modal) return;
    lastTrigger = trigger || null;
    var serviceCode = null;
    if (typeof trigger === "string") serviceCode = trigger;
    else if (trigger && trigger.getAttribute) {
      if (trigger.getAttribute("data-service")) serviceCode = trigger.getAttribute("data-service");
      else if (trigger.getAttribute("data-book") && trigger.getAttribute("data-book") !== "#") serviceCode = trigger.getAttribute("data-book");
    }
    if (serviceCode) prefillService(serviceCode);
    if (!modal.hasAttribute("open") && w.HTMLDialogElement && modal.showModal) modal.showModal();
    var first = modal.querySelector("input");
    if (first)     setTimeout(function () { first.focus(); }, 60);
  }
  function closeModal() {
    var modal = getModal();
    if (!modal) return;
    if (modal.hasAttribute("open")) modal.close();
    d.body.style.overflow = "";
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    lastTrigger = null;
  }
  function prefillService(code) {
    var sel = d.getElementById("bk-service");
    if (!sel) return;
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === code) { sel.selectedIndex = i; break; }
    }
  }
  function bindModal() {
    var modal = getModal();
    if (!modal) return;
    var triggers = d.querySelectorAll("[data-book]");
    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener("click", function (ev) {
        ev.preventDefault();
        openModal(ev.currentTarget);
      });
    }
    var closers = modal.querySelectorAll("[data-modal-close]");
    for (var c = 0; c < closers.length; c++) {
      closers[c].addEventListener("click", closeModal);
    }
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) { closeModal(); }
    });
    modal.addEventListener("keydown", trapFocus);
  }
  function trapFocus(ev) {
    if (ev.key === "Escape") {
      closeModal();
      return;
    }
    if (ev.key !== "Tab") return;
    var modal = getModal();
    var items = focusables(modal);
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    var active = d.activeElement;
    if (ev.shiftKey) {
      if (active === first) { last.focus(); ev.preventDefault(); }
    } else if (active === last) {
      first.focus(); ev.preventDefault();
    }
  }
  d.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      var modal = getModal();
      if (modal && modal.hasAttribute("open")) closeModal();
    }
  });
  function buildValidator(el) {
    function isBroken() {
      var value = el.value.trim();
      if (!value) return true;
      var type = el.getAttribute("data-type") || el.type;
      if (type === "tel") return !/^[+]?[\d\s().-]{8,15}$/.test(value);
      if (type === "email") return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      return false;
    }
    return isBroken;
  }
  function validateForm(form) {
    var bad = [];
    var required = form.querySelectorAll("[required]");
    for (var i = 0; i < required.length; i++) {
      var el = required[i];
      var wrap = el.closest(".field");
      var broken = buildValidator(el)();
      if (wrap) {
        if (broken) { wrap.classList.add("invalid"); }
        else { wrap.classList.remove("invalid"); }
      }
      if (broken) bad.push(el);
    }
    if (bad.length) { bad[0].focus(); return false; }
    return true;
  }
  function bindForm() {
    var modal = getModal();
    if (!modal) return;
    var form = getForm(modal);
    if (!form) return;
    function clearErrors() {
      var wraps = form.querySelectorAll(".field.invalid");
      for (var i = 0; i < wraps.length; i++) wraps[i].classList.remove("invalid");
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      clearErrors();
      if (!validateForm(form)) return;
      var success = form.querySelector(".form-success");
      if (success) {
        success.style.display = "block";
        var ref = success.querySelector("code");
        if (ref) {
          ref.textContent = "VTX-" + String(Math.floor(Math.random() * 9000) + 1000);
        }
        success.setAttribute("tabindex", "-1");
        success.focus();
        setTimeout(function () {
          closeModal();
          form.reset();
          success.style.display = "none";
        }, 2600);
      }
    });
    form.addEventListener("input", function (ev) {
      var wrap;
      if (ev.target && ev.target.closest && (wrap = ev.target.closest(".field"))) {
        wrap.classList.remove("invalid");
      }
    });
  }
  function bindContactForm() {
    var forms = d.querySelectorAll("form[data-demo-form]");
    for (var fi = 0; fi < forms.length; fi++) {
      (function (form) {
        form.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var bad = [];
          var required = form.querySelectorAll("[required]");
          for (var i = 0; i < required.length; i++) {
            var el = required[i];
            var wrap = el.closest(".field");
            var broken = buildValidator(el)();
            if (wrap) {
              if (broken) { wrap.classList.add("invalid"); bad.push(el); }
              else { wrap.classList.remove("invalid"); }
            }
          }
          if (bad.length) {
            bad[0].focus();
            return;
          }
          var success = form.querySelector(".form-success");
          if (success) {
            success.style.display = "block";
            success.setAttribute("tabindex", "-1");
            success.focus();
            form.reset();
            setTimeout(function () { success.style.display = "none"; }, 3600);
          }
        });
        form.addEventListener("input", function (ev) {
          var wrap = ev.target.closest(".field");
          if (wrap) wrap.classList.remove("invalid");
        });
      })(forms[fi]);
    }
  }
  function bindNav() {
    var burger = d.querySelector(".nav-burger");
    var drawer = d.getElementById("drawer");
    if (!burger || !drawer) return;
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? burger.getAttribute("data-vi-aria-close") : burger.getAttribute("data-vi-aria-open"));
    });
    drawer.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A") {
        drawer.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }
  function bindIndex(pageLang) {
    var list = d.getElementById("treatment-index");
    if (!list) return;
    var items = list.querySelectorAll(".index-item");
    var img = d.getElementById("index-img");
    var imgMeta = d.getElementById("index-img-meta");
    var packs = {};
    var dataSets = d.querySelectorAll('template[data-index]');
    for (var i = 0; i < dataSets.length; i++) {
      var t = dataSets[i];
      var code = t.getAttribute("data-index");
      packs[code] = {
        img: t.getAttribute("data-img"),
        alt: {
          vi: t.getAttribute("data-alt-vi"),
          en: t.getAttribute("data-alt-en")
        },
        meta: {
          vi: t.getAttribute("data-meta-vi"),
          en: t.getAttribute("data-meta-en")
        }
      };
    }
    var currentLang = d.documentElement.lang || DEFAULT;
    function render(code) {
      var pack = packs[code];
      if (!pack) return;
      if (img && pack.img) img.src = pack.img;
      if (img && pack.alt) img.alt = pack.alt[currentLang] || pack.alt[DEFAULT];
      if (imgMeta && pack.meta) {
        imgMeta.textContent = pack.meta[currentLang] || pack.meta[DEFAULT];
      }
    }
    for (var k = 0; k < items.length; k++) {
      (function (item) {
        var code = item.getAttribute("data-index-code");
        function activate() {
          for (var j = 0; j < items.length; j++) items[j].setAttribute("aria-expanded", "false");
          item.setAttribute("aria-expanded", "true");
          render(code);
        }
        item.addEventListener("mouseenter", activate);
        item.addEventListener("focus", activate);
        item.addEventListener("click", activate);
      })(items[k]);
    }
    d.addEventListener("vertex:lang", function (ev) { renderActive(ev.detail.lang); });
    function renderActive(lang) {
      currentLang = lang;
      var active = list.querySelector('.index-item[aria-expanded="true"]');
      if (active) render(active.getAttribute("data-index-code"));
    }
    if (items[0]) {
      var initial = items[0].getAttribute("data-index-code");
      items[0].setAttribute("aria-expanded", "true");
      render(initial);
    }
  }
  function bindPrice(pageLang) {
    var rail = d.getElementById("price-rail");
    if (!rail) return;
    var buttons = rail.querySelectorAll("button");
    function activate(target) {
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute("aria-selected", "false");
        var panel = d.getElementById(buttons[i].getAttribute("aria-controls"));
        if (panel) panel.classList.remove("active");
      }
      target.setAttribute("aria-selected", "true");
      var active = d.getElementById(target.getAttribute("aria-controls"));
      if (active) active.classList.add("active");
    }
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (ev) { activate(ev.currentTarget); });
    }
    if (buttons[0]) activate(buttons[0]);
    var hash = w.location.hash;
    if (hash && hash.length > 1) {
      var target = rail.querySelector('[aria-controls="' + hash.slice(1) + '"]');
      if (target) activate(target);
      var jump = d.getElementById(hash.slice(1));
      if (jump) setTimeout(function () { jump.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
    }
  }
  function readPageLang() {
    var meta = d.querySelector('meta[name="vertex-page-lang"]');
    return meta ? meta.getAttribute("content") : null;
  }
  function init() {
    applyLang(readPageLang());
    bindLang();
    bindModal();
    bindForm();
    bindContactForm();
    bindNav();
    bindIndex(readPageLang());
    bindPrice(readPageLang());
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();
})();
