/* Nha Khoa An Nhiên — main.js (VI/EN, booking dialog, tabs, forms) */
(function () {
  'use strict';

  var LS_KEY = 'annhien-lang';

  /* ---------- Language toggle ---------- */
  var html = document.documentElement;
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('.lang button'));

  function applyLang(lang) {
    html.lang = lang;
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* no-op */ }
    langButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    document.querySelectorAll('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
  }

  langButtons.forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.dataset.lang); });
  });

  var saved = null;
  try { saved = localStorage.getItem(LS_KEY); } catch (e) { /* no-op */ }
  applyLang(saved === 'en' ? 'en' : 'vi');

  /* ---------- Booking dialog ---------- */
  var modal = document.getElementById('booking');
  var openers = Array.prototype.slice.call(document.querySelectorAll('[data-open-booking]'));

  openers.forEach(function (b) {
    b.addEventListener('click', function () { if (modal) modal.showModal(); });
  });

  if (modal) {
    modal.querySelector('.modal__close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.close();
    });
  }

  /* ---------- Drawer (mobile nav) ---------- */
  var drawer = document.getElementById('drawer');
  var burger = document.querySelector('.burger');
  if (drawer) {
    if (burger) burger.addEventListener('click', function () { drawer.showModal(); });
    drawer.querySelector('.drawer__close').addEventListener('click', function () { drawer.close(); });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) drawer.close();
    });
  }

  /* ---------- Service tabs ---------- */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.tab-panel'));

  function activateTab(id) {
    tabButtons.forEach(function (b) {
      b.setAttribute('aria-selected', String(b.id === id));
    });
    panels.forEach(function (p) {
      p.classList.toggle('is-active', p.id === id.replace('tab-', 'panel-'));
    });
  }

  tabButtons.forEach(function (b) {
    b.addEventListener('click', function () { activateTab(b.id); });
  });

  /* ---------- Forms (booking + contact, demo) ---------- */
  Array.prototype.slice.call(document.querySelectorAll('form')).forEach(function (form) {
    var success = form.querySelector('.form-success');
    if (!success) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('.form-field[data-required]').forEach(function (field) {
        var input = field.querySelector('input, select, textarea');
        var bad = !input.value.trim();
        field.classList.toggle('has-error', bad);
        if (bad) ok = false;
      });
      if (ok) {
        success.classList.add('is-visible');
        form.reset();
      } else {
        success.classList.remove('is-visible');
      }
    });
  });

  /* ---------- Footer year ---------- */
  Array.prototype.slice.call(document.querySelectorAll('[data-year]')).forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
