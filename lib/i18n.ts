export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

type Pair = { vi: string; en: string };

export type Dictionary = {
  meta: { homeTitle: string; homeDescription: string; workTitle: string; workDescription: string };
  nav: { work: string; about: string; contact: string; home: string; switchLabel: string };
  a11y: { skip: string };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    lede: string;
    primaryCta: string;
    secondaryCta: string;
    specTitle: string;
    spec: { label: string; value: string }[];
  };
  selected: {
    label: string;
    title: string;
    lede: string;
    viewAll: string;
    details: string;
  };
  capabilities: { label: string; title: string; rows: { title: string; items: string }[] };
  approach: { label: string; quote: string; body: string };
  contact: {
    label: string;
    title: string;
    lede: string;
    name: string;
    email: string;
    message: string;
    submit: string;
    sending: string;
    success: string;
    error: string;
    direct: string;
    note: string;
    required: string;
    invalidEmail: string;
    tooShort: string;
    optional: string;
    company: string;
  };
  work: {
    label: string;
    title: string;
    lede: string;
    filterLabel: string;
    all: string;
    search: string;
    searchPlaceholder: string;
    count: string;
    countOne: string;
    empty: string;
    reset: string;
    loading: string;
    error: string;
    retry: string;
    notice: string;
    open: string;
    year: string;
    category: string;
  };
  dialog: {
    role: string;
    timeline: string;
    stack: string;
    outcomes: string;
    links: string;
    close: string;
    placeholder: string;
    label: string;
  };
  footer: { note: string; source: string; top: string };
};

