// Prototype interactions only: mobile nav, waitlist forms (validation, no data sent), journal filter.
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setOpen = (open) => { toggle.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  // Quick email form (hero, CTA bands)
  document.querySelectorAll('.js-quick-form').forEach((form) => {
    const msg = document.getElementById(form.querySelector('input').getAttribute('aria-describedby'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const ok = isEmail(input.value);
      input.setAttribute('aria-invalid', String(!ok));
      msg.className = `form-msg ${ok ? 'is-ok' : 'is-error'}`;
      msg.textContent = ok ? 'Đã giữ chỗ cho bạn (bản mẫu — chưa gửi dữ liệu).' : 'Email chưa đúng định dạng, ví dụ: ten@gmail.com';
      if (ok) form.reset(); else input.focus();
    });
  });

  // Full waitlist ticket form
  const wl = document.getElementById('waitlist-form');
  if (wl) {
    wl.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = wl.elements.email;
      const consent = wl.elements.consent;
      const emailOk = isEmail(email.value);
      email.setAttribute('aria-invalid', String(!emailOk));
      document.getElementById('w-email-error').textContent = emailOk ? '' : 'Vui lòng nhập email hợp lệ.';
      document.getElementById('w-consent-error').textContent = consent.checked ? '' : 'Vui lòng đồng ý nhận email để vào danh sách chờ.';
      const status = document.getElementById('w-status');
      if (!emailOk) { status.hidden = true; email.focus(); return; }
      if (!consent.checked) { status.hidden = true; consent.focus(); return; }
      status.hidden = false;
      status.focus();
      wl.reset();
    });
  }

  // Journal filter
  const chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    const cards = document.querySelectorAll('.board .teaser');
    const empty = document.getElementById('empty-state');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      cards.forEach((card) => {
        const match = chip.dataset.filter === 'all' || card.dataset.topic === chip.dataset.filter;
        card.hidden = !match;
        if (match) shown++;
      });
      empty.hidden = shown > 0;
    }));
  }
});
