(() => {
  'use strict';
  const dictionaries = window.LASA_I18N;
  const data = window.LASA_DATA;
  const allKeys = new Set([...Object.keys(dictionaries.vi), ...Object.keys(dictionaries.en)]);
  for (const key of allKeys) {
    if (['vi', 'en'].some(lang => typeof dictionaries[lang][key] !== 'string' || !dictionaries[lang][key].trim())) throw new Error(`Missing translation: ${key}`);
  }
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let language = 'vi';
  const t = (key, params = {}) => {
    if (!Object.hasOwn(dictionaries[language], key)) throw new Error(`Missing translation: ${key}`);
    return dictionaries[language][key].replace(/\{([^}]+)\}/g, (_, token) => String(params[token] ?? `{${token}}`));
  };
  const bookingModal = $('[data-booking-modal]');
  const detailModal = $('[data-detail-modal]');
  const form = $('[data-booking-form]');
  const status = $('[data-booking-status]');
  const errors = new Map();
  let demoSubmitted = false;
  let detailState = null;
  let bookingTrigger = null;
  let detailTrigger = null;
  let serviceFilter = 'all';
  let doctorFilter = 'all';
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase();
  const localDate = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const updateTranslations = (root = document) => {
    for (const el of $$('[data-i18n]', root)) el.textContent = t(el.dataset.i18n);
    for (const attribute of ['placeholder', 'alt', 'aria-label', 'title', 'content']) {
      for (const el of $$(`[data-i18n-${attribute}]`, root)) el.setAttribute(attribute, t(el.getAttribute(`data-i18n-${attribute}`)));
    }
  };
  function propagateLanguage() {
    for (const anchor of $$('a[href]')) {
      const url = new URL(anchor.getAttribute('href'), location.href);
      if (['file:', 'http:', 'https:'].includes(url.protocol) && url.origin === location.origin && url.pathname.endsWith('.html')) {
        // Query propagation also keeps language across file:// pages where storage can be isolated.
        url.searchParams.set('lang', language);
        const base = document.body.dataset.page === 'home' ? '' : '../';
        const parts = url.pathname.split('/');
        const file = parts.pop();
        const relative = file === 'index.html' ? `${base}index.html` : `${base}pages/${file}`;
        anchor.setAttribute('href', relative + url.search + url.hash);
      }
    }
    const finder = $('.finder-form');
    if (finder) {
      let hidden = $('input[name="lang"]', finder);
      if (!hidden) { hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = 'lang'; finder.append(hidden); }
      hidden.value = language;
    }
  }
  function paintErrors() {
    for (const error of $$('[data-error]')) {
      const name = error.dataset.error;
      const key = errors.get(name);
      error.hidden = !key;
      if (key) { error.dataset.i18n = key; error.textContent = t(key); }
      else { error.removeAttribute('data-i18n'); error.textContent = ''; }
      form.elements[name]?.setAttribute('aria-invalid', key ? 'true' : 'false');
    }
  }
  function applyFilters(kind) {
    const isService = kind === 'service';
    const input = $(isService ? '#service-search' : '#doctor-search');
    if (!input) return;
    const selected = isService ? serviceFilter : doctorFilter;
    const query = normalize(input.value.trim());
    let count = 0;
    for (const card of $$(`[data-${kind}-card]`)) {
      const id = isService ? card.dataset.serviceCategory : card.dataset.doctorId;
      const search = isService ? ['name', 'short', 'description'].map(field => t(`service.${id}.${field}`)).join(' ') : t(`doctor.${id}.name`);
      const show = (selected === 'all' || card.getAttribute(`data-${kind}-category`) === selected) && normalize(search).includes(query);
      card.hidden = !show;
      if (show) { count++; card.classList.add('is-visible'); }
    }
    for (const button of $$(`[data-${kind}-filter]`)) {
      const active = button.getAttribute(`data-${kind}-filter`) === selected;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    }
    $(`[data-${isService ? 'services' : 'doctors'}-empty]`).hidden = count > 0;
    $(`[data-${kind}-count]`).textContent = t(isService ? 'services.count' : 'doctors.count', { count });
  }
  function setLanguage(next) {
    if (!['vi', 'en'].includes(next)) return;
    language = next;
    document.documentElement.lang = language;
    try { localStorage.setItem('lasa-med01-language', language); } catch { /* Language changes still work without storage. */ }
    try {
      const current = new URL(location.href); current.searchParams.set('lang', language);
      history.replaceState(null, '', current.href);
    } catch { /* Some file:// hosts restrict history; stored language still works. */ }
    updateTranslations();
    for (const button of $$('[data-lang]')) button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    paintErrors();
    if (demoSubmitted) status.textContent = t('booking.demo');
    if (detailState) renderDetail();
    applyFilters('service'); applyFilters('doctor');
    propagateLanguage();
  }
  window.lasaI18n = { setLanguage, t };
  function resetBooking() {
    form.reset(); errors.clear(); paintErrors();
    status.removeAttribute('data-i18n'); status.textContent = '';
    demoSubmitted = false;
    form.elements.date.min = localDate();
    syncDoctorOptions();
  }
  function syncDoctorOptions() {
    const specialty = form.elements.service.value;
    for (const option of $$('option[data-specialty]', form.elements.doctor)) {
      const matches = !specialty || option.dataset.specialty === specialty;
      option.disabled = !matches; option.hidden = !matches;
    }
    const selected = data.doctors.find(doctor => doctor.id === form.elements.doctor.value);
    if (selected && specialty && selected.specialty !== specialty) form.elements.doctor.value = '';
  }
  function openBooking(trigger) {
    bookingTrigger = trigger.closest('[data-detail-modal]') ? detailTrigger : trigger;
    closeMenu();
    if (detailModal.open) detailModal.close();
    resetBooking();
    const doctor = data.doctors.find(item => item.id === trigger.dataset.doctor);
    const specialty = doctor?.specialty || trigger.dataset.service;
    if (specialty && data.services.some(service => service.id === specialty)) form.elements.service.value = specialty;
    syncDoctorOptions();
    if (doctor) form.elements.doctor.value = doctor.id;
    bookingModal.showModal();
    document.body.classList.add('modal-open');
    bookingModal.scrollTop = 0;
    form.elements.name.focus({ preventScroll: true });
  }
  function closeBooking() { bookingModal.close(); }
  bookingModal.addEventListener('close', () => {
    resetBooking(); document.body.classList.remove('modal-open');
    if (bookingTrigger?.isConnected && bookingTrigger.getClientRects().length) bookingTrigger.focus({ preventScroll: true });
  });
  form.elements.service.addEventListener('change', syncDoctorOptions);
  form.elements.doctor.addEventListener('change', () => {
    const doctor = data.doctors.find(item => item.id === form.elements.doctor.value);
    if (doctor) { form.elements.service.value = doctor.specialty; syncDoctorOptions(); }
  });
  function validateField(name) {
    const value = form.elements[name].value.trim();
    const contactDigits = form.elements.phone.value.replace(/[\s()+.-]/g, '');
    const selectedDoctor = data.doctors.find(item => item.id === form.elements.doctor.value);
    const valid = {
      name: value.length >= 2 && value.length <= 80 && /\p{L}/u.test(value),
      phone: /^\+?[\d\s().-]+$/.test(form.elements.phone.value.trim()) && /^\d{9,15}$/.test(contactDigits),
      service: data.services.some(service => service.id === form.elements.service.value),
      doctor: !form.elements.doctor.value || selectedDoctor?.specialty === form.elements.service.value,
      date: /^\d{4}-\d{2}-\d{2}$/.test(form.elements.date.value) && form.elements.date.value >= localDate() && !form.elements.date.validity.badInput && !form.elements.date.validity.rangeUnderflow,
      time: ['morning', 'afternoon'].includes(form.elements.time.value),
      consent: form.elements.consent.checked,
    }[name];
    if (valid) errors.delete(name); else errors.set(name, `validation.${name}`);
    return valid;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.removeAttribute('data-i18n'); status.textContent = ''; demoSubmitted = false;
    errors.clear();
    for (const name of ['name', 'phone', 'service', 'doctor', 'date', 'time', 'consent']) validateField(name);
    paintErrors();
    if (errors.size) { form.elements[errors.keys().next().value].focus(); return; }
    // Deliberately no network calls, persistent storage, telemetry or simulated API.
    form.reset(); syncDoctorOptions(); paintErrors();
    demoSubmitted = true;
    status.dataset.i18n = 'booking.demo'; status.textContent = t('booking.demo');
    status.tabIndex = -1; status.focus({ preventScroll: true });
    status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  form.addEventListener('input', event => {
    if (errors.has(event.target.name)) { validateField(event.target.name); paintErrors(); }
  });
  form.addEventListener('change', event => {
    if (errors.has(event.target.name)) { validateField(event.target.name); paintErrors(); }
  });
  function make(tag, key, className = '') {
    const el = document.createElement(tag);
    if (key) { el.dataset.i18n = key; el.textContent = t(key); }
    if (className) el.className = className;
    return el;
  }
  function renderDetail() {
    const content = $('[data-detail-content]');
    content.replaceChildren();
    const { type, id } = detailState;
    if (type === 'service') {
      content.append(make('p', 'detail.service.eye', 'eyebrow'));
      const heading = make('h2', `service.${id}.name`); heading.id = 'detail-title';
      content.append(heading, make('p', `service.${id}.description`, 'detail-body'), make('p', 'detail.service.prepare', 'detail-body'), make('p', 'detail.service.notice', 'detail-notice'));
      const button = make('button', 'detail.service.book', 'btn btn-primary');
      button.type = 'button'; button.dataset.bookingOpen = ''; button.dataset.service = id;
      content.append(button);
    } else {
      const doctor = data.doctors.find(item => item.id === id);
      content.append(make('p', 'sample', 'eyebrow'));
      const image = document.createElement('img');
      image.src = `${document.body.dataset.page === 'home' ? '' : '../'}assets/img/${doctor.image}`;
      image.dataset.i18nAlt = `doctor.${id}.alt`; image.alt = t(`doctor.${id}.alt`); image.className = 'detail-doctor-photo';
      content.append(image);
      const heading = make('h2', `doctor.${id}.name`); heading.id = 'detail-title';
      content.append(heading, make('p', `service.${doctor.specialty}.name`, 'doctor-specialty'), make('p', `doctor.${id}.bio`, 'detail-body'), make('p', 'detail.doctor.languages', 'small'), make('p', `language.${doctor.languages}`, 'detail-lang'), make('p', 'detail.doctor.notice', 'detail-notice'));
      const button = make('button', 'detail.doctor.book', 'btn btn-primary'); button.type = 'button';
      button.dataset.bookingOpen = ''; button.dataset.service = doctor.specialty; button.dataset.doctor = doctor.id;
      content.append(button);
    }
  }
  function openDetail(type, id, trigger) {
    detailState = { type, id }; detailTrigger = trigger;
    renderDetail(); detailModal.showModal(); document.body.classList.add('modal-open');
    detailModal.scrollTop = 0; $('[data-detail-close]').focus({ preventScroll: true });
  }
  detailModal.addEventListener('close', () => {
    detailState = null;
    if (!bookingModal.open) document.body.classList.remove('modal-open');
    if (!bookingModal.open && detailTrigger?.isConnected) detailTrigger.focus({ preventScroll: true });
  });
  // Native dialog supplies modal semantics and Escape; explicitly wrap Tab at browser focus boundaries.
  for (const dialog of [bookingModal, detailModal]) dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = $$('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],[tabindex]:not([tabindex="-1"])', dialog)
      .filter(element => element.getClientRects().length && element.tabIndex >= 0);
    const first = focusable[0]; const last = focusable.at(-1);
    if (!first) { event.preventDefault(); dialog.focus(); return; }
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !focusable.includes(active))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (active === last || !focusable.includes(active))) {
      event.preventDefault(); first.focus();
    }
  });
  for (const dialog of [bookingModal, detailModal]) dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  function closeMenu() {
    $('[data-mobile-menu]').hidden = true;
    $('[data-menu-toggle]').setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('click', event => {
    const booking = event.target.closest('[data-booking-open]');
    if (booking) { openBooking(booking); return; }
    if (event.target.closest('[data-booking-close]')) closeBooking();
    if (event.target.closest('[data-detail-close]')) detailModal.close();
    const lang = event.target.closest('[data-lang]');
    if (lang) setLanguage(lang.dataset.lang);
    const service = event.target.closest('[data-service-detail]');
    if (service) openDetail('service', service.dataset.serviceDetail, service);
    const doctor = event.target.closest('[data-doctor-detail]');
    if (doctor) openDetail('doctor', doctor.dataset.doctorDetail, doctor);
    if (event.target.closest('[data-menu-toggle]')) {
      const menu = $('[data-mobile-menu]'); menu.hidden = !menu.hidden;
      $('[data-menu-toggle]').setAttribute('aria-expanded', String(!menu.hidden));
    }
    if (event.target.closest('[data-mobile-menu] a')) closeMenu();
    const serviceButton = event.target.closest('[data-service-filter]');
    if (serviceButton) { serviceFilter = serviceButton.dataset.serviceFilter; applyFilters('service'); }
    const doctorButton = event.target.closest('[data-doctor-filter]');
    if (doctorButton) { doctorFilter = doctorButton.dataset.doctorFilter; applyFilters('doctor'); }
    if (event.target.closest('[data-reset-services]')) { $('#service-search').value = ''; serviceFilter = 'all'; applyFilters('service'); }
    if (event.target.closest('[data-reset-doctors]')) { $('#doctor-search').value = ''; doctorFilter = 'all'; applyFilters('doctor'); }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('[data-mobile-menu]').hidden) { closeMenu(); $('[data-menu-toggle]').focus(); }
  });
  const media = matchMedia('(min-width:991px)'); media.addEventListener('change', event => { if (event.matches) closeMenu(); });
  $('#service-search')?.addEventListener('input', () => applyFilters('service'));
  $('#doctor-search')?.addEventListener('input', () => applyFilters('doctor'));
  const params = new URLSearchParams(location.search);
  let savedLanguage = 'vi';
  try { savedLanguage = localStorage.getItem('lasa-med01-language') || 'vi'; } catch { /* No persistence available. */ }
  const queryLanguage = params.get('lang');
  setLanguage(['vi', 'en'].includes(queryLanguage) ? queryLanguage : savedLanguage);
  const selectedSpecialty = params.get('specialty');
  if (document.body.dataset.page === 'services' && data.services.some(service => service.id === selectedSpecialty)) {
    serviceFilter = selectedSpecialty; applyFilters('service');
  }
  form.elements.date.min = localDate();
  document.documentElement.classList.add('js-ready');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }, { threshold: 0.06 });
    for (const element of $$('.reveal')) observer.observe(element);
  } else for (const element of $$('.reveal')) element.classList.add('is-visible');
})();
