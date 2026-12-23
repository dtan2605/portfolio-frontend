/* LUMEN DENTAL — mau-lumen-digital (template 2)
   Bilingual VI/EN (localStorage "lumen-lang"), booking demo modal,
   pricing group tabs, FAQ accordion, drawer nav. */
(function () {
  "use strict";

  var ROOT = document.documentElement;
  var BOOT = document.body;

  /* ---------- Language ---------- */
  var LANG_KEY = "lumen-lang";

  function applyLang(lang) {
    lang = lang === "en" ? "en" : "vi";
    ROOT.setAttribute("lang", lang === "en" ? "en" : "vi");
    var toggles = document.querySelectorAll(".lang button");
    toggles.forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var nodes = document.querySelectorAll("[data-vi]");
    nodes.forEach(function (el) {
      var vi = el.getAttribute("data-vi");
      var en = el.getAttribute("data-en");
      if (en === null || en === "") { return; }
      if (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type !== "button" && el.type !== "submit")) {
        if (document.activeElement !== el) { el.value = lang === "en" ? en : vi; }
        el.placeholder = lang === "en" ? en : vi;
      } else if (el.tagName === "INPUT") {
        el.placeholder = lang === "en" ? en : vi;
      }
      el.innerHTML = lang === "en" ? en : vi;
    });
    /* attribute-level translations */
    document.querySelectorAll("[data-vi-alt]").forEach(function (el) {
      var en = el.getAttribute("data-en-alt");
      if (en) { el.setAttribute("alt", lang === "en" ? en : el.getAttribute("data-vi-alt")); }
    });
    document.querySelectorAll("[data-vi-aria]").forEach(function (el) {
      var en = el.getAttribute("data-en-aria");
      if (en) { el.setAttribute("aria-label", lang === "en" ? en : el.getAttribute("data-vi-aria")); }
    });
    document.querySelectorAll("[data-vi-ph]").forEach(function (el) {
      var en = el.getAttribute("data-en-ph");
      if (en) { el.setAttribute("placeholder", lang === "en" ? en : el.getAttribute("data-vi-ph")); }
    });
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      var lang = b.getAttribute("data-lang");
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      applyLang(lang);
    });
  });

  var saved = "vi";
  try { saved = localStorage.getItem(LANG_KEY) || "vi"; } catch (e) {}
  applyLang(saved);

  /* ---------- Drawer nav ---------- */
  var burger = document.querySelector(".nav-burger");
  var drawer = document.getElementById("drawer");
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      BOOT.classList.toggle("no-scroll", open);
    });
    drawer.querySelectorAll("a, .btn").forEach(function (a) {
      a.addEventListener("click", function () {
        drawer.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        BOOT.classList.remove("no-scroll");
      });
    });
  }

  /* ---------- Booking demo modal ---------- */
  var modal = document.getElementById("booking-modal");
  var triggers = document.querySelectorAll("[data-book]");
  var lastTrigger = null;

  function openModal(trigger) {
    if (!modal) { return; }
    lastTrigger = trigger || null;
    if (typeof modal.showModal === "function") { modal.showModal(); }
    else { modal.setAttribute("open", ""); }
    BOOT.classList.add("no-scroll");
  }
  function closeModal() {
    if (!modal) { return; }
    if (typeof modal.close === "function") { modal.close(); }
    else { modal.removeAttribute("open"); }
    BOOT.classList.remove("no-scroll");
    if (lastTrigger) { lastTrigger.focus(); }
    lastTrigger = null;
  }

  triggers.forEach(function (t) { t.addEventListener("click", function () { openModal(t); }); });

  document.querySelectorAll("[data-modal-close]").forEach(function (b) {
    b.addEventListener("click", closeModal);
  });
  if (modal) {
    modal.addEventListener("click", function (e) {
      /* backdrop clicks target the dialog itself; clicks inside bubble from children */
      if (e.target === modal) { closeModal(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && (modal.hasAttribute("open") || typeof modal.open !== "undefined" && modal.open)) {
      closeModal();
    }
  });

  /* ---------- Form validation (booking + contact) ---------- */
  function validateForm(form) {
    var ok = true;
    var firstBad = null;
    form.querySelectorAll(".field-item").forEach(function (item) {
      var input = item.querySelector("input, select, textarea");
      var required = input && item.hasAttribute("data-required");
      var bad = false;
      if (required) {
        var v = (input.value || "").trim();
        if (!v) { bad = true; }
        if (!bad && input.type === "tel" && !/^[+()\d\s.-]{8,16}$/.test(v)) { bad = true; }
        if (!bad && input.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { bad = true; }
      }
      item.classList.toggle("invalid", bad);
      if (bad) {
        ok = false;
        if (!firstBad) { firstBad = input; }
      }
    });
    if (firstBad) { firstBad.focus(); }
    return ok;
  }

  document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(form)) { return; }
      var success = form.querySelector(".form-success");
      var isModalForm = form.closest(".modal, dialog");
      if (success) {
        success.style.display = "block";
        if (isModalForm) {
          window.setTimeout(function () {
            form.reset();
            success.style.display = "none";
            closeModal();
          }, 1600);
        }
      } else if (isModalForm) {
        closeModal();
      }
    });
  });

  /* ---------- Pricing group tabs ---------- */
  var groupbar = document.querySelector(".groupbar");
  if (groupbar) {
    var tabs = groupbar.querySelectorAll(".grouptab");
    var groups = document.querySelectorAll(".pricegroup");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        var id = tab.getAttribute("data-group");
        groups.forEach(function (g) { g.hidden = g.id !== id; });
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq__q").forEach(function (q) {
    q.addEventListener("click", function () {
      var item = q.closest(".faq__item");
      var open = item.getAttribute("data-open") === "true";
      item.setAttribute("data-open", open ? "false" : "true");
      q.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* no-motion build: reveal-on-scroll and all transitions removed (2026-10-20) */

  /* ---------- tel: demo guard (no real calls from demo) ----------
     tel: links stay reachable — but log intent for honesty; real href kept */
})();
