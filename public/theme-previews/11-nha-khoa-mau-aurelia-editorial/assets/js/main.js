/* ================================================================
   Nha khoa Aurélia — main.js (demo only, không backend)
   i18n VI/EN bằng dictionary + [data-i18n] (mọi chuỗi hiển thị 2 ngôn ngữ)
   Booking modal duy nhất; focus trap; validation; demo confirmation.
   ================================================================ */
(function () {
  "use strict";

  var I18N = {
    en: {
      "skip": "Skip to main content",
      "title.home": "Aurélia Dental Studio — Aesthetic dentistry",
      "title.about": "About — Aurélia Dental Studio",
      "title.pricing": "Services & Pricing — Aurélia Dental Studio",
      "title.team": "Doctors — Aurélia Dental Studio",
      "title.contact": "Contact & Booking — Aurélia Dental Studio",
      "nav.home": "Home", "nav.about": "About", "nav.pricing": "Services & Pricing",
      "nav.team": "Doctors", "nav.contact": "Contact & Booking",
      "cta.book": "Book a consultation", "cta.consult": "Free consultation",
      "cta.viewprice": "See services & pricing", "cta.close": "Close", "cta.team": "Meet the team",
      "util.hotline": "Hotline 24/7", "util.houropen": "Open 8:00–20:00 · Mon–Sat",
      "util.tagline": "Aesthetic dentistry studio",
      "hero.kicker": "Aesthetic dentistry · HCMC",
      "hero.title": "A smile, <em>composed</em> with a jeweller's precision.",
      "hero.lede": "Aurélia is a boutique aesthetic dental studio. Every treatment plan is reviewed by a three-doctor council and visualised in 3D before a single tooth is touched — so you approve the result before we begin.",
      "hero.caption": "Consultation studio — Aurélia flagship, illustrative stock photo",
      "hero.badge": "3D visualised plan",
      "ledger.1.v": "12+", "ledger.1.l": "Years dedicated to aesthetic dentistry",
      "ledger.2.v": "6,500+", "ledger.2.l": "Smile makeovers since 2014",
      "ledger.3.v": "98%", "ledger.3.l": "Patients rating their result as expected or better",
      "ledger.4.v": "0", "ledger.4.l": "Surprise costs — fixed quote before treatment",
      "svc.kicker": "01 · What we do", "svc.title": "Five therapeutic <em>chapters</em>.",
      "svc.lede": "We keep five service chapters and nothing more — each run by its own specialist team, each quoted in a fixed-price ledger.",
      "svc.1.t": "Preventive care & hygiene", "svc.1.d": "Ultrasonic scaling, trauma-free fillings, enamel health checks.",
      "svc.2.t": "Smile aesthetics", "svc.2.d": "Emax veneers, laser whitening, full-ceramic crowns.",
      "svc.3.t": "Orthodontics & aligners", "svc.3.d": "Invisalign clear aligners and discreet fixed braces.",
      "svc.4.t": "Implant dentistry", "svc.4.d": "Swiss Straumann and Korean Dentium systems with guided surgery.",
      "svc.5.t": "Children's & urgent care", "svc.5.d": "Gentle paediatric visits and same-day emergency slots.",
      "svc.go": "View & price",
      "manifesto.kicker": "02 · Why Aurélia", "manifesto.title": "A quieter kind of <em>premium</em>.",
      "manifesto.1.t": "Approve the smile first", "manifesto.1.d": "Your smile is designed on a 3D scan, matched to your face proportions, and approved by you before treatment starts.",
      "manifesto.2.t": "One price, written down", "manifesto.2.d": "The figure in your ledger is the figure you pay. No add-on fees after the anaesthetic.",
      "manifesto.3.t": "A council, not a single opinion", "manifesto.3.d": "Complex cases are reviewed together by three dentists — prosthodontist, orthodontist and surgeon.",
      "manifesto.4.t": "Materials with papers", "manifesto.4.d": "Every veneer, implant and crown ships with its original certificate you can keep.",
      "process.kicker": "04 · Your journey", "process.title": "Five visits, <em>zero</em> guesswork.",
      "process.1.t": "Consultation", "process.1.d": "60 minutes: scan, photographs, listening.",
      "process.2.t": "3D design", "process.2.d": "Your future smile simulated on the scan.",
      "process.3.t": "Review & sign-off", "process.3.d": "You approve the mock-up and fixed quote.",
      "process.4.t": "Treatment", "process.4.d": "Scheduled sessions, one specialist each.",
      "process.5.t": "Aftercare", "process.5.d": "Six-month reviews for five years.",
      "doc.kicker": "05 · The people", "doc.title": "Doctors who <em>still</em> teach.",
      "doc.1.r": "Prosthodontics · Lead", "doc.1.n": "Dr. Minh Anh Trần",
      "doc.1.d": "20 years; former lecturer, HCMC Odonto-Stomatology.",
      "doc.2.r": "Orthodontics", "doc.2.n": "Dr. Hải Yến Lê",
      "doc.2.d": "Invisalign Diamond provider; 1,400+ cases.",
      "doc.3.r": "Implant surgery", "doc.3.n": "Dr. Quốc Bảo Nguyễn",
      "doc.3.d": "Oral & maxillofacial surgery; Straumann certified.",
      "quote.kicker": "06 · In their words",
      "quote.1.t": "“I saw my new smile on screen before anything touched my teeth. That changed everything.”",
      "quote.1.c": "Linh P. — 12 veneers, 2025",
      "quote.2.t": "“The ledger price never moved. Two implants, printed and signed.”",
      "quote.2.c": "Marcus R. — Medical tourist, Australia",
      "tech.kicker": "03 · The studio", "tech.title": "Clinical rigour behind the <em>calm</em>.",
      "tech.1.t": "Cone-beam CT 3D imaging", "tech.1.d": "Sub-millimetre planning for implants.",
      "tech.2.t": "Digital smile scan", "tech.2.d": "No impression putty; optical scan in 5 minutes.",
      "tech.3.t": "Class B sterilisation", "tech.3.d": "European-standard autoclave, tracked per cycle.",
      "tech.4.t": "On-site ceramic lab", "tech.4.d": "Same-week shade matching with our ceramist.",
      "cta.title": "Your consultation takes <em>one</em> message.",
      "cta.lede": "Send one short note — we reply within 2 working hours with two suggested slots and the estimated ledger for your case.",
      "foot.tag": "A boutique aesthetic dental studio in Ho Chi Minh City. Bilingual care in Vietnamese and English.",
      "foot.nav": "Explore", "foot.visit": "Visit us",
      "foot.addr": "88 Placeholder Street, District 3, Ho Chi Minh City, Vietnam",
      "foot.copyright": "© 2026 Aurélia Dental Studio. Layout demo — prices are illustrative.",
      "foot.demo": "Demo layout · no real bookings",
      "fcta.open": "Book now",
      "modal.kicker": "Appointment", "modal.title": "Reserve a <em>consultation</em>.",
      "modal.note": "Demo only — nothing is sent. In a live clinic this form would reach the front desk.",
      "modal.name": "Full name", "modal.phone": "Phone number", "modal.email": "Email (optional)",
      "modal.service": "Desired service", "modal.date": "Preferred date", "modal.time": "Preferred time",
      "modal.note2": "Note (optional)", "modal.note.ph": "Anything we should know — sensitivity, previous work, preferred doctor…",
      "modal.send": "Send request", "modal.sendagain": "Send another request",
      "modal.err.name": "Please enter your full name.",
      "modal.err.phone": "Please enter a valid phone number (at least 9 digits).",
      "modal.err.service": "Please choose a service.",
      "modal.err.date": "Please choose a date.",
      "modal.err.time": "Please choose a time.",
      "svc.opt.preventive": "Preventive care & hygiene", "svc.opt.aesthetic": "Smile aesthetics (veneers, whitening)",
      "svc.opt.ortho": "Orthodontics & aligners", "svc.opt.implant": "Implant dentistry",
      "svc.opt.child": "Children's & urgent care",
      "modal.success.t": "Request captured — in a real clinic.",
      "modal.success.d": "This is a design demo: no clinic received it. Your fields would usually reach the front desk and you would get a call back within 2 working hours.",
      "about.kicker": "About · the studio",
      "about.title": "Aurélia, <em>spelled</em> slowly.",
      "about.lede": "Aurélia opened in 2014 in a converted French villa: eight consultation suites, no waiting-room chatter, and a ceramic lab one floor below the surgery.",
      "about.p1": "We reserve the right to say no. If the smile you want will burden your enamel, your occlusion, or your budget without true gain, we will show you why — on the scan, not in vague words.",
      "about.p2": "Twelve years on, six of our original eight staff members still work here. Patients meet the same faces across their whole journey, from the first scan to the five-year review.",
      "about.h": "Four house rules",
      "contact.kicker": "07 · The address",
      "contact.title": "Come <em>see</em> the studio.",
      "contact.lede": "Thirty minutes for a first look is free. Bring any previous X-rays or a set of recent photographs — the clearer the history, the sharper the plan.",
      "c.lbl.addr": "Address", "c.lbl.hours": "Hours", "c.lbl.phone": "Phone", "c.lbl.email": "Email",
      "c.val.addr": "88 Placeholder Street, District 3, HCMC",
      "c.val.hours": "Mon–Sat 8:00–20:00 · Sun by appointment",
      "c.val.phone": "(+84) 28 0000 0000",
      "c.val.email": "hello@aurelia-demo.vn",
      "c.map": "Map placeholder",
      "c.formtitle": "Or reserve a <em>consultation</em> here.",
      "price.kicker": "03 · Transparent pricing",
      "price.title": "Every line, <em>fixed</em>.",
      "price.lede": "Five chapters, one ledger each. The figure printed next to your treatment is the figure you pay — a signed plan keeps it that way.",
      "price.groupnote": "Ledger group",
      "tbl.svc": "Service", "tbl.price": "Price", "tbl.book": "Appointment",
      "price.itemnote": "per tooth", "price.itemnote2": "per arch", "price.itemnote3": "per treatment",
      "price.demo": "Illustrative",
      "price.disclaimer.t": "Prices are illustrative for this layout demo only.",
      "price.disclaimer.d": "A real clinic confirms prices only after examination. First consultation (incl. scan and photographs) is free; a fixed signed quote is issued before any treatment begins. Warranty terms are printed per treatment in the ledger.",
      "team.kicker": "05 · The people",
      "team.title": "Eight chairs, <em>three</em> authorities.",
      "team.lede": "Aurélia keeps its specialist circle deliberately small: one prosthodontist, one orthodontist, one surgeon. Every complex case is read by all three.",
      "team.cred": "Credentials", "team.focus": "Focus",
      "d1.bio": "Twenty years across restorative and aesthetic dentistry; former clinical lecturer at the HCMC Odonto-Stomatology school. Leads the three-doctor case council.",
      "d1.cred": "Specialist I, Odonto-Stomatology; ITI fellow; 6,500+ smile makeovers.",
      "d2.bio": "Invisalign Diamond provider with 1,400+ aligner cases; designs restraint into the plan — fewer movements, shorter treatment.",
      "d2.cred": "Specialist I, Orthodontics; Invisalign Diamond; AAO member.",
      "d3.bio": "Oral & maxillofacial surgeon; Straumann-certified with guided surgery for sub-millimetre implant placement.",
      "d3.cred": "Specialist II, OMFS; Straumann & Dentium certified; 2,600+ implants.",
      "price.p1.1.n": "Ultrasonic scaling & polish", "price.p1.1.d": "45 minutes; deposits and biofilm cleared.", "price.p1.1.p": "300,000đ",
      "price.p1.2.n": "Composite filling (tooth-coloured)", "price.p1.2.d": "Single surface, pain-controlled protocol.", "price.p1.2.p": "from 500,000đ",
      "price.p1.3.n": "Fluoride & enamel check-up", "price.p1.3.d": "Annual review with photographs.", "price.p1.3.p": "400,000đ",
      "price.p2.1.n": "Emax veneer", "price.p2.1.d": "Pressed ceramic, one lab, matching certificate.", "price.p2.1.p": "from 9,000,000đ",
      "price.p2.2.n": "Laser whitening (in clinic)", "price.p2.2.d": "Two sessions, gum-protection protocol.", "price.p2.2.p": "3,500,000đ",
      "price.p2.3.n": "Full-ceramic crown (Emax/Zir)", "price.p2.3.d": "Two visits; shade matched to the ledger.", "price.p2.3.p": "from 7,500,000đ",
      "price.p3.1.n": "Invisalign clear aligners", "price.p3.1.d": "Digital simulation before you commit.", "price.p3.1.p": "from 70,000,000đ",
      "price.p3.2.n": "Fixed ceramic braces", "price.p3.2.d": "Discreet brackets; monthly reviews.", "price.p3.2.p": "from 55,000,000đ",
      "price.p3.3.n": "Retention & follow-up", "price.p3.3.d": "Included in every orthodontic plan.", "price.p3.3.p": "included",
      "price.p4.1.n": "Straumann implant (Swiss)", "price.p4.1.d": "Guided surgery; lifetime warranty on fixture.", "price.p4.1.p": "from 45,000,000đ",
      "price.p4.2.n": "Dentium implant (Korean)", "price.p4.2.d": "Guided surgery; 15-year warranty.", "price.p4.2.p": "from 22,000,000đ",
      "price.p4.3.n": "Ceramic crown on implant", "price.p4.3.d": "Same-day impression from the scan.", "price.p4.3.p": "from 9,000,000đ",
      "price.p5.1.n": "Child's gentle visit", "price.p5.1.d": "Story-based introduction visit.", "price.p5.1.p": "350,000đ",
      "price.p5.2.n": "Emergency same-day slot", "price.p5.2.d": "Reserved daily, 8:30 and 16:00.", "price.p5.2.p": "from 500,000đ",
      "price.p5.3.n": "Pulp treatment (vital tooth)", "price.p5.3.d": "Microscope-assisted, one visit where possible.", "price.p5.3.p": "from 1,800,000đ"
    },
    vi: {
      "skip": "Bỏ tới nội dung chính",
      "title.home": "Aurélia Dental Studio — Nha khoa thẩm mỹ",
      "title.about": "Giới thiệu — Aurélia Dental Studio",
      "title.pricing": "Dịch vụ & bảng giá — Aurélia Dental Studio",
      "title.team": "Đội ngũ bác sĩ — Aurélia Dental Studio",
      "title.contact": "Liên hệ & đặt lịch — Aurélia Dental Studio",
      "nav.home": "Trang chủ", "nav.about": "Giới thiệu", "nav.pricing": "Dịch vụ & bảng giá",
      "nav.team": "Đội ngũ bác sĩ", "nav.contact": "Liên hệ & đặt lịch",
      "cta.book": "Đặt lịch tư vấn", "cta.consult": "Tư vấn miễn phí",
      "cta.viewprice": "Xem dịch vụ & bảng giá", "cta.close": "Đóng", "cta.team": "Gặp đội ngũ",
      "util.hotline": "Hotline 24/7", "util.houropen": "Mở cửa 8:00–20:00 · Thứ Hai–Thứ Bảy",
      "util.tagline": "Phòng khám nha khoa thẩm mỹ",
      "hero.kicker": "Nha khoa thẩm mỹ · TP.HCM",
      "hero.title": "Nụ cười được <em>chạm khắc</em> theo độ chính xác của thợ kim hoàn.",
      "hero.lede": "Aurélia là phòng khám boutique chuyên nha khoa thẩm mỹ. Mỗi phác đồ đều được hội đồng ba bác sĩ duyệt và dựng hình 3D trước khi can thiệp — anh/chị duyệt kết quả trước, chúng tôi mới bắt đầu.",
      "hero.caption": "Phòng tư vấn — Aurélia flagship, ảnh minh hoạ",
      "hero.badge": "Phác đồ dựng 3D",
      "ledger.1.v": "12+", "ledger.1.l": "Năm chuyên sâu thẩm mỹ nha khoa",
      "ledger.2.v": "6.500+", "ledger.2.l": "Nụ cười thay đổi từ 2014",
      "ledger.3.v": "98%", "ledger.3.l": "Kết quả đạt hoặc vượt kỳ vọng",
      "ledger.4.v": "0", "ledger.4.l": "Chi phí phát sinh bất ngờ — báo giá chốt trước điều trị",
      "svc.kicker": "01 · Chúng tôi làm gì", "svc.title": "Năm <em>chương</em> điều trị.",
      "svc.lede": "Chỉ năm nhóm dịch vụ này thôi — mỗi nhóm một ekip chuyên môn riêng, mỗi nhóm một báo giá chốt.",
      "svc.1.t": "Dự phòng & vệ sinh răng", "svc.1.d": "Cạo vôi siêu âm, trám không đau, kiểm tra men răng.",
      "svc.2.t": "Thẩm mỹ nụ cười", "svc.2.d": "Veneer Emax, tẩy trắng laser, chụp sứ toàn phần.",
      "svc.3.t": "Chỉnh nha & khay trong suốt", "svc.3.d": "Invisalign và mắc cài kín đáo.",
      "svc.4.t": "Cấy ghép implant", "svc.4.d": "Hệ Straumann Thụy Sĩ & Dentium Hàn, phẫu thuật có dẫn hướng.",
      "svc.5.t": "Nha khoa trẻ em & cấp cứu", "svc.5.d": "Khu vực nhẹ nhàng cho bé, slot cấp cứu trong ngày.",
      "svc.go": "Xem & giá",
      "manifesto.kicker": "02 · Vì sao Aurélia", "manifesto.title": "Chất <em>cao cấp</em> của sự lặng lẽ.",
      "manifesto.1.t": "Duyệt nụ cười trước", "manifesto.1.d": "Nụ cười anh/chị được thiết kế trên scan 3D, cân theo tỷ lệ gương mặt, rồi anh/chị duyệt trước khi điều trị.",
      "manifesto.2.t": "Một con số, viết xuống giấy", "manifesto.2.d": "Số trong sổ báo giá là số anh/chị trả. Không thu phát sinh sau khi gây tê.",
      "manifesto.3.t": "Hội đồng, không phải một ý kiến", "manifesto.3.d": "Ca phức tạp được ba bác sĩ cùng đọc: phục hình, chỉnh nha và phẫu thuật.",
      "manifesto.4.t": "Vật liệu có giấy tờ", "manifesto.4.d": "Mỗi veneer, implant, trụ sứ mang chứng chỉ gốc anh/chị giữ lại.",
      "process.kicker": "04 · Hành trình", "process.title": "Năm lần hẹn, <em>không</em> hồi hộp.",
      "process.1.t": "Tư vấn", "process.1.d": "60 phút: scan, chụp ảnh, lắng nghe.",
      "process.2.t": "Dựng 3D", "process.2.d": "Nụ cười tương lai mô phỏng trên dữ liệu scan.",
      "process.3.t": "Duyệt & chốt", "process.3.d": "Anh/chị duyệt mock-up và báo giá chốt.",
      "process.4.t": "Điều trị", "process.4.d": "Các buổi theo lịch, mỗi buổi một chuyên khoa.",
      "process.5.t": "Sau điều trị", "process.5.d": "Hẹn lại 6 tháng/lần trong 5 năm.",
      "doc.kicker": "05 · Nhân sự", "doc.title": "Bác sĩ vẫn còn <em>giảng dạy</em>.",
      "doc.1.r": "Phục hình · Trưởng ekip", "doc.1.n": "BS. Minh Anh Trần",
      "doc.1.d": "20 năm; giảng viên cũ, Răng Hàm Mặt TP.HCM.",
      "doc.2.r": "Chỉnh nha", "doc.2.n": "BS. Hải Yến Lê",
      "doc.2.d": "Invisalign Diamond provider; 1.400 ca.",
      "doc.3.r": "Phẫu thuật implant", "doc.3.n": "BS. Quốc Bảo Nguyễn",
      "doc.3.d": "Phẫu thuật hàm mặt; chứng chỉ Straumann.",
      "quote.kicker": "06 · Câu chuyện khách",
      "quote.1.t": "“Tôi thấy nụ cười mới của mình trên màn hình trước khi có chạm răng. Điều đó thay đổi tất cả.”",
      "quote.1.c": "Linh P. — 12 veneer, 2025",
      "quote.2.t": "“Giá trong sổ không đổi. Hai implant, in ra, ký tên.”",
      "quote.2.c": "Marcus R. — khách du lịch y tế, Úc",
      "tech.kicker": "03 · Phòng khám", "tech.title": "Kỷ luật lâm sàng sau mặt <em>êm dịu</em>.",
      "tech.1.t": "Chụp CT Cone-beam 3D", "tech.1.d": "Lập kế hoạch dưới mức milimet cho implant.",
      "tech.2.t": "Scan nụ cười quang học", "tech.2.d": "Không cần lấy dấu kim loại; scan 5 phút.",
      "tech.3.t": "Tiệt trùng Class B", "tech.3.d": "Autoclave chuẩn châu Âu, log theo từng chu kỳ.",
      "tech.4.t": "Lab sứ tại chỗ", "tech.4.d": "Lấy màu trong tuần với nghệ nhân sứ của phòng khám.",
      "cta.title": "Tư vấn của anh/chị chỉ cần <em>một</em> tin nhắn.",
      "cta.lede": "Gửi một tin ngắn — chúng tôi nhắc lại trong 2 giờ làm việc với hai khung giờ gợi ý và báo giá dự trù theo ca.",
      "foot.tag": "Phòng khám nha khoa thẩm mỹ boutique tại TP.HCM. Chăm sóc song ngữ Việt – Anh.",
      "foot.nav": "Khám phá", "foot.visit": "Gặp trực tiếp",
      "foot.addr": "88 Đường Placeholder, Quận 3, TP. Hồ Chí Minh, Việt Nam",
      "foot.copyright": "© 2026 Aurélia Dental Studio. Layout demo — giá gợi ý tham khảo.",
      "foot.demo": "Demo layout · không đặt lịch thực",
      "fcta.open": "Đặt lịch ngay",
      "modal.kicker": "Lịch hẹn", "modal.title": "Giữ chỗ <em>tư vấn</em>.",
      "modal.note": "Chỉ là demo — không gửi đi đâu. Trong phòng khám thực, form này sẽ tới lễ tân.",
      "modal.name": "Họ và tên", "modal.phone": "Số điện thoại", "modal.email": "Email (không bắt buộc)",
      "modal.service": "Dịch vụ mong muốn", "modal.date": "Ngày ưu tiên", "modal.time": "Giờ ưu tiên",
      "modal.note2": "Ghi chú (không bắt buộc)", "modal.note.ph": "Điều cần cho biết — nhạy cảm, làm răng trước đó, bác sĩ ưu tiên…",
      "modal.send": "Gửi yêu cầu", "modal.sendagain": "Gửi thêm yêu cầu",
      "modal.err.name": "Vui lòng nhập họ và tên.",
      "modal.err.phone": "Vui lòng nhập số điện thoại hợp lệ (ít nhất 9 chữ số).",
      "modal.err.service": "Vui lòng chọn dịch vụ.",
      "modal.err.date": "Vui lòng chọn ngày.",
      "modal.err.time": "Vui lòng chọn giờ.",
      "svc.opt.preventive": "Dự phòng & vệ sinh răng", "svc.opt.aesthetic": "Thẩm mỹ nụ cười (veneer, tẩy trắng)",
      "svc.opt.ortho": "Chỉnh nha & khay trong suốt", "svc.opt.implant": "Cấy ghép implant",
      "svc.opt.child": "Nha khoa trẻ em & cấp cứu",
      "modal.success.t": "Đã ghi nhận yêu cầu — như trong phòng khám thực.",
      "modal.success.d": "Đây là bản demo thiết kế: không phòng khám nào nhận được nội dung này. Thực tế form sẽ tới lễ tân và bạn sẽ được gọi lại trong 2 giờ làm việc.",
      "about.kicker": "Giới thiệu · phòng khám",
      "about.title": "Aurélia, viết <em>chậm</em> từng nét.",
      "about.lede": "Aurélia mở cửa năm 2014 trong một biệt thự Pháp cải tạo: tám phòng tư vấn, bớt ồn ào phòng chờ, và lab sứ ngay tầng dưới phòng phẫu thuật.",
      "about.p1": "Chúng tôi giữ quyền nói không. Nếu nụ cười anh/chị muốn sẽ làm tổn hại men răng, khớp cắn hoặc ngân sách mà không mang lại lợi ích thật, chúng tôi chỉ rõ lý do — bằng dữ liệu scan, không bằng câu nói đại ngà.",
      "about.p2": "Mười hai năm qua, sáu trong tám nhân sự gốc vẫn ở lại. Bệnh nhân gặp cùng gương mặt xuyên suốt hành trình, từ scan đầu tiên tới đánh giá 5 năm.",
      "about.h": "Bốn nội quy phòng khám",
      "contact.kicker": "07 · Địa chỉ",
      "contact.title": "Đến <em>xem</em> phòng khám.",
      "contact.lede": "Ba mươi phút cho lần đầu nhìn là miễn phí. Mang theo X-quang cũ hoặc vài tấm ảnh chụp gương mặt — lịch sử càng rõ, phác đồ càng sắc.",
      "c.lbl.addr": "Địa chỉ", "c.lbl.hours": "Giờ làm việc", "c.lbl.phone": "Điện thoại", "c.lbl.email": "Email",
      "c.val.addr": "88 Đường Placeholder, Quận 3, TP.HCM",
      "c.val.hours": "Thứ Hai–Thứ Bảy 8:00–20:00 · Chủ nhật theo hẹn",
      "c.val.phone": "(+84) 28 0000 0000",
      "c.val.email": "hello@aurelia-demo.vn",
      "c.map": "Dấu bản đồ — placeholder",
      "c.formtitle": "Hoặc giữ chỗ <em>tư vấn</em> ngay tại đây.",
      "price.kicker": "03 · Bảng giá minh bạch",
      "price.title": "Mỗi dòng một con số <em>chốt</em>.",
      "price.lede": "Năm nhóm, mỗi nhóm một sổ. Con số in cạnh điều trị là con số anh/chị trả — báo giá ký tên giữ nó nguyên vẹn.",
      "price.groupnote": "Nhóm sổ báo giá",
      "tbl.svc": "Dịch vụ", "tbl.price": "Giá", "tbl.book": "Đặt hẹn",
      "price.itemnote": "mỗi răng", "price.itemnote2": "mỗi hàm", "price.itemnote3": "mỗi phác đồ",
      "price.demo": "Minh hoạ",
      "price.disclaimer.t": "Giá dưới đây chỉ là giá minh hoạ cho bản demo layout.",
      "price.disclaimer.d": "Phòng khám thực chỉ xác nhận giá sau khi khám. Tư vấn lần đầu (gồm scan và chụp ảnh) miễn phí; phác đồ chốt được ký trước khi điều trị. Chế độ bảo hành được in riêng cho từng điều trị trong sổ báo giá.",
      "team.kicker": "05 · Nhân sự",
      "team.title": "Tám ghế, <em>ba</em> chuyên khoa sâu.",
      "team.lede": "Aurélia giữ vòng chuyên môn cố ý nhỏ: một phục hình, một chỉnh nha, một phẫu thuật hàm mặt. Ca phức tạp được cả ba cùng đọc.",
      "team.cred": "Chứng chỉ", "team.focus": "Mảng phụ trách",
      "d1.bio": "Hai mươi năm trong phục hình và thẩm mỹ; giảng viên lâm sàng cũ tại RHM TP.HCM. Dẫn dắt hội đồng ba bác sĩ.",
      "d1.cred": "Chuyên khoa I RHM; học viên ITI; 6.500+ nụ cười thay đổi.",
      "d2.bio": "Nhà cung cấp Invisalign Diamond với 1.400+ ca khay trong suốt; giữ tiết chế trong phác đồ — ít dịch chuyển hơn, điều trị ngắn hơn.",
      "d2.cred": "Chuyên khoa I Chỉnh nha; Invisalign Diamond; thành viên AAO.",
      "d3.bio": "Phẫu thuật viên hàm mặt; chứng chỉ Straumann, thực hiện phẫu thuật dẫn hướng đặt implant dưới mức milimet.",
      "d3.cred": "Chuyên khoa II Hàm mặt; Straumann & Dentium; 2.600+ trụ implant.",
      "price.p1.1.n": "Cạo vôi & đánh bóng siêu âm", "price.p1.1.d": "45 phút; làm sạch vôi và màng vi khuẩn.", "price.p1.1.p": "300.000đ",
      "price.p1.2.n": "Trám composite (màu răng)", "price.p1.2.d": "Một mặt răng, quy trình kiểm soát ít đau.", "price.p1.2.p": "từ 500.000đ",
      "price.p1.3.n": "Đánh fluor & kiểm tra men", "price.p1.3.d": "Đánh giá hằng năm kèm hình ảnh lưu trữ.", "price.p1.3.p": "400.000đ",
      "price.p2.1.n": "Veneer Emax", "price.p2.1.d": "Sứ ép một lab, kèm chứng chỉ riêng.", "price.p2.1.p": "từ 9.000.000đ",
      "price.p2.2.n": "Tẩy trắng laser (tại phòng khám)", "price.p2.2.d": "2 buổi; quy trình bảo vệ nướu.", "price.p2.2.p": "3.500.000đ",
      "price.p2.3.n": "Chụp sứ toàn phần (Emax/Zir)", "price.p2.3.d": "2 lần hẹn; màu cân theo gương mặt.", "price.p2.3.p": "từ 7.500.000đ",
      "price.p3.1.n": "Khay trong suốt Invisalign", "price.p3.1.d": "Mô phỏng trước khi anh/chị chốt.", "price.p3.1.p": "từ 70.000.000đ",
      "price.p3.2.n": "Mắc cài sứ đóng cố định", "price.p3.2.d": "Mắc cài kín đáo; tái khám hằng tháng.", "price.p3.2.p": "từ 55.000.000đ",
      "price.p3.3.n": "Lưu giữ & duyệt lại", "price.p3.3.d": "Đã gộp vào mỗi phác đồ chỉnh nha.", "price.p3.3.p": "đã bao gồm",
      "price.p4.1.n": "Implant Straumann (Thụy Sĩ)", "price.p4.1.d": "Phẫu thuật dẫn hướng; bảo hành trụ trọn đời.", "price.p4.1.p": "từ 45.000.000đ",
      "price.p4.2.n": "Implant Dentium (Hàn Quốc)", "price.p4.2.d": "Phẫu thuật dẫn hướng; bảo hành 15 năm.", "price.p4.2.p": "từ 22.000.000đ",
      "price.p4.3.n": "Mão sứ trên implant", "price.p4.3.d": "Lấy dấu từ scan trong ngày.", "price.p4.3.p": "từ 9.000.000đ",
      "price.p5.1.n": "Lần hẹn dịu nhẹ của trẻ", "price.p5.1.d": "Buổi quen mặt kể chuyện.", "price.p5.1.p": "350.000đ",
      "price.p5.2.n": "Slot cấp cứu trong ngày", "price.p5.2.d": "Dành sẵn lúc 8:30 và 16:00 mỗi ngày.", "price.p5.2.p": "từ 500.000đ",
      "price.p5.3.n": "Điều trị tủy (răng sống)", "price.p5.3.d": "Kính hiển vi hỗ trợ, một lần hẹn khi có thể.", "price.p5.3.p": "từ 1.800.000đ"
    }
  };

  var currentLang = "vi";
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* fallback ignore */ } }

  function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.vi[key]) || key; }

  function applyLang(lang) {
    currentLang = I18N[lang] ? lang : "vi";
    document.documentElement.lang = currentLang;
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute("data-i18n");
      var html = t(key);
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.placeholder = html;
      } else {
        el.innerHTML = html;
      }
    }
    var phs = document.querySelectorAll("[data-i18n-ph]");
    for (var p = 0; p < phs.length; p++) phs[p].placeholder = t(phs[p].getAttribute("data-i18n-ph"));
    var opts = document.querySelectorAll("option[data-i18n]");
    for (var j = 0; j < opts.length; j++) opts[j].textContent = t(opts[j].getAttribute("data-i18n"));
    applyToggleState();
  }

  function applyToggleState() {
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === currentLang ? "true" : "false");
    });
  }

  function setLang(lang) {
    applyLang(lang);
    lsSet("aurelia.lang", currentLang);
    applyPageTitle();
  }

  function applyPageTitle() {
    var pageKey = document.body.getAttribute("data-title-key");
    if (pageKey) document.title = t(pageKey);
  }

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById("mobileMenu");
  var navToggle = document.querySelector(".nav-toggle");
  var lastFocus = null;

  function openMenu() {
    lastFocus = document.activeElement;
    menu.hidden = false;
    document.body.style.overflow = "hidden";
    var close = menu.querySelector(".mm-close");
    if (close) close.focus();
  }
  function closeMenu() {
    menu.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  /* ---------- booking modal ---------- */
  var backdrop = document.getElementById("bookingBackdrop");
  var modal = document.getElementById("bookingModal");
  var modalTrigger = null;

  function openModal(trigger) {
    modalTrigger = trigger || null;
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    document.querySelectorAll("form.booking-form").forEach(function (f) { f.style.display = ""; });
    document.querySelectorAll("[data-form-success]").forEach(function (s) { s.classList.remove("show"); });
    var first = modal.querySelector("input, select, textarea, button");
    if (first) first.focus();
  }
  function closeModal() {
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (modalTrigger) modalTrigger.focus();
    else if (lastFocus) lastFocus.focus();
  }

  /* focus trap + esc */
  function trap(e) {
    if (backdrop.hidden) return;
    var focusables = modal.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.key !== "Tab") return;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!backdrop.hidden) closeModal();
      else if (menu && !menu.hidden) closeMenu();
      return;
    }
    if (!backdrop.hidden) trap(e);
  });

  /* ---------- validation (generic booking forms) ---------- */
  function validate(form) {
    var ok = true;
    function check(name, valid, errKey) {
      var el = form.elements[name];
      if (!el) return;
      var wrap = el.closest(".field");
      var err = wrap ? wrap.querySelector(".err") : null;
      if (!valid) {
        ok = false;
        if (wrap) wrap.classList.add("invalid");
        if (err) err.textContent = t(errKey);
      } else if (wrap) {
        wrap.classList.remove("invalid");
      }
    }
    check("bf-name", form.elements["bf-name"].value.trim().length >= 2, "modal.err.name");
    check("bf-phone", form.elements["bf-phone"].value.replace(/\D/g, "").length >= 9, "modal.err.phone");
    check("bf-service", form.elements["bf-service"].value !== "", "modal.err.service");
    check("bf-date", form.elements["bf-date"].value !== "", "modal.err.date");
    check("bf-time", form.elements["bf-time"].value !== "", "modal.err.time");
    return ok;
  }

  function bindBookingForm(form) {
    var successBox = form.parentElement.querySelector("[data-form-success]");
    if (!successBox) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      form.style.display = "none";
      successBox.classList.add("show");
    });
    var again = successBox.querySelector("[data-sendagain]");
    if (again) again.addEventListener("click", function () {
      form.reset();
      form.style.display = "";
      successBox.classList.remove("show");
    });
    form.addEventListener("input", function (e) {
      var wrap = e.target.closest(".field");
      if (wrap) wrap.classList.remove("invalid");
    });
  }

  /* ---------- init ---------- */
  function init() {
    /* language buttons */
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });

    /* mobile menu */
    if (navToggle) navToggle.addEventListener("click", openMenu);
    var mmClose = menu ? menu.querySelector(".mm-close") : null;
    if (mmClose) mmClose.addEventListener("click", closeMenu);
    if (menu) menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { closeMenu(); });
    });

    /* booking triggers */
    document.querySelectorAll("[data-open-booking]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openModal(btn);
      });
    });
    if (backdrop) backdrop.addEventListener("mousedown", function (e) { if (e.target === backdrop) closeModal(); });
    var closeBs = backdrop ? backdrop.querySelector(".modal-close") : null;
    if (closeBs) closeBs.addEventListener("click", closeModal);

    /* booking forms (modal + inline) — demo only */
    document.querySelectorAll("form.booking-form").forEach(bindBookingForm);

    /* language from storage */
    var saved = lsGet("aurelia.lang");
    if (saved) currentLang = I18N[saved] ? saved : "vi";
    applyLang(currentLang);
    applyPageTitle();

    /* reveal observe */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.08 });
      document.querySelectorAll(".reveal").forEach(function (n) { io.observe(n); });
    } else {
      document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("in"); });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
