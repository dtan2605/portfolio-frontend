/**
 * LUMINA DENTAL CLINIC - MAIN JAVASCRIPT (v6.5.0)
 * Features: Complete VI/EN Bilingual Engine, Accessible Booking Modal,
 * Mobile Floating CTA, Interactive Form Simulation & Navigation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initI18n();
  initBookingModal();
  initMobileNav();
  initScrollEffects();
});

/* ==========================================================================
   1. BILINGUAL DICTIONARY (VIETNAMESE & ENGLISH)
   ========================================================================== */

const i18nDictionary = {
  vi: {
    // Top bar & Header
    "topbar.hours": "Thứ 2 - Chủ Nhật: 08:00 - 20:00",
    "topbar.address": "128 Nguyễn Du, Bến Nghé, Quận 1, TP. HCM",
    "topbar.hotline": "Hotline 24/7: 1900 8899",
    "nav.home": "Trang chủ",
    "nav.about": "Giới thiệu",
    "nav.services": "Dịch vụ & Bảng giá",
    "nav.doctors": "Đội ngũ Bác sĩ",
    "nav.contact": "Liên hệ & Đặt hẹn",
    "nav.book_cta": "Đặt lịch hẹn",

    // Home Hero
    "hero.badge": "Phòng khám Nha khoa Quốc tế Chuẩn Y Khoa",
    "hero.title_pre": "Kiến Tạo ",
    "hero.title_hl": "Nụ Cười Hoàn Mỹ",
    "hero.title_post": " Chuẩn Quốc Tế",
    "hero.desc": "Hệ thống nha khoa kỹ thuật cao với 100% bác sĩ chuyên khoa Răng Hàm Mặt, công nghệ chẩn đoán 3D hiện đại và quy trình điều trị vô trùng chuẩn Châu Âu.",
    "hero.btn_book": "Đặt Lịch Khám Miễn Phí",
    "hero.btn_services": "Xem Dịch Vụ & Bảng Giá",
    "hero.stat_exp": "Năm kinh nghiệm lâm sàng",
    "hero.stat_smiles": "Khách hàng trong & ngoài nước",
    "hero.stat_specialists": "Bác sĩ tu nghiệp quốc tế",
    "hero.card_float_title": "Vô Trùng Tuyệt Đối",
    "hero.card_float_desc": "Tiêu chuẩn kiểm soát nhiễm khuẩn Class B Châu Âu",

    // Home Features
    "feat.tag": "GIÁ TRỊ VƯỢT TRỘI",
    "feat.title": "Vì Sao Hàng Nghìn Khách Hàng Chọn Lumina Dental?",
    "feat.desc": "Chúng tôi kết hợp nghệ thuật thẩm mỹ nụ cười cùng y đức và công nghệ tân tiến nhất để mang lại sự an tâm tuyệt đối.",
    "feat.f1_title": "Đội Ngũ Bác Sĩ Chuyên Sâu",
    "feat.f1_desc": "100% bác sĩ tốt nghiệp Đại học Y Dược, có chứng chỉ hành nghề và tu nghiệp chuyên sâu tại Đức, Pháp, Hoa Kỳ.",
    "feat.f2_title": "Công Nghệ Chẩn Đoán 3D",
    "feat.f2_desc": "Hệ thống CT Cone Beam 3D, máy scan trong miệng 3Shape Trios cho kết quả chính xác đến từng micromet.",
    "feat.f3_title": "Vô Trùng Khép Kín Class B",
    "feat.f3_desc": "Mỗi khách hàng một bộ dụng cụ riêng biệt, khử khuẩn bằng hệ thống hấp sấy chân không chuẩn bệnh viện quốc tế.",
    "feat.f4_title": "Bảng Giá Minh Bạch",
    "feat.f4_desc": "Công khai chi phí, cam kết không phát sinh, hỗ trợ chính sách trả góp lãi suất 0% và bảo hành chính hãng.",

    // Home Services Preview
    "services.tag": "DỊCH VỤ NỔI BẬT",
    "services.title": "Giải Pháp Chăm Sóc Răng Miệng Toàn Diện",
    "services.desc": "Từ chăm sóc dự phòng cơ bản đến các can thiệp thẩm mỹ và phục hình răng chuyên sâu.",
    "services.s1_cat": "Nha Khoa Thẩm Mỹ",
    "services.s1_title": "Dán Sứ Veneer & Bọc Răng Sứ",
    "services.s1_desc": "Bảo tồn tối đa răng thật, chế tác răng sứ siêu mỏng Emax chuẩn tỉ lệ vàng khuôn mặt.",
    "services.s1_f1": "Không mài nhỏ răng, không ê buốt",
    "services.s1_f2": "Màu sắc tự nhiên, độ trong suốt cao",
    "services.s1_f3": "Bảo hành chính hãng 10 - 15 năm",
    "services.s1_price_label": "Chi phí từ",
    "services.s1_price_val": "5.500.000 đ / Răng",

    "services.s2_cat": "Phục Hình Chuyên Sâu",
    "services.s2_title": "Cấy Ghép Implant Nha Khoa",
    "services.s2_desc": "Khôi phục răng mất hoàn hảo cả về thẩm mỹ lẫn chức năng nhai với trụ Implant cao cấp Thụy Sĩ, Mỹ, Hàn Quốc.",
    "services.s2_f1": "Tích hợp xương hàm nhanh chóng",
    "services.s2_f2": "Phẫu thuật êm ái, định vị 3D chuẩn xác",
    "services.s2_f3": "Bảo hành trọn đời theo thẻ hãng",
    "services.s2_price_label": "Chi phí từ",
    "services.s2_price_val": "14.500.000 đ / Trụ",

    "services.s3_cat": "Chỉnh Nha Hiện Đại",
    "services.s3_title": "Niềng Răng Khay Trong Suốt & Mắc Cài",
    "services.s3_desc": "Nắn chỉnh khớp cắn chuẩn xác với khay niềng Invisalign Hoa Kỳ hoặc mắc cài thông minh tự khóa.",
    "services.s3_f1": "Xem trước kết quả bằng ClinCheck 3D",
    "services.s3_f2": "Rút ngắn thời gian chỉnh nha đến 30%",
    "services.s3_f3": "Kế hoạch trả góp linh hoạt 0% lãi suất",
    "services.s3_price_label": "Chi phí từ",
    "services.s3_price_val": "28.000.000 đ / Gói",

    "services.s4_cat": "Nha Khoa Dự Phòng",
    "services.s4_title": "Tẩy Trắng Răng & Khám Tổng Quát",
    "services.s4_desc": "Công nghệ tẩy trắng Laser Whitening bật tone sáng bóng sau 45 phút, an toàn tuyệt đối cho men răng.",
    "services.s4_f1": "Cạo vôi răng bằng sóng siêu âm êm ái",
    "services.s4_f2": "Khám và chụp phim CT 3D miễn phí",
    "services.s4_f3": "Không gây ê buốt, duy trì độ sáng bền lâu",
    "services.s4_price_label": "Chi phí từ",
    "services.s4_price_val": "1.800.000 đ / Lần",

    "services.btn_book_item": "Đặt Lịch Khám",
    "services.btn_all": "Xem Chi Tiết Toàn Bộ Bảng Giá",

    // Tech Section
    "tech.tag": "CÔNG NGHỆ ĐIỀU TRỊ",
    "tech.title": "Trang Thiết Bị Tân Tiến Chuẩn Phòng Khám Quốc Tế",
    "tech.desc": "Lumina Dental đầu tư 100% trang thiết bị nhập khẩu từ các tập đoàn nha khoa hàng đầu thế giới (Đức, Hoa Kỳ, Thụy Sĩ).",
    "tech.t1_title": "Máy Chụp Phim CT Cone Beam 3D (Đức)",
    "tech.t1_desc": "Khảo sát toàn diện cấu trúc xương hàm, hệ thần kinh và xoang mũi với liều tia bức xạ siêu thấp.",
    "tech.t2_title": "Máy Quét Kỹ Thuật Số 3Shape Trios (Đan Mạch)",
    "tech.t2_desc": "Lấy dấu răng 3D chỉ trong 60 giây, loại bỏ cảm giác buồn nôn của phương pháp lấy dấu truyền thống.",
    "tech.t3_title": "Hệ Thống Vô Trùng Melag Class B (Đức)",
    "tech.t3_desc": "Quy trình vô khuẩn khép kín 6 bước, loại bỏ 100% nguy cơ lây nhiễm chéo.",

    // Testimonials
    "testi.tag": "TRẢI NGHIỆM KHÁCH HÀNG",
    "testi.title": "Hơn 25.000 Khách Hàng Tin Yêu",
    "testi.desc": "Lắng nghe chia sẻ thực tế từ các kiều bào và khách hàng đã gửi trọn nụ cười tại Lumina Dental.",
    "testi.t1_text": "\"Tôi từ Sydney về thăm quê và chọn Lumina để làm 16 răng sứ Veneer. Bác sĩ tư vấn rất kỹ, nhẹ nhàng và tự nhiên vô cùng. Nhiều bạn bè bên Úc khen nụ cười của tôi rất đẹp và tự nhiên!\"",
    "testi.t1_name": "Chị Emily Nguyễn",
    "testi.t1_role": "Việt kiều Úc - Dán sứ Veneer Emax",
    "testi.t2_text": "\"Trồng Implant ở đây rất êm, tôi gần như không thấy đau hay sưng sau phẫu thuật. Chi phí minh bạch, phòng khám sạch sẽ chuẩn 5 sao. Rất xứng đáng với sự tin tưởng!\"",
    "testi.t2_name": "Bác Trần Đình Quang",
    "testi.t2_role": "Cấy ghép 2 trụ Implant Straumann",
    "testi.t3_text": "\"Mình niềng răng trong suốt Invisalign tại Lumina được 8 tháng, răng chạy rất đúng lộ trình ClinCheck 3D. Đội ngũ bác sĩ và trợ thủ cực kỳ chu đáo, luôn nhắc hẹn khám đúng giờ.\"",
    "testi.t3_name": "Nguyễn Hoàng Minh",
    "testi.t3_role": "Kỹ sư phần mềm - Chỉnh nha Invisalign",

    // Dedicated Page Titles
    "page_about.tag": "VỀ CHÚNG TÔI",
    "page_about.title": "Nha Khoa Quốc Tế Lumina Dental",
    "page_about.desc": "Hành trình hơn 15 năm tận tâm chăm sóc sức khỏe răng miệng và kiến tạo hàng vạn nụ cười tự tin chuẩn y khoa.",

    "page_pricing.tag": "BẢNG GIÁ DỊCH VỤ NIÊM YẾT",
    "page_pricing.title": "Minh Bạch Chi Phí & Bảo Hành Chính Hãng",
    "page_pricing.desc": "Tất cả dịch vụ tại Lumina Dental đều được niêm yết rõ ràng, thăm khám & tư vấn miễn phí, không phát sinh chi phí ngầm.",

    "page_doctors.tag": "ĐỘI NGŨ CHUYÊN GIA",
    "page_doctors.title": "Bác Sĩ Răng Hàm Mặt Giàu Kinh Nghiệm",
    "page_doctors.desc": "Hội tụ các chuyên gia đầu ngành, từng tu nghiệp tại các trung tâm nha khoa uy tín tại Hoa Kỳ, Đức, Pháp và Hàn Quốc.",

    "page_contact.tag": "KẾT NỐI VỚI CHÚNG TÔI",
    "page_contact.title": "Đặt Hẹn Khám & Tư Vấn Chuyên Sâu",
    "page_contact.desc": "Đội ngũ chuyên viên y tế luôn sẵn sàng hỗ trợ, giải đáp thắc mắc và sắp xếp lịch khám phù hợp nhất cho bạn.",

    // Booking Form & Modal
    "booking.modal_title": "Đặt Lịch Khám & Tư Vấn Miễn Phí",
    "booking.modal_subtitle": "Được khám trực tiếp bởi bác sĩ chuyên khoa & chụp phim CT 3D miễn phí",
    "booking.label_name": "Họ và tên của bạn",
    "booking.ph_name": "Ví dụ: Nguyễn Văn A",
    "booking.label_phone": "Số điện thoại liên hệ",
    "booking.ph_phone": "Ví dụ: 0909 123 456",
    "booking.label_email": "Địa chỉ Email",
    "booking.ph_email": "example@email.com",
    "booking.label_service": "Dịch vụ bạn quan tâm",
    "booking.opt_select_service": "-- Chọn dịch vụ nha khoa --",
    "booking.opt_s1": "Khám tổng quát & Cạo vôi răng siêu âm",
    "booking.opt_s2": "Dán sứ Veneer / Bọc răng sứ thẩm mỹ",
    "booking.opt_s3": "Cấy ghép Implant nha khoa phục hồi răng",
    "booking.opt_s4": "Niềng răng trong suốt Invisalign / Mắc cài",
    "booking.opt_s5": "Tẩy trắng răng Laser Whitening",
    "booking.opt_s6": "Nhổ răng khôn không đau / Điều trị tủy",
    "booking.label_doctor": "Bác sĩ phụ trách (Tùy chọn)",
    "booking.opt_select_doc": "-- Chọn bác sĩ hoặc để phòng khám sắp xếp --",
    "booking.label_date": "Ngày mong muốn khám",
    "booking.label_time": "Khung giờ tiện nhất",
    "booking.opt_time_morning": "Buổi sáng (08:30 - 11:30)",
    "booking.opt_time_afternoon": "Buổi chiều (13:30 - 17:00)",
    "booking.opt_time_evening": "Buổi tối (17:30 - 20:00)",
    "booking.label_note": "Ghi chú thêm về tình trạng răng miệng",
    "booking.ph_note": "Mô tả triệu chứng, tình trạng răng hoặc nhu cầu cụ thể...",
    "booking.demo_notice": "Lưu ý mô phỏng: Đây là giao diện demo layout. Thao tác gửi sẽ hiển thị thông báo mô phỏng thành công mà không truyền dữ liệu về máy chủ thực tế.",
    "booking.btn_submit": "Xác Nhận Đặt Lịch Hẹn Ngay",
    "booking.btn_submitting": "Đang xử lý...",
    "booking.success_title": "Đặt Lịch Thành Công (Bản Demo)!",
    "booking.success_desc": "Cảm ơn Quý khách! Đội ngũ lễ tân Lumina Dental sẽ gọi xác nhận trong vòng 15 phút. Mã hẹn mô phỏng: #LUMINA-",

    // Mobile CTA
    "cta.float_book": "Đặt Lịch Hẹn",
    "cta.call_now": "Gọi 1900 8899",

    // Footer
    "footer.about_text": "Nha khoa Quốc tế Lumina Dental - Trung tâm điều trị nha khoa kỹ thuật cao và thẩm mỹ nụ cười đạt chuẩn y tế quốc tế hàng đầu tại Việt Nam.",
    "footer.badge_iso": "ISO 9001:2015",
    "footer.badge_class_b": "Class B Sterilization",
    "footer.col_nav": "Liên Kết Nhanh",
    "footer.col_services": "Chuyên Khoa Điều Trị",
    "footer.col_contact": "Thông Tin Phòng Khám",
    "footer.copy": "© 2026 Lumina Dental International Clinic. Tất cả các quyền được bảo lưu.",
    "footer.disclaimer": "Website layout demo tạo bởi Antigravity Skill wordpress-layout-designer v6.5.0."
  },

  en: {
    // Top bar & Header
    "topbar.hours": "Mon - Sun: 08:00 AM - 08:00 PM",
    "topbar.address": "128 Nguyen Du, Ben Nghe Ward, District 1, HCMC",
    "topbar.hotline": "24/7 Hotline: +84 1900 8899",
    "nav.home": "Home",
    "nav.about": "About Us",
    "nav.services": "Services & Pricing",
    "nav.doctors": "Medical Team",
    "nav.contact": "Contact & Booking",
    "nav.book_cta": "Book Appointment",

    // Home Hero
    "hero.badge": "International Medical Grade Dental Clinic",
    "hero.title_pre": "Crafting ",
    "hero.title_hl": "Radiant Smiles",
    "hero.title_post": " with Precision",
    "hero.desc": "Advanced dental clinic staffed by 100% board-certified dental specialists, featuring cutting-edge 3D diagnostic imaging and European Class-B sterile protocols.",
    "hero.btn_book": "Book Free Consultation",
    "hero.btn_services": "Explore Services & Pricing",
    "hero.stat_exp": "Years of Clinical Excellence",
    "hero.stat_smiles": "Domestic & Global Patients",
    "hero.stat_specialists": "Internationally Trained Doctors",
    "hero.card_float_title": "Class-B Sterilization",
    "hero.card_float_desc": "European hospital-grade infection control standard",

    // Home Features
    "feat.tag": "OUR ADVANTAGES",
    "feat.title": "Why Thousands of Patients Choose Lumina Dental?",
    "feat.desc": "We combine the art of smile design with strict medical ethics and groundbreaking dental technologies to guarantee peace of mind.",
    "feat.f1_title": "Board-Certified Specialists",
    "feat.f1_desc": "100% university medical graduates with extensive fellowship training in Germany, France, and the United States.",
    "feat.f2_title": "3D Diagnostic Imaging",
    "feat.f2_desc": "Cone Beam 3D CT scanner and 3Shape Trios intraoral scanners delivering micron-level accuracy for every procedure.",
    "feat.f3_title": "Hospital-Grade Sterilization",
    "feat.f3_desc": "Individual sterile instrument sets per patient, disinfected with European Class-B vacuum autoclaves.",
    "feat.f4_title": "Transparent Pricing",
    "feat.f4_desc": "No hidden fees, written guarantees, comprehensive warranties, and 0% interest installment plans.",

    // Home Services Preview
    "services.tag": "SIGNATURE TREATMENTS",
    "services.title": "Comprehensive Dental Care Solutions",
    "services.desc": "From preventive dental checkups to complex aesthetic restorations and full-mouth rehabilitations.",
    "services.s1_cat": "Cosmetic Dentistry",
    "services.s1_title": "Porcelain Veneers & Crowns",
    "services.s1_desc": "Maximal preservation of natural teeth with ultra-thin Emax ceramic veneers tailored to your facial aesthetics.",
    "services.s1_f1": "Minimal to zero enamel reduction, painless",
    "services.s1_f2": "Natural translucency and lifelike shade",
    "services.s1_f3": "10 to 15 years official warranty",
    "services.s1_price_label": "Starting at",
    "services.s1_price_val": "$230 USD / Tooth",

    "services.s2_cat": "Dental Restoration",
    "services.s2_title": "Dental Implant Surgery",
    "services.s2_desc": "Permanent replacement for missing teeth restoring both full masticatory function and aesthetics using Swiss and US titanium implants.",
    "services.s2_f1": "Rapid osseointegration and healing",
    "services.s2_f2": "Guided 3D navigation for painless surgery",
    "services.s2_f3": "Lifetime manufacturer warranty",
    "services.s2_price_label": "Starting at",
    "services.s2_price_val": "$620 USD / Fixture",

    "services.s3_cat": "Orthodontics",
    "services.s3_title": "Invisalign Clear Aligners & Braces",
    "services.s3_desc": "Discreet orthodontic tooth movement using FDA-approved Invisalign aligners or modern self-ligating brackets.",
    "services.s3_f1": "ClinCheck 3D digital treatment simulation",
    "services.s3_f2": "Up to 30% faster treatment duration",
    "services.s3_f3": "Flexible 0% interest monthly payment",
    "services.s3_price_label": "Starting at",
    "services.s3_price_val": "$1,180 USD / Treatment",

    "services.s4_cat": "Preventive Care",
    "services.s4_title": "Laser Teeth Whitening & Hygiene",
    "services.s4_desc": "Advanced Laser Whitening brightening your smile up to 8 shades in a 45-minute comfortable session.",
    "services.s4_f1": "Gentle ultrasonic scaling & airflow polishing",
    "services.s4_f2": "Free comprehensive 3D CT scan & exam",
    "services.s4_f3": "Enamel-safe, zero sensitivity formula",
    "services.s4_price_label": "Starting at",
    "services.s4_price_val": "$80 USD / Session",

    "services.btn_book_item": "Book Consultation",
    "services.btn_all": "View Complete Price List",

    // Tech Section
    "tech.tag": "CLINICAL TECHNOLOGY",
    "tech.title": "World-Class Equipment Meeting Global Standards",
    "tech.desc": "Lumina Dental operates 100% authentic medical technology imported from Germany, Switzerland, and the USA.",
    "tech.t1_title": "Cone Beam 3D CT Scanner (Germany)",
    "tech.t1_desc": "Sub-millimeter 3D imaging of maxillofacial bone and nerves with ultra-low radiation dosage.",
    "tech.t2_title": "3Shape Trios Intraoral Scanner (Denmark)",
    "tech.t2_desc": "Captures 3D digital impressions in 60 seconds, eliminating messy impression trays and gag reflexes.",
    "tech.t3_title": "Melag Class-B Sterilization Autoclave (Germany)",
    "tech.t3_desc": "6-stage complete vacuum autoclave protocol eliminating 100% of pathogen cross-contamination risks.",

    // Testimonials
    "testi.tag": "PATIENT STORIES",
    "testi.title": "Trusted by Over 25,000 Happy Smiles",
    "testi.desc": "Discover heartfelt experiences from overseas visitors and local patients who entrusted their smiles to Lumina.",
    "testi.t1_text": "\"I traveled from Sydney to visit family and chose Lumina for 16 porcelain veneers. The doctor was so gentle and meticulous. My Australian friends constantly compliment how natural and radiant my smile looks!\"",
    "testi.t1_name": "Ms. Emily Nguyen",
    "testi.t1_role": "Australian Expat - Emax Veneers",
    "testi.t2_text": "\"My dental implant surgery here was remarkably smooth and virtually painless. The clinic resembles a 5-star international hospital with transparent pricing and exceptional care.\"",
    "testi.t2_name": "Mr. Tran Dinh Quang",
    "testi.t2_role": "Straumann Dental Implants",
    "testi.t3_text": "\"Doing Invisalign at Lumina has been a breeze. My teeth are tracking exactly with the 3D ClinCheck projection. The doctors and hygienists are caring and always on time.\"",
    "testi.t3_name": "Hoang Minh Nguyen",
    "testi.t3_role": "Software Engineer - Invisalign Patient",

    // Dedicated Page Titles
    "page_about.tag": "ABOUT LUMINA",
    "page_about.title": "Lumina Dental International Clinic",
    "page_about.desc": "15+ years of dedicated clinical excellence, delivering world-class dental care and radiant smiles.",

    "page_pricing.tag": "OFFICIAL PRICE LIST",
    "page_pricing.title": "Transparent Pricing & Certified Warranties",
    "page_pricing.desc": "All treatments at Lumina Dental feature clear itemized pricing, complimentary diagnostics, and no hidden charges.",

    "page_doctors.tag": "MEDICAL EXPERTS",
    "page_doctors.title": "Our Board-Certified Dental Specialists",
    "page_doctors.desc": "Leading oral surgeons, orthodontists, and prosthodontists with international clinical fellowship credentials.",

    "page_contact.tag": "GET IN TOUCH",
    "page_contact.title": "Book Appointment & Inquiries",
    "page_contact.desc": "Our multilingual medical concierge is available 7 days a week to assist you with appointments and treatment inquiries.",

    // Booking Form & Modal
    "booking.modal_title": "Book Your Free Consultation",
    "booking.modal_subtitle": "Includes comprehensive examination & 3D CT scan with our lead dental specialist",
    "booking.label_name": "Full Name",
    "booking.ph_name": "e.g. John Smith",
    "booking.label_phone": "Phone Number",
    "booking.ph_phone": "e.g. +84 909 123 456",
    "booking.label_email": "Email Address",
    "booking.ph_email": "example@email.com",
    "booking.label_service": "Desired Treatment",
    "booking.opt_select_service": "-- Select a Dental Treatment --",
    "booking.opt_s1": "General Examination & Ultrasonic Scaling",
    "booking.opt_s2": "Porcelain Veneers / Ceramic Crowns",
    "booking.opt_s3": "Dental Implant Surgery & Restoration",
    "booking.opt_s4": "Invisalign Clear Aligners / Orthodontic Braces",
    "booking.opt_s5": "Laser Teeth Whitening",
    "booking.opt_s6": "Painless Wisdom Tooth Extraction / Root Canal",
    "booking.label_doctor": "Preferred Doctor (Optional)",
    "booking.opt_select_doc": "-- Select Doctor or Clinic Assignment --",
    "booking.label_date": "Preferred Date",
    "booking.label_time": "Preferred Time Window",
    "booking.opt_time_morning": "Morning (08:30 AM - 11:30 AM)",
    "booking.opt_time_afternoon": "Afternoon (01:30 PM - 05:00 PM)",
    "booking.opt_time_evening": "Evening (05:30 PM - 08:00 PM)",
    "booking.label_note": "Dental Condition or Special Requests",
    "booking.ph_note": "Describe any symptoms, previous treatments or specific questions...",
    "booking.demo_notice": "Demo Notice: This is a standalone layout prototype. Submitting will simulate a confirmed booking without transmitting real data.",
    "booking.btn_submit": "Confirm Appointment Request",
    "booking.btn_submitting": "Processing...",
    "booking.success_title": "Booking Request Confirmed (Demo)!",
    "booking.success_desc": "Thank you! Our patient concierge will contact you within 15 minutes to confirm. Demo Reference ID: #LUMINA-",

    // Mobile CTA
    "cta.float_book": "Book Appointment",
    "cta.call_now": "Call 1900 8899",

    // Footer
    "footer.about_text": "Lumina Dental International Clinic is a premier high-tech oral healthcare and smile design center adhering to international medical standards in Vietnam.",
    "footer.badge_iso": "ISO 9001:2015 Certified",
    "footer.badge_class_b": "Class B Sterilization",
    "footer.col_nav": "Quick Navigation",
    "footer.col_services": "Specialties",
    "footer.col_contact": "Clinic Information",
    "footer.copy": "© 2026 Lumina Dental International Clinic. All rights reserved.",
    "footer.disclaimer": "Website layout prototype developed with Antigravity Skill wordpress-layout-designer v6.5.0."
  }
};

