/* Nha khoa Shizuka — main.js (tĩnh, không framework, không backend) */
(function () {
  'use strict';

  var LANG_KEY = 'shizuka-lang';
  var lang = 'vi';
  try { lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi'; } catch (e) {}
  function t(vi, en) { return lang === 'en' ? en : vi; }

  /* Dịch vụ dùng chung: form đặt lịch + sơ đồ răng (giá minh hoạ) */
  var SERVICES = [
    ['chua-ro', 'Chưa rõ, cần bác sĩ tư vấn', 'Not sure yet, need advice'],
    ['kham', 'Khám & tư vấn', 'Check-up & consultation'],
    ['cao-voi', 'Cạo vôi, đánh bóng', 'Scale & polish'],
    ['tram', 'Trám răng, điều trị tủy', 'Fillings & root canal'],
    ['rang-khon', 'Nhổ răng khôn', 'Wisdom tooth removal'],
    ['chinh-nha', 'Niềng răng (mắc cài / khay trong)', 'Braces / clear aligners'],
    ['implant', 'Trồng răng implant', 'Dental implants'],
    ['tay-trang', 'Tẩy trắng răng', 'Teeth whitening'],
    ['rang-su', 'Răng sứ, mặt dán veneer', 'Crowns & veneers']
  ];
  /* SĐT Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx, cho phép dấu cách/chấm */
  var PHONE = '(0|[+]84)[ .]?[0-9]{2,3}([ .]?[0-9]{3}){2}[0-9]?';

  /* ---------- Ngôn ngữ ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-vi]').forEach(function (el) {
      el.innerHTML = el.getAttribute('data-' + lang);
    });
    document.querySelectorAll('[data-alt-vi]').forEach(function (el) {
      el.alt = el.getAttribute('data-alt-' + lang);
    });
    document.querySelectorAll('[data-ph-vi]').forEach(function (el) {
      el.placeholder = el.getAttribute('data-ph-' + lang);
    });
    document.querySelectorAll('[data-aria-vi]').forEach(function (el) {
      el.setAttribute('aria-label', el.getAttribute('data-aria-' + lang));
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    if (window.renderNote) window.renderNote();
  }

  /* ---------- Form đặt lịch: tạo một lần, mọi nút CTA đều mở cùng một dialog ---------- */
  function buildDialog() {
    var opts = SERVICES.map(function (s) {
      return '<option value="' + s[0] + '" data-vi="' + s[1] + '" data-en="' + s[2] + '">' + s[1] + '</option>';
    }).join('');
    var d = document.createElement('dialog');
    d.className = 'book';
    d.setAttribute('aria-labelledby', 'bookTitle');
    d.innerHTML =
      '<div class="book__bar"><span><span class="jp" lang="ja">受付</span><span data-vi="Phiếu hẹn khám" data-en="Appointment slip">Phiếu hẹn khám</span></span>' +
      '<button type="button" class="book__close" data-aria-vi="Đóng" data-aria-en="Close" aria-label="Đóng">×</button></div>' +
      '<div class="book__in">' +
      '<div class="book__form-wrap">' +
      '<h2 id="bookTitle" data-vi="Đặt lịch khám" data-en="Book an appointment">Đặt lịch khám</h2>' +
      '<p class="book__sub" data-vi="Điền vài dòng, lễ tân sẽ gọi lại xác nhận giờ trong ngày làm việc." data-en="Fill in a few lines and our front desk will call to confirm within the working day.">Điền vài dòng, lễ tân sẽ gọi lại xác nhận giờ trong ngày làm việc.</p>' +
      '<form class="form" novalidate>' +
      field('bkName', 'Họ và tên', 'Full name', '<input id="bkName" name="name" autocomplete="name" required data-ph-vi="Nguyễn Văn A" data-ph-en="e.g. Anna Tran">', true, false) +
      field('bkPhone', 'Số điện thoại', 'Phone number', '<input id="bkPhone" name="phone" type="tel" autocomplete="tel" required pattern="' + PHONE + '" data-ph-vi="Ví dụ: 0912 345 678" data-ph-en="e.g. 0912 345 678 or +84 912 345 678">', true, false) +
      field('bkService', 'Dịch vụ mong muốn', 'Service', '<select id="bkService" name="service" required>' + opts + '</select>', true, true) +
      field('bkDate', 'Ngày mong muốn', 'Preferred date', '<input id="bkDate" name="date" type="date" required>', true, false) +
      field('bkTime', 'Giờ mong muốn', 'Preferred time', '<input id="bkTime" name="time" type="time" min="08:00" max="19:30" step="900" required>', true, false) +
      field('bkEmail', 'Email (không bắt buộc)', 'Email (optional)', '<input id="bkEmail" name="email" type="email" autocomplete="email">', false, true) +
      field('bkNote', 'Ghi chú (không bắt buộc)', 'Note (optional)', '<textarea id="bkNote" name="note" rows="2" data-ph-vi="Ví dụ: răng ê buốt khi uống lạnh" data-ph-en="e.g. sensitive to cold drinks"></textarea>', false, true) +
      '<div class="f f--full f--check"><input id="bkAgree" name="agree" type="checkbox" required><label for="bkAgree"><span data-vi="Tôi đồng ý để phòng khám dùng thông tin này để liên hệ xác nhận lịch hẹn." data-en="I agree the clinic may use these details to contact me about this appointment.">Tôi đồng ý để phòng khám dùng thông tin này để liên hệ xác nhận lịch hẹn.</span> <span class="req" aria-hidden="true">*</span></label><span class="err" aria-live="polite"></span></div>' +
      '</form>' +
      '<div class="book__foot"><small data-vi="Bản demo giao diện: form không gửi dữ liệu đi đâu." data-en="Layout demo: this form does not send data anywhere.">Bản demo giao diện: form không gửi dữ liệu đi đâu.</small>' +
      '<button type="button" class="btn btn--shu book__submit" data-vi="Gửi đặt lịch" data-en="Send booking">Gửi đặt lịch</button></div>' +
      '</div>' +
      '<div class="done" hidden aria-live="polite">' +
      '<div class="hanko" aria-hidden="true">受</div>' +
      '<h2 data-vi="Đã ghi nhận phiếu hẹn (demo)" data-en="Request noted (demo)">Đã ghi nhận phiếu hẹn (demo)</h2>' +
      '<p class="book__sub" data-vi="Đây là bản demo nên chưa có lịch hẹn thật. Khi triển khai, lễ tân sẽ gọi lại để xác nhận." data-en="This is a demo, so no real appointment was made. In production, the front desk would call you to confirm.">Đây là bản demo nên chưa có lịch hẹn thật.</p>' +
      '<dl class="done__list"></dl>' +
      '<div class="book__foot"><span></span><button type="button" class="btn book__again" data-vi="Đóng" data-en="Close">Đóng</button></div>' +
      '</div></div>';
    document.body.appendChild(d);
    return d;
  }
  function field(id, vi, en, control, req, full) {
    return '<div class="f' + (full ? ' f--full' : '') + '"><label for="' + id + '"><span data-vi="' + vi + '" data-en="' + en + '">' + vi + '</span>' +
      (req ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>' + control +
      '<span class="err" aria-live="polite"></span></div>';
  }

  function initBooking() {
    var d = buildDialog();
    var form = d.querySelector('form');
    var formWrap = d.querySelector('.book__form-wrap');
    var done = d.querySelector('.done');
    var trigger = null;

    function open(btn) {
      trigger = btn;
      formWrap.hidden = false; done.hidden = true; done.classList.remove('is-on');
      if (btn && btn.dataset.service) form.service.value = btn.dataset.service;
      var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
      form.date.min = today.toISOString().slice(0, 10);
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
      form.name.focus();
    }
    function close() { d.close ? d.close() : d.removeAttribute('open'); }
    d.addEventListener('close', function () { if (trigger) trigger.focus(); });
    d.addEventListener('click', function (e) { if (e.target === d) close(); });
    d.querySelector('.book__close').addEventListener('click', close);
    d.querySelector('.book__again').addEventListener('click', close);

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.js-book');
      if (btn) { e.preventDefault(); open(btn); }
    });

    function check(el) {
      var msg = '';
      if (el.validity.valueMissing) msg = el.type === 'checkbox'
        ? t('Vui lòng đánh dấu đồng ý.', 'Please tick to agree.')
        : t('Vui lòng điền mục này.', 'Please fill in this field.');
      else if (el.validity.patternMismatch) msg = t('Số điện thoại chưa đúng, ví dụ 0912 345 678.', 'Please enter a valid phone number, e.g. 0912 345 678.');
      else if (el.validity.typeMismatch) msg = t('Email chưa đúng định dạng.', 'Please enter a valid email.');
      else if (el.validity.rangeUnderflow || el.validity.rangeOverflow) msg = el.type === 'date'
        ? t('Hãy chọn ngày từ hôm nay trở đi.', 'Please choose today or a later date.')
        : t('Phòng khám nhận lịch 08:00–19:30.', 'We take bookings 08:00–19:30.');
      var f = el.closest('.f');
      f.classList.toggle('is-err', !!msg);
      f.querySelector('.err').textContent = msg;
      el.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    }
    form.addEventListener('input', function (e) { if (e.target.closest('.f.is-err')) check(e.target); });

    d.querySelector('.book__submit').addEventListener('click', function () {
      var first = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!check(el) && !first) first = el;
      });
      if (first) { first.focus(); return; }
      var svc = form.service.options[form.service.selectedIndex].textContent;
      var rows = [
        [t('Họ tên', 'Name'), form.name.value],
        [t('Điện thoại', 'Phone'), form.phone.value],
        [t('Dịch vụ', 'Service'), svc],
        [t('Thời gian', 'When'), form.date.value.split('-').reverse().join('/') + ' · ' + form.time.value]
      ];
      var dl = done.querySelector('dl');
      dl.innerHTML = '';
      rows.forEach(function (r) {
        var row = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = r[0];
        var dd = document.createElement('dd'); dd.textContent = r[1];
        row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
      });
      form.reset();
      formWrap.hidden = true; done.hidden = false;
      requestAnimationFrame(function () { done.classList.add('is-on'); });
      d.querySelector('.book__again').focus();
    });
  }

  /* ---------- Sơ đồ răng: chọn răng → ghi chú bác sĩ + dịch vụ gợi ý ---------- */
  var ZONES = {
    incisor: { vi: 'Răng cửa', en: 'Incisor', svc: 'rang-su',
      cvi: 'Răng xỉn màu, mẻ, thưa — muốn đều và sáng hơn.', cen: 'Stained, chipped or gapped teeth you want brighter and even.',
      pvi: 'Tẩy trắng từ 1.800.000 ₫ · veneer từ 6.000.000 ₫/răng', pen: 'Whitening from 1,800,000 ₫ · veneers from 6,000,000 ₫/tooth' },
    canine: { vi: 'Răng nanh', en: 'Canine', svc: 'chinh-nha',
      cvi: 'Răng nanh mọc lệch, khấp khểnh — thường là dấu hiệu cần chỉnh nha.', cen: 'Crooked or high canines — a common sign you may need orthodontics.',
      pvi: 'Niềng mắc cài từ 30.000.000 ₫ · khay trong từ 70.000.000 ₫', pen: 'Braces from 30,000,000 ₫ · clear aligners from 70,000,000 ₫' },
    premolar: { vi: 'Răng tiền hàm', en: 'Premolar', svc: 'tram',
      cvi: 'Sâu kẽ, ê buốt khi ăn ngọt hoặc uống lạnh.', cen: 'Decay between teeth, sensitivity to sweets or cold drinks.',
      pvi: 'Trám từ 300.000 ₫/răng · điều trị tủy từ 1.200.000 ₫', pen: 'Fillings from 300,000 ₫/tooth · root canal from 1,200,000 ₫' },
    molar: { vi: 'Răng hàm', en: 'Molar', svc: 'implant',
      cvi: 'Mất răng hàm lâu ngày khiến ăn nhai lệch một bên.', cen: 'A missing molar makes you chew on one side over time.',
      pvi: 'Implant trọn gói từ 18.000.000 ₫/răng', pen: 'Implant with crown from 18,000,000 ₫/tooth' },
    wisdom: { vi: 'Răng khôn', en: 'Wisdom tooth', svc: 'rang-khon',
      cvi: 'Mọc lệch, sưng lợi trùm, đau lan lên mang tai.', cen: 'Impacted, swollen gum flap, pain spreading towards the ear.',
      pvi: 'Nhổ răng khôn từ 1.500.000 ₫', pen: 'Wisdom tooth removal from 1,500,000 ₫' }
  };
  function zoneOf(n) {
    var d = n % 10;
    return d <= 2 ? 'incisor' : d === 3 ? 'canine' : d <= 5 ? 'premolar' : d <= 7 ? 'molar' : 'wisdom';
  }
  function svcName(key) {
    var s = SERVICES.filter(function (x) { return x[0] === key; })[0];
    return lang === 'en' ? s[2] : s[1];
  }

  function initChart() {
    var upper = document.getElementById('jawUpper');
    var lower = document.getElementById('jawLower');
    if (!upper) return;
    var rows = [[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
                [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]];
    var current = 13;
    [upper, lower].forEach(function (jaw, i) {
      rows[i].forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'tooth';
        b.dataset.tooth = n;
        b.dataset.zone = zoneOf(n);
        b.innerHTML = '<span>' + n + '</span>';
        jaw.appendChild(b);
      });
    });
    var teeth = document.querySelectorAll('.tooth');
    function select(n) {
      current = n;
      teeth.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.tooth === n)); });
      window.renderNote();
    }
    window.renderNote = function () {
      var z = ZONES[zoneOf(current)];
      teeth.forEach(function (b) {
        var zz = ZONES[b.dataset.zone];
        b.setAttribute('aria-label', t('Răng số ', 'Tooth ') + b.dataset.tooth + ' — ' + (lang === 'en' ? zz.en : zz.vi));
      });
      document.getElementById('noteTooth').textContent = current + ' · ' + (lang === 'en' ? z.en : z.vi) + ', ' +
        (current < 30 ? t('hàm trên', 'upper jaw') : t('hàm dưới', 'lower jaw'));
      document.getElementById('noteConcern').textContent = lang === 'en' ? z.cen : z.cvi;
      document.getElementById('noteSvc').textContent = svcName(z.svc);
      document.getElementById('notePrice').textContent = lang === 'en' ? z.pen : z.pvi;
      document.getElementById('noteBook').dataset.service = z.svc;
    };
    document.querySelector('.chart__map').addEventListener('click', function (e) {
      var b = e.target.closest('.tooth');
      if (b) return select(+b.dataset.tooth);
      var z = e.target.closest('[data-pick]');
      if (z) select(+z.dataset.pick);
    });
    select(current);
  }

  /* ---------- Form "gọi lại cho tôi" ở hero (demo, không gửi đi) ---------- */
  function initCallback() {
    var re = new RegExp('^' + PHONE + '$');
    document.querySelectorAll('.js-callback').forEach(function (form) {
      var msg = form.querySelector('.callback__msg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = form.elements.name, phone = form.elements.phone;
        var badName = !name.value.trim(), badPhone = !re.test(phone.value.trim());
        name.classList.toggle('is-err', badName); phone.classList.toggle('is-err', badPhone);
        name.setAttribute('aria-invalid', String(badName)); phone.setAttribute('aria-invalid', String(badPhone));
        msg.classList.remove('is-ok', 'is-err');
        if (badName || badPhone) {
          msg.textContent = badName ? t('Vui lòng nhập họ tên.', 'Please enter your name.')
            : t('Số điện thoại chưa đúng, ví dụ 0912 345 678.', 'Please enter a valid phone number, e.g. 0912 345 678.');
          msg.classList.add('is-err');
          (badName ? name : phone).focus();
          return;
        }
        msg.textContent = t('Đã ghi nhận (demo): khi triển khai, tư vấn viên sẽ gọi lại số ', 'Noted (demo): in production, an adviser would call back ') + phone.value.trim() + '.';
        msg.classList.add('is-ok');
        form.reset();
      });
    });
  }

  /* ---------- Thanh kéo trước / sau ---------- */
  function initCompare() {
    document.querySelectorAll('.ba__range').forEach(function (r) {
      var frame = r.closest('.ba__frame');
      r.addEventListener('input', function () { frame.style.setProperty('--pos', r.value + '%'); });
    });
  }

  /* ---------- Khởi động ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initBooking();
    initChart();
    initCallback();
    initCompare();
    applyLang();

    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () {
        lang = b.dataset.lang;
        try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
        applyLang();
      });
    });

    var burger = document.querySelector('.burger');
    var nav = document.getElementById('nav');
    if (burger) burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });
  });
})();
