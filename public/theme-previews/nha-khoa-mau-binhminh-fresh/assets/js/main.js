/* Nha Khoa Bình Minh — main.js (zero-motion, VI/EN, booking modal, drawer) */
(function () {
  'use strict';

  var LS_KEY = 'binhminh-lang';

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
    var modal = document.getElementById('booking');
    if (modal && modal.open) {
      var t = modal.querySelector('.modal__title');
      if (t) t.textContent = t.getAttribute('data-' + lang);
    }
  }

  langButtons.forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.dataset.lang); });
  });

  var saved = null;
  try { saved = localStorage.getItem(LS_KEY); } catch (e) { /* no-op */ }
  applyLang(saved === 'en' ? 'en' : 'vi');

  /* ---------- Booking modal ---------- */
  var modal = document.getElementById('booking');
  var openers = Array.prototype.slice.call(document.querySelectorAll('[data-open-booking]'));

  function openBooking() {
    if (modal) modal.showModal();
  }
  function closeBooking() {
    if (modal) modal.close();
  }

  openers.forEach(function (b) { b.addEventListener('click', openBooking); });

  if (modal) {
    modal.querySelector('.modal__close').addEventListener('click', closeBooking);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeBooking();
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

  /* ---------- Forms (booking + contact, demo) ---------- */
  Array.prototype.slice.call(document.querySelectorAll('form .form-success')).forEach(function (success) {
    var form = success.closest('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('.field[data-required]').forEach(function (f) {
        var input = f.querySelector('input, select, textarea');
        var bad = !input.value.trim();
        f.setAttribute('data-invalid', String(bad));
        if (bad) ok = false;
      });
      if (ok) {
        success.setAttribute('data-show', 'true');
        form.reset();
      } else {
        success.setAttribute('data-show', 'false');
      }
    });
  });
})();