/* ==========================================================================
   2. I18N ENGINE LOGIC
   ========================================================================== */

function initI18n() {
  const savedLang = localStorage.getItem('lumina_dental_lang') || 'vi';
  setLanguage(savedLang);

  const langButtons = document.querySelectorAll('.lang-btn');
  langButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-lang');
      setLanguage(targetLang);
    });
  });
}

function setLanguage(lang) {
  if (!i18nDictionary[lang]) return;

  localStorage.setItem('lumina_dental_lang', lang);
  document.documentElement.lang = lang;

  // Update button active state
  document.querySelectorAll('.lang-btn').forEach(btn => {
    if (btn.getAttribute('data-lang') === lang) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Translate all text nodes with data-i18n
  const translatableElements = document.querySelectorAll('[data-i18n]');
  translatableElements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (i18nDictionary[lang][key]) {
      el.textContent = i18nDictionary[lang][key];
    }
  });

  // Translate placeholders with data-i18n-placeholder
  const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
  placeholderElements.forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (i18nDictionary[lang][key]) {
      el.setAttribute('placeholder', i18nDictionary[lang][key]);
    }
  });
}

/* ==========================================================================
   3. BOOKING MODAL LOGIC (ACCESSIBLE, TRAP FOCUS, ESC CLOSE)
   ========================================================================== */