export const dictionaries: Record<Locale, Dictionary> = {
  vi: {
    meta: {
      homeTitle: "Trần Duy Tân — FullStack Developer",
      homeDescription:
        "Hồ sơ của một lập trình viên full-stack: bốn dự án thật về AI, nền tảng, xử lý ảnh và thương mại điện tử.",
      workTitle: "Dự án — Trần Duy Tân",
      workDescription:
        "Danh mục bốn dự án công nghệ thông tin, lọc theo loại và tìm theo công nghệ.",
    },
    nav: {
      work: "Dự án",
      about: "Giới thiệu",
      contact: "Liên hệ",
      home: "Trang chủ",
      switchLabel: "Đổi ngôn ngữ",
    },
    a11y: { skip: "Bỏ qua điều hướng, tới nội dung chính" },
    hero: {
      eyebrow: "FullStack Developer · TP. Hồ Chí Minh",
      title: "Tôi xây dựng hệ thống web rõ ràng,",
      titleAccent: "thực dụng và có thể phát triển.",
      lede:
        "Lập trình viên FullStack, cử nhân CNTT loại giỏi (11/2026). Tôi xây dựng RESTful API và ứng dụng web với C#, ASP.NET Core, Python, React, Node.js và SQL, đã làm CRM thật cho khách hàng pháp lý và giáo dục.",
      primaryCta: "Xem bốn dự án",
      secondaryCta: "Liên hệ",
      specTitle: "Hồ sơ nhanh",
      spec: [
        { label: "Vị trí", value: "TP. Hồ Chí Minh" },
        { label: "Học vấn", value: "CNTT loại giỏi · tốt nghiệp 11/2026" },
        { label: "Kinh nghiệm", value: "CRM pháp lý & giáo dục · Samset Solution" },
        { label: "Tập trung", value: "C# · ASP.NET Core · Python · React" },
        { label: "Liên hệ", value: "trandtan2604@gmail.com" },
      ],
    },
    selected: {
      label: "Dự án chọn lọc",
      title: "Bốn dự án, một cách làm.",
      lede: "Mỗi dự án ghi rõ tôi làm gì, đo bằng con số nào và phần nào là bài học.",
      viewAll: "Xem tất cả dự án",
      details: "Chi tiết",
    },
    capabilities: {
      label: "Năng lực",
      title: "Việc tôi nhận làm",
      rows: [
        { title: "Ngôn ngữ", items: "C# · Rust · Python · TypeScript · JavaScript · HTML · CSS" },
        { title: "Framework", items: "ASP.NET Core · Django · FastAPI · Node.js · React · Axum" },
        { title: "Dữ liệu", items: "SQL Server · PostgreSQL · MySQL · MongoDB · Redis" },
        { title: "Công cụ", items: "Visual Studio Code · Docker · Git · Postman · Claude Code · OpenCode CLI" },
      ],
    },
    approach: {
      label: "Cách làm",
      quote: "Phần khó nhất của một sản phẩm không phải lúc nó chạy đúng, mà là lúc nó sai.",
      body:
        "Tôi dành thời gian đầu để viết rõ trạng thái lỗi, dữ liệu vào ra và cách đo. Khi làm, tôi chia việc thành các lát nhỏ chạy được, kiểm tra bằng số đo thay vì cảm giác, và để lại tài liệu đủ để người sau tiếp tục mà không phải hỏi tôi.",
    },
    contact: {
      label: "Liên hệ",
      title: "Có vị trí phù hợp? Gửi một dòng.",
      lede:
        "Tôi đọc mọi tin nhắn trong ngày làm việc. Nếu phù hợp, tôi trả lời kèm một vài câu hỏi cụ thể về vai trò và sản phẩm.",
      name: "Tên",
      email: "Email",
      message: "Nội dung",
      submit: "Gửi tin nhắn",
      sending: "Đang gửi…",
      success: "Đã gửi. Tin nhắn đã tới hộp thư của tôi, tôi sẽ phản hồi trong ngày làm việc.",
      error: "Không gửi được. Vui lòng thử lại hoặc dùng email trực tiếp bên cạnh.",
      direct: "Hoặc viết trực tiếp",
      note: "Tin nhắn được gửi trực tiếp tới hộp thư của tôi, kèm email để tôi trả lời.",
      required: "Bắt buộc",
      invalidEmail: "Email chưa đúng định dạng.",
      tooShort: "Cần ít nhất 20 ký tự để tôi hiểu bối cảnh.",
      optional: "không bắt buộc",
      company: "Công ty",
    },
    work: {
      label: "Danh mục",
      title: "Bốn dự án, sắp theo thứ tự tôi muốn kể.",
      lede:
        "Lọc theo loại công việc hoặc tìm theo tên và công nghệ. Mỗi dự án ghi vai trò của tôi, thời gian, công nghệ và kết quả đo được.",
      filterLabel: "Lọc theo loại",
      all: "Tất cả",
      search: "Tìm dự án",
      searchPlaceholder: "Tên dự án hoặc công nghệ…",
      count: "{n} dự án",
      countOne: "1 dự án",
      empty: "Không có dự án nào khớp. Thử bỏ từ khoá hoặc chọn Tất cả.",
      reset: "Xoá bộ lọc",
      loading: "Đang tải danh mục…",
      error: "Không tải được danh mục từ máy chủ.",
      retry: "Thử lại",
      notice: "Bốn dự án dưới đây lấy từ workspace thật; số liệu và liên kết công khai đang được bổ sung.",
      open: "Mở chi tiết",
      year: "Năm",
      category: "Loại",
    },
    dialog: {
      role: "Vai trò",
      timeline: "Thời gian",
      stack: "Công nghệ",
      outcomes: "Kết quả",
      links: "Liên kết",
      close: "Đóng chi tiết",
      placeholder: "Liên kết mẫu",
      label: "Chi tiết dự án",
    },
      footer: {
      note: "Portfolio được cập nhật từ CV mới nhất; số liệu hoặc liên kết chưa công khai được đánh dấu rõ.",
      source: "Next.js · Node.js · dữ liệu JSON",
      top: "Lên đầu trang",
    },
  },
  en: {
    meta: {
      homeTitle: "Tran Duy Tan — FullStack Developer",
      homeDescription:
        "A developer portfolio: four real projects across AI, platforms, imaging and commerce.",
      workTitle: "Work — Tran Duy Tan",
      workDescription: "Four technology projects, filter by type and search by technology.",
    },
    nav: {
      work: "Work",
      about: "About",
      contact: "Contact",
      home: "Home",
      switchLabel: "Switch language",
    },
    a11y: { skip: "Skip navigation, jump to content" },
    hero: {
      eyebrow: "FullStack Developer · Ho Chi Minh City",
      title: "I build web systems that stay clear,",
      titleAccent: "practical and ready to grow.",
      lede:
        "FullStack developer and honours IT graduate (Nov 2026). I build RESTful APIs and full-stack web apps with C#, ASP.NET Core, Python, React, Node.js and SQL, including real CRM work for legal and education clients.",
      primaryCta: "See four projects",
      secondaryCta: "Get in touch",
      specTitle: "Quick profile",
      spec: [
        { label: "Based in", value: "Ho Chi Minh City, Vietnam" },
        { label: "Education", value: "BSc IT (Honors) · Nov 2026" },
        { label: "Experience", value: "Legal & education CRM · Samset Solution" },
        { label: "Focus", value: "C# · ASP.NET Core · Python · React" },
        { label: "Contact", value: "trandtan2604@gmail.com" },
      ],
    },
    selected: {
      label: "Selected work",
      title: "Four projects, one way of working.",
      lede: "Each project states what I did, the number used to judge it, and what I learned.",
      viewAll: "View all projects",
      details: "Details",
    },
    capabilities: {
      label: "Capabilities",
      title: "What I take on",
      rows: [
        { title: "Languages", items: "C# · Rust · Python · TypeScript · JavaScript · HTML · CSS" },
        { title: "Frameworks", items: "ASP.NET Core · Django · FastAPI · Node.js · React · Axum" },
        { title: "Data", items: "SQL Server · PostgreSQL · MySQL · MongoDB · Redis" },
        { title: "Tools", items: "Visual Studio Code · Docker · Git · Postman · Claude Code · OpenCode CLI" },
      ],
    },
    approach: {
      label: "How I work",
      quote: "The hard part of a product is not when it works. It is when it fails.",
      body:
        "I spend the first part of a project writing down error states, data contracts and how success will be measured. Then I ship in small working slices, check with measurements rather than intuition, and leave enough documentation for the next person to continue without asking me.",
    },
    contact: {
      label: "Contact",
      title: "Hiring for a role that fits? Send one line.",
      lede:
        "I read every message during the working day. If there is a fit, I reply with a few specific questions about the role and product.",
      name: "Name",
      email: "Email",
      message: "Message",
      submit: "Send message",
      sending: "Sending…",
      success: "Sent. Your message is in my inbox — I reply within the working day.",
      error: "Could not send. Please retry or use the direct email address.",
      direct: "Or write directly",
      note: "Messages are emailed straight to my inbox with your address attached for a reply.",
      required: "Required",
      invalidEmail: "That email address does not look valid.",
      tooShort: "Please write at least 20 characters so I understand the context.",
      optional: "optional",
      company: "Company",
    },
    work: {
      label: "Index",
      title: "Four projects, in the order I like to tell them.",
      lede:
        "Filter by the kind of work or search by name and technology. Every project lists my role, timeline, stack and measured outcomes.",
      filterLabel: "Filter by type",
      all: "All",
      search: "Search projects",
      searchPlaceholder: "Project name or technology…",
      count: "{n} projects",
      countOne: "1 project",
      empty: "No project matches. Try removing the search term or choosing All.",
      reset: "Clear filters",
      loading: "Loading the index…",
      error: "Could not load the index from the server.",
      retry: "Retry",
      notice: "These four projects come from real workspaces; public metrics and links are still being added.",
      open: "Open details",
      year: "Year",
      category: "Type",
    },
    dialog: {
      role: "Role",
      timeline: "Timeline",
      stack: "Stack",
      outcomes: "Outcomes",
      links: "Links",
      close: "Close details",
      placeholder: "Sample link",
      label: "Project details",
    },
    footer: {
      note: "Updated from the latest CV; unavailable public metrics or links are clearly marked.",
      source: "Next.js · Node.js · JSON data",
      top: "Back to top",
    },
  },
};

export function t(dict: Dictionary, key: string): string {
  return key;
}

export const projectText = (pair: Pair, locale: Locale): string => pair[locale];
