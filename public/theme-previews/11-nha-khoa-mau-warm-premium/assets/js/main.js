/* Aurora Dental — mau-warm-premium · demo behaviour
   (language switch, mobile nav, booking dialog, reveal-on-scroll) */
(function () {
  "use strict";

  var doc = document;
  doc.documentElement.classList.add("js");

  /* ----------------------------------------------------------
     1. Language switch (VI / EN) — full-text via data-vi/data-en
     ---------------------------------------------------------- */
  var DEFAULT_LANG = "vi";
  var LS_KEY = "aurora-lang";

  function readStoredLang() {
    try {
      var v = window.localStorage.getItem(LS_KEY);
      return (v === "vi" || v === "en") ? v : null;
    } catch (e) { return null; }
  }

  function storeLang(lang) {
    try { window.localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  var currentLang = readStoredLang() || DEFAULT_LANG;

  /* Localised string dictionary for JS-built UI (booking dialog) */
  var dict = {
    vi: {
      bookingTitle: "Đặt lịch hẹn",
      bookingIntro: "Điền vài dòng thông tin, phòng khám sẽ giữ chỗ và gọi lại xác nhận. Dòng có * là bắt buộc.",
      nameLabel: "Họ tên",
      namePh: "Nguyễn Văn An",
      phoneLabel: "Số điện thoại",
      phonePh: "090 123 4567",
      serviceLabel: "Dịch vụ mong muốn",
      servicePh: "Chọn dịch vụ…",
      serviceOther: "Dịch vụ khác / chưa rõ",
      dateLabel: "Ngày mong muốn",
      timeLabel: "Khung giờ",
      timeMo: "Sáng (08:00 – 12:00)",
      timeAf: "Chiều (13:00 – 17:00)",
      timeEv: "Tối (17:00 – 20:00)",
      timePH: "Chọn khung giờ…",
      noteLabel: "Ghi chú (không bắt buộc)",
      notePh: "Ví dụ: 2 người lớn + 1 bé 6 tuổi…",
      submit: "Gửi yêu cầu (demo)",
      demoFlag: "* Bản demo — yêu cầu không được gửi đi đâu cả.",
      errName: "Vui lòng nhập họ tên.",
      errPhone: "Vui lòng nhập số điện thoại hợp lệ (8–15 chữ số).",
      errService: "Vui lòng chọn dịch vụ.",
      errDate: "Vui lòng chọn ngày mong muốn.",
      errTime: "Vui lòng chọn khung giờ.",
      okTitle: "Đã ghi nhận yêu cầu (demo)",
      okText: "Phải là bản thật, phòng khám sẽ gọi lại trong giờ làm việc để xác nhận giờ hẹn. Đây chỉ là demo giao diện.",
      close: "Đóng",
      closeAria: "Đóng form đặt lịch"
    },
    en: {
      bookingTitle: "Book an appointment",
      bookingIntro: "A few details are all we need — the clinic will hold a spot and call you back. Fields marked * are required.",
      nameLabel: "Full name",
      namePh: "Nguyen Van An",
      phoneLabel: "Phone number",
      phonePh: "090 123 4567",
      serviceLabel: "Preferred service",
      servicePh: "Choose a service…",
      serviceOther: "Other / not sure yet",
      dateLabel: "Preferred date",
      timeLabel: "Time of day",
      timeMo: "Morning (08:00 – 12:00)",
      timeAf: "Afternoon (13:00 – 17:00)",
      timeEv: "Evening (17:00 – 20:00)",
      timePH: "Choose a time…",
      noteLabel: "Notes (optional)",
      notePh: "e.g. 2 adults + a 6-year-old…",
      submit: "Send request (demo)",
      demoFlag: "* Layout demo — the request is not sent anywhere.",
      errName: "Please enter your name.",
      errPhone: "Please enter a valid phone number (8–15 digits).",
      errService: "Please choose a service.",
      errDate: "Please choose a preferred date.",
      errTime: "Please choose a time slot.",
      okTitle: "Request “received” (demo)",
      okText: "The real clinic would call back within working hours to confirm. This is a layout demo only.",
      close: "Close",
      closeAria: "Close booking form"
    }
  };

  var serviceOptions = {
    vi: ["Khám và tư vấn (0 ₫)", "Cạo vôi và làm sạch", "Trám răng", "Tẩy trắng", "Chỉnh nha / niềng", "Implant", "Răng sứ / thẩm mỹ", "Nha khoa trẻ em", "Khẩn cấp răng miệng"],
    en: ["Exam and consultation (0 ₫)", "Scaling and cleaning", "Filling", "Whitening", "Orthodontics / braces", "Implants", "Veneers / aesthetics", "Children's dentistry", "Dental emergency"]
  };

  function setAttr(el, name, value) {
    if (value !== null && value !== undefined) { el.setAttribute(name, value); }
  }

  function applyLanguage(lang, initial) {
    document.documentElement.lang = lang;
    var nodes = doc.querySelectorAll("[data-vi]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var vi = el.getAttribute("data-vi");
      var en = el.getAttribute("data-en");
      if ((lang === "vi" && vi !== null) || (lang === "en" && en !== null)) {
        el.textContent = lang === "vi" ? vi : en;
      }
    }

    /* Translated attributes: data-vi-<attr> / data-en-<attr> */
    var attrNodes = doc.querySelectorAll("[data-vi-alt],[data-en-alt],[data-vi-placeholder],[data-en-placeholder],[data-vi-aria-label],[data-en-aria-label]");
    for (var j = 0; j < attrNodes.length; j++) {
      var a = attrNodes[j];
      if (a.hasAttribute("data-vi-alt")) setAttr(a, "alt", lang === "vi" ? a.getAttribute("data-vi-alt") : a.getAttribute("data-en-alt"));
      if (a.hasAttribute("data-vi-placeholder")) setAttr(a, "placeholder", lang === "vi" ? a.getAttribute("data-vi-placeholder") : a.getAttribute("data-en-placeholder"));
      if (a.hasAttribute("data-vi-aria-label")) setAttr(a, "aria-label", lang === "vi" ? a.getAttribute("data-vi-aria-label") : a.getAttribute("data-en-aria-label"));
    }

    /* Lang switch buttons */
    var btns = doc.querySelectorAll(".lang-btn");
    for (var k = 0; k < btns.length; k++) {
      var active = btns[k].getAttribute("data-lang") === lang;
      btns[k].classList.toggle("is-active", active);
      btns[k].setAttribute("aria-pressed", active ? "true" : "false");
    }

    if (!initial) { storeLang(lang); }
    if (dialog) { refreshDialogLanguage(); }
  }

  var langSwitch = doc.querySelectorAll(".lang-btn");
  for (var s = 0; s < langSwitch.length; s++) {
    langSwitch[s].addEventListener("click", function () {
      var lang = this.getAttribute("data-lang");
      if (lang !== currentLang) {
        currentLang = lang;
        applyLanguage(lang, false);
      }
    });
  }

  /* ----------------------------------------------------------
     2. Mobile nav
     ---------------------------------------------------------- */
  var navToggle = doc.getElementById("navToggle");
  var mainNav = doc.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
    });
    mainNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mainNav.classList.contains("is-open")) {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ----------------------------------------------------------
     3. Booking dialog (built once, localised, demo-only)
     ---------------------------------------------------------- */
  var dialog = null;
  var dialogLangs = {
    form: null, fields: null, confirm: null, submitBtn: null,
    name: null, phone: null, service: null, date: null, time: null, note: null
  };

  function buildDialog() {
    var dlg = doc.createElement("dialog");
    dlg.className = "booking-modal";
    dlg.setAttribute("aria-labelledby", "bookingTitle");

    var head = doc.createElement("div");
    head.className = "booking-head";
    var h2 = doc.createElement("h2");
    h2.id = "bookingTitle";
    var close = doc.createElement("button");
    close.type = "button";
    close.className = "booking-close";
    close.innerHTML = "&times;";
    close.addEventListener("click", function () { dlg.close(); });
    head.appendChild(h2);
    head.appendChild(close);

    var body = doc.createElement("div");
    body.className = "booking-body";

    var intro = doc.createElement("p");
    intro.className = "booking-intro";

    var form = doc.createElement("form");
    form.className = "booking-form";
    form.noValidate = true;

    function fieldRow(inner) {
      var row = doc.createElement("div");
      row.className = "booking-row";
      row.appendChild(inner[0]);
      row.appendChild(inner[1]);
      return row;
    }

    function makeField(id, type, autoPh) {
      var wrap = doc.createElement("div");
      wrap.className = "field";
      var label = doc.createElement("label");
      label.htmlFor = id;
      var input = doc.createElement(type === "select" || type === "textarea" ? type : "input");
      if (type !== "select" && type !== "textarea") {
        input.type = type;
      }
      input.id = id;
      if (autoPh) { input.autocomplete = autoPh; }
      var err = doc.createElement("p");
      err.className = "err";
      err.hidden = true;
      wrap.appendChild(label);
      wrap.appendChild(input);
      wrap.appendChild(err);
      return { wrap: wrap, label: label, input: input, err: err };
    }

    var f = dialogLangs;
    f.name = makeField("bkName", "text", "name");
    f.phone = makeField("bkPhone", "tel", "tel");
    f.service = makeField("bkService", "select");
    f.date = makeField("bkDate", "date");
    f.time = makeField("bkTime", "select");
    f.note = makeField("bkNote", "textarea");

    f.note.input.rows = 2;

    form.appendChild(f.name.wrap);
    form.appendChild(f.phone.wrap);
    form.appendChild(fieldRow([f.service.wrap, f.date.wrap]));
    form.appendChild(fieldRow([f.time.wrap, makeSpacer()]));
    form.appendChild(f.note.wrap);

    var demo = doc.createElement("p");
    demo.className = "booking-demo-flag";

    var submit = doc.createElement("button");
    submit.type = "submit";
    submit.className = "btn btn-primary btn-lg";

    form.appendChild(submit);
    form.appendChild(demo);

    var confirm = doc.createElement("div");
    confirm.className = "booking-confirm";
    confirm.hidden = true;
    confirm.innerHTML = '<span class="confirm-tick" aria-hidden="true">&#10003;</span><h3></h3><p></p>' +
      '<button type="button" class="btn btn-ghost booking-done"></button>';

    body.appendChild(intro);
    body.appendChild(form);
    body.appendChild(confirm);

    dlg.appendChild(head);
    dlg.appendChild(body);
    doc.body.appendChild(dlg);

    dialogLangs.form = form;
    dialogLangs.confirm = confirm;
    dialogLangs.submitBtn = submit;

    /* Close button (confirm screen) */
    confirm.querySelector(".booking-done").addEventListener("click", function () { dlg.close(); });

    /* Validation */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = dict[currentLang];
      var ok = true;
      function mark(field, msg) {
        if (msg) {
          field.err.textContent = msg;
          field.err.hidden = false;
          field.wrap.classList.add("has-error");
          if (ok) { field.input.focus(); }
          ok = false;
        } else {
          field.err.hidden = true;
          field.wrap.classList.remove("has-error");
        }
      }
      mark(f.name, f.name.input.value.trim().length < 2 ? t.errName : null);
      mark(f.phone, /^[0-9+\s()_.-]{8,15}$/.test(f.phone.input.value.trim()) ? null : t.errPhone);
      mark(f.service, f.service.input.value ? null : t.errService);
      mark(f.date, f.date.input.value ? null : t.errDate);
      mark(f.time, f.time.input.value ? null : t.errTime);
      if (!ok) { return; }
      form.hidden = true;
      intro.hidden = true;
      demo.hidden = true;
      confirm.hidden = false;
      confirm.querySelector("h3").textContent = t.okTitle;
      confirm.querySelector("p").textContent = t.okText;
      confirm.querySelector(".booking-done").textContent = t.close;
      confirm.querySelector(".booking-done").focus();
    });

    /* Reset to form state on open */
    dlg.addEventListener("close", function () {
      form.hidden = false;
      var intro2 = dlg.querySelector(".booking-intro");
      var demo2 = dlg.querySelector(".booking-demo-flag");
      intro2.hidden = false;
      demo2.hidden = false;
      confirm.hidden = true;
      if (dialogLangs.lastTrigger && dialogLangs.lastTrigger.focus) {
        dialogLangs.lastTrigger.focus();
        dialogLangs.lastTrigger = null;
      }
    });

    /* Min date = today */
    var today = new Date();
    var iso = today.toISOString().split("T")[0];
    f.date.input.min = iso;

    refreshDialogLanguage();
    return dlg;
  }

  function makeSpacer() {
    var div = doc.createElement("div");
    return div;
  }

  function refreshDialogLanguage() {
    var t = dict[currentLang];
    var svcs = serviceOptions[currentLang];
    if (!dialog || !dialogLangs.form) { return; }

    dialog.querySelector("h2").textContent = t.bookingTitle;
    dialog.querySelector(".booking-close").setAttribute("aria-label", t.closeAria);
    dialog.querySelector(".booking-intro").textContent = t.bookingIntro;
    dialog.querySelector(".booking-demo-flag").textContent = t.demoFlag;

    var f = dialogLangs;
    f.name.label.textContent = t.nameLabel + " *";
    f.name.input.placeholder = t.namePh;
    f.phone.label.textContent = t.phoneLabel + " *";
    f.phone.input.placeholder = t.phonePh;
    f.service.label.textContent = t.serviceLabel + " *";
    f.date.label.textContent = t.dateLabel + " *";
    f.time.label.textContent = t.timeLabel + " *";
    f.note.label.textContent = t.noteLabel;
    f.note.input.placeholder = t.notePh;

    f.service.input.innerHTML = "";
    var ph = doc.createElement("option");
    ph.value = "";
    ph.textContent = t.servicePh;
    f.service.input.appendChild(ph);
    for (var i = 0; i < svcs.length; i++) {
      var o = doc.createElement("option");
      o.value = String(i + 1);
      o.textContent = svcs[i];
      f.service.input.appendChild(o);
    }
    if (currentLang === "en") {
      var other = doc.createElement("option");
      other.value = "other";
      other.textContent = t.serviceOther;
      f.service.input.appendChild(other);
    } else {
      var other2 = doc.createElement("option");
      other2.value = "other";
      other2.textContent = t.serviceOther;
      f.service.input.appendChild(other2);
    }

    var opts = [t.timePH, t.timeMo, t.timeAf, t.timeEv];
    f.time.input.innerHTML = "";
    for (var k = 0; k < opts.length; k++) {
      var oo = doc.createElement("option");
      oo.value = k === 0 ? "" : ["mo", "af", "ev"][k - 1];
      oo.textContent = opts[k];
      f.time.input.appendChild(oo);
    }

    f.submitBtn.textContent = t.submit;

    if (!f.confirm.hidden) {
      f.confirm.querySelector("h3").textContent = t.okTitle;
      f.confirm.querySelector("p").textContent = t.okText;
      f.confirm.querySelector(".booking-done").textContent = t.close;
    }
  }

  /* Open triggers: all .js-open-booking */
  dialog = buildDialog();

  var triggers = doc.querySelectorAll(".js-open-booking");
  for (var tr = 0; tr < triggers.length; tr++) {
    triggers[tr].addEventListener("click", function () {
      dialogLangs.lastTrigger = this;
      if (!dialog.open) { dialog.showModal(); }
      var first = dialog.querySelector("#bkName");
      if (first) { first.focus(); }
    });
  }

  /* ----------------------------------------------------------
     3b. Generic demo forms (contact page) — validation + demo state
     ---------------------------------------------------------- */
  var demoForms = doc.querySelectorAll("form.js-demo-form");
  for (var df = 0; df < demoForms.length; df++) {
    demoForms[df].addEventListener("submit", function (e) {
      e.preventDefault();
      var form = this;
      var ok = true;

      /* Localised error strings come from the .err elements themselves */
      var fields = form.querySelectorAll(".field");
      for (var fi = 0; fi < fields.length; fi++) {
        var field = fields[fi];
        var input = field.querySelector("input, textarea");
        var err = field.querySelector(".err");
        if (!input || !err) { continue; }
        var valid = true;
        var t = (input.value || "").trim();
        if (input.required && t === "") { valid = false; }
        if (valid && input.type === "tel" && t !== "" && !/^[0-9+\s()_.-]{8,15}$/.test(t)) { valid = false; }
        if (valid && input.type === "email" && t !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) { valid = false; }
        if (valid) {
          err.hidden = true;
          field.classList.remove("has-error");
        } else {
          err.hidden = false;
          field.classList.add("has-error");
          if (ok) { input.focus(); }
          ok = false;
        }
      }

      if (ok) {
        var success = form.querySelector(".form-success");
        if (success) {
          form.classList.add("is-done");
          success.hidden = false;
          success.focus && success.setAttribute("tabindex", "-1");
          success.focus();
        }
      }
    });
  }

  /* ----------------------------------------------------------
     4. Reveal on scroll (skipped when reduced motion is set)
     ---------------------------------------------------------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var revealTargets = doc.querySelectorAll(
      ".section-head, .service-list li, .journey li, .split-copy, .media-arch, " +
      ".team-card, .quote-block, .quote-media, .cta-inner, .price-group .section-head, " +
      ".price-table-wrap, .price-group .group-note, .info-list, .form-side, .map-ph, .page-hero"
    );
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-shown");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      obs.observe(el);
    });
  }

  /* ----------------------------------------------------------
     5. Init language
     ---------------------------------------------------------- */
  applyLanguage(currentLang, true);
})();