let lastActiveTrigger = null;

function initBookingModal() {
  const modalBackdrop = document.getElementById('bookingModal');
  if (!modalBackdrop) return;

  const closeBtn = modalBackdrop.querySelector('.modal-close-btn');
  const bookingForm = document.getElementById('appointmentForm');
  const confirmBanner = document.getElementById('bookingConfirmBanner');
  const triggers = document.querySelectorAll('[data-modal-open="booking-modal"]');

  function openModal(servicePreselect = '') {
    lastActiveTrigger = document.activeElement;
    modalBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    // If preselected service is passed
    if (servicePreselect) {
      const serviceSelect = document.getElementById('modalServiceSelect');
      if (serviceSelect) {
        for (let i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].value === servicePreselect || serviceSelect.options[i].text.includes(servicePreselect)) {
            serviceSelect.selectedIndex = i;
            break;
          }
        }
      }
    }

    // Set default date to tomorrow
    const dateInput = document.getElementById('modalDateInput');
    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = tomorrow.toISOString().split('T')[0];
    }

    // Focus first interactive element
    const firstInput = modalBackdrop.querySelector('input:not([type="hidden"]), select, textarea');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
  }

  function closeModal() {
    modalBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    if (confirmBanner) confirmBanner.classList.remove('show');
    if (lastActiveTrigger && typeof lastActiveTrigger.focus === 'function') {
      lastActiveTrigger.focus();
    }
  }

  // Trigger buttons
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceVal = trigger.getAttribute('data-service') || '';
      openModal(serviceVal);
    });
  });

  // Close handlers
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Accessible Focus Trap inside modal
  modalBackdrop.addEventListener('keydown', (e) => {
    if (!modalBackdrop.classList.contains('is-open')) return;
    if (e.key === 'Tab') {
      const focusableEls = modalBackdrop.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled])');
      const firstEl = focusableEls[0];
      const lastEl = focusableEls[focusableEls.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          lastEl.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastEl) {
          firstEl.focus();
          e.preventDefault();
        }
      }
    }
  });

  // Handle Form Submission
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = bookingForm.querySelector('button[type="submit"]');
      const currentLang = localStorage.getItem('lumina_dental_lang') || 'vi';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = i18nDictionary[currentLang]["booking.btn_submitting"];
      }

      // Simulate 400ms network response
      setTimeout(() => {
        if (confirmBanner) {
          const randId = Math.floor(100000 + Math.random() * 900000);
          const bannerText = confirmBanner.querySelector('p');
          if (bannerText) {
            bannerText.textContent = i18nDictionary[currentLang]["booking.success_desc"] + randId;
          }
          confirmBanner.classList.add('show');
          confirmBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = i18nDictionary[currentLang]["booking.btn_submit"];
        }

        bookingForm.reset();
      }, 500);
    });
  }
}

/* ==========================================================================
   4. MOBILE NAVIGATION
   ========================================================================== */

function initMobileNav() {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      mainNav.classList.toggle('is-open');
      const isExpanded = mainNav.classList.contains('is-open');
      menuToggle.setAttribute('aria-expanded', isExpanded);
    });

    // Close menu when clicking outside or nav link
    document.addEventListener('click', (e) => {
      if (!mainNav.contains(e.target) && !menuToggle.contains(e.target) && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });

    mainNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ==========================================================================
   5. SCROLL EFFECTS & NAVBAR ELEVATION
   ========================================================================== */

function initScrollEffects() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    } else {
      header.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.04)';
    }
  });
}
