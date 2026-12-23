const RATES = {
  t08: { night: 1450000, hour: 320000 },
  t19: { night: 1850000, hour: 380000 },
  t24: { night: 1950000, hour: 390000 },
  t26: { night: 2350000, hour: 440000 },
  t29: { night: 2900000, hour: 520000 }
};
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
let LANG = 'vi';
let MODE = 'night';

function save() { try { localStorage.setItem('tram-lang', LANG); } catch (e) { } }
function load() { try { LANG = localStorage.getItem('tram-lang') === 'en' ? 'en' : 'vi'; } catch (e) { } }

function applyLang() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'vi';
  $$('[data-vi]').forEach(el => {
    const v = el.getAttribute('data-vi'), e = el.getAttribute('data-en');
    if (LANG === 'en') { if (e) el.textContent = e; } else if (v) el.textContent = v;
  });
  $$('img[data-alt-vi]').forEach(img => {
    const alt = LANG === 'en' ? img.getAttribute('data-alt-en') : img.getAttribute('data-alt-vi');
    if (alt) img.alt = alt;
  });
  const t = document.querySelector('title[data-alt-vi]');
  if (t) t.textContent = t.getAttribute(LANG === 'en' ? 'data-alt-en' : 'data-alt-vi');
  const btn = $('.langbtn span');
  if (btn) btn.textContent = LANG === 'en' ? 'VI' : 'EN';
  recalc();
}

function initLang() {
  load();
  applyLang();
  $$('.langbtn').forEach(b => b.addEventListener('click', () => {
    LANG = LANG === 'en' ? 'vi' : 'en';
    save();
    applyLang();
  }));
}

function initBurger() {
  $$('[data-burger]').forEach(b => {
    const drawer = $('.drawer');
    if (!drawer) return;
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      drawer.hidden = open;
    });
    $$('a', drawer).forEach(a => a.addEventListener('click', () => {
      b.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    }));
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100) { b.setAttribute('aria-expanded', 'false'); drawer.hidden = true; }
    });
  });
}

function isoPlus(days) {
  const d = new Date(Date.now() + days * 86400000);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function setMode(m) {
  MODE = m;
  $$('[data-mbtn]').forEach(b => {
    const on = b.getAttribute('data-mbtn') === m;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const nb = $('[data-nightblock]'), hb = $('[data-hourblock]');
  if (nb) { nb.hidden = m === 'hour'; }
  if (hb) { hb.hidden = m !== 'hour'; }
}

function recalc() {
  const totalEl = $('[data-total]');
  const form = $('#bookform');
  if (!totalEl || !form) return;
  const r = RATES[form.room.value];
  if (!r) { totalEl.textContent = '—'; return; }
  const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN') + '₫';
  if (MODE === 'hour') {
    totalEl.textContent = fmt(r.hour);
    return;
  }
  const nl = Math.max(0, parseInt(form.nights.value, 10) || 0);
  totalEl.textContent = nl > 0 ? fmt(Math.min(nl, 7) * r.night) : '—';
}

function selectRoom(value) {
  const form = $('#bookform');
  if (form && RATES[value]) form.room.value = value;
}

function prefillDates() {
  const form = $('#bookform');
  if (!form) return;
  const min = isoPlus(0), max = isoPlus(14);
  [form.in, form.day].forEach(inp => {
    if (inp) { inp.min = min; inp.max = max; if (!inp.value) inp.value = min; }
  });
  if (MODE === 'hour' && form.nights) form.nights.value = '1';
}

function initSheet() {
  const dlg = $('.sheet');
  if (!dlg) return;
  $$('[data-book]').forEach(btn => btn.addEventListener('click', () => {
    setMode(btn.getAttribute('data-mode') === 'hour' ? 'hour' : 'night');
    const room = btn.getAttribute('data-room');
    if (room) selectRoom(room);
    if (btn.getAttribute('data-mode') === 'group') {
      selectRoom('t26');
      const form = $('#bookform');
      if (form && !form.note.value) form.note.value = LANG === 'en' ? 'Group booking' : 'Đoàn công tác';
    }
    prefillDates();
    recalc();
    if (!dlg.open) dlg.showModal();
  }));
  $$('[data-close]', dlg).forEach(x => x.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $$('[data-mbtn]').forEach(b => b.addEventListener('click', () => {
    setMode(b.getAttribute('data-mbtn'));
    recalc();
  }));
}

function initForm() {
  const form = $('#bookform');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('[data-msg]');
    if (!msg) return;
    const vi = LANG === 'vi';
    $$('.bad', form).forEach(x => x.classList.remove('bad'));
    const list = [];
    [form.in, form.day].forEach(inp => {
      if (inp && inp.offsetParent !== null && !inp.value) { inp.classList.add('bad'); list.push(inp); }
    });
    if (!form.name.value.trim()) { form.name.classList.add('bad'); list.push(form.name); }
    const ph = form.phone.value.replace(/[()\s\-]/g, '');
    if (!/^\+?[0-9]{8,15}$/.test(ph)) { form.phone.classList.add('bad'); list.push(form.phone); }
    if (!form.agree.checked) { form.agree.classList.add('bad'); list.push(form.agree); }
    msg.classList.remove('ok');
    if (list.length) {
      msg.textContent = vi ? 'Còn thiếu thông tin ở mục tô đỏ.' : 'Missing or invalid fields in red.';
      return;
    }
    msg.textContent = vi
      ? 'Đã ghi nhận (bản mẫu). Quầy sẽ gọi số này để xác nhận, không trừ tiền.'
      : 'Noted (demo). The desk will call this number to confirm — nothing is charged.';
    msg.classList.add('ok');
  });
  form.addEventListener('input', e => { if (e.target.classList.contains('bad')) e.target.classList.remove('bad'); });
  form.addEventListener('change', recalc);
  form.addEventListener('input', recalc);
}

function initContact() {
  const form = $('#contactform');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('[data-msg]', form);
    if (!msg) return;
    const vi = LANG === 'vi';
    $$('.bad', form).forEach(x => x.classList.remove('bad'));
    const list = [];
    if (!form.name.value.trim()) { form.name.classList.add('bad'); list.push(form.name); }
    const ph = form.phone.value.replace(/[()\s\-]/g, '');
    if (!/^\+?[0-9]{8,15}$/.test(ph)) { form.phone.classList.add('bad'); list.push(form.phone); }
    if (!form.content.value.trim()) { form.content.classList.add('bad'); list.push(form.content); }
    if (form.email.value && !/^\S+@\S+\.\S+$/.test(form.email.value)) {
      form.email.classList.add('bad'); list.push(form.email);
    }
    msg.classList.remove('ok');
    if (list.length) {
      msg.textContent = vi ? 'Còn thiếu thông tin ở mục tô đỏ.' : 'Missing or invalid fields in red.';
      return;
    }
    msg.textContent = vi
      ? 'Đã nhận (bản mẫu). Quầy gọi lại trong ngày làm việc.'
      : 'Received (demo). The desk will call back the same day.';
    msg.classList.add('ok');
  });
  form.addEventListener('input', e => { if (e.target.classList.contains('bad')) e.target.classList.remove('bad'); });
}

function boot() {
  initLang();
  initBurger();
  initSheet();
  initForm();
  initContact();
  recalc();
}
document.addEventListener('DOMContentLoaded', boot);
